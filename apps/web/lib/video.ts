import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdir, rename, rm, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { ListingVideo } from "@stayshay/core";
import { UPLOAD_DIR } from "@/lib/store";

/**
 * Listing video tours. A video is uploaded on its own (before the listing is submitted), transcoded to a
 * web-safe H.264 MP4 (720p, ≤90 s, no metadata, fast start) with a poster frame, and parked in
 * uploads/_incoming/<token>. Submitting the listing moves it into the listing's folder.
 */
export const MAX_VIDEO_BYTES = 100 * 1024 * 1024;
export const MAX_VIDEOS = 3;
export const MAX_VIDEO_SECONDS = 90;
export const VIDEO_TYPES: Record<string, string> = { "video/mp4": "mp4", "video/quicktime": "mov", "video/webm": "webm", "video/x-m4v": "m4v", "video/3gpp": "3gp" };
const INCOMING = join(UPLOAD_DIR, "_incoming");
const TOKEN = /^[0-9a-f-]{36}$/;

function run(cmd: string, args: string[], timeoutMs: number) {
  return new Promise<void>((resolve, reject) => {
    execFile(cmd, args, { timeout: timeoutMs, maxBuffer: 8 * 1024 * 1024 }, (err) => (err ? reject(err) : resolve()));
  });
}

/** Save + transcode one upload. Returns the token and preview URLs, or null if the file isn't a playable video. */
export async function ingestVideo(file: File): Promise<{ token: string; src: string; poster: string | null } | null> {
  const ext = VIDEO_TYPES[file.type] ?? (/\.(mp4|mov|webm|m4v)$/i.exec(file.name)?.[1]?.toLowerCase() ?? null);
  if (!ext || file.size <= 0 || file.size > MAX_VIDEO_BYTES) return null;
  await mkdir(INCOMING, { recursive: true });
  const token = randomUUID();
  const raw = join(INCOMING, `${token}.src.${ext}`);
  const out = join(INCOMING, `${token}.mp4`);
  const poster = join(INCOMING, `${token}.jpg`);
  await writeFile(raw, Buffer.from(await file.arrayBuffer()));
  try {
    await run(
      "ffmpeg",
      ["-y", "-v", "error", "-i", raw, "-t", String(MAX_VIDEO_SECONDS), "-map", "0:v:0", "-map", "0:a:0?", "-vf", "scale='if(gt(iw,ih),min(1280,iw),-2)':'if(gt(iw,ih),-2,min(1280,ih))'", "-c:v", "libx264", "-preset", "veryfast", "-crf", "26", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "96k", "-map_metadata", "-1", "-movflags", "+faststart", out],
      240_000,
    );
  } catch {
    // No ffmpeg (or it failed): keep MP4/WebM as uploaded so local dev still works; anything else is refused.
    if (ext === "mp4" || ext === "m4v") await rename(raw, out).catch(() => {});
    else {
      await rm(raw, { force: true });
      return null;
    }
  }
  await rm(raw, { force: true });
  if (!(await stat(out).catch(() => null))) return null;
  let posterUrl: string | null = `/api/media/_incoming/${token}.jpg`;
  await run("ffmpeg", ["-y", "-v", "error", "-ss", "0.8", "-i", out, "-frames:v", "1", "-vf", "scale='min(1280,iw)':-2", "-q:v", "4", poster], 30_000).catch(async () => {
    await run("ffmpeg", ["-y", "-v", "error", "-i", out, "-frames:v", "1", "-q:v", "4", poster], 30_000).catch(() => (posterUrl = null));
  });
  return { token, src: `/api/media/_incoming/${token}.mp4`, poster: posterUrl };
}

/** Move parked videos (by token) into a listing's folder. Unknown tokens are ignored. */
export async function claimVideos(tokens: unknown, listingId: string): Promise<ListingVideo[]> {
  const list = (Array.isArray(tokens) ? tokens : []).filter((t): t is string => typeof t === "string" && TOKEN.test(t)).slice(0, MAX_VIDEOS);
  if (!list.length) return [];
  const dir = join(UPLOAD_DIR, listingId);
  await mkdir(dir, { recursive: true });
  const out: ListingVideo[] = [];
  for (const t of list) {
    try {
      await rename(join(INCOMING, `${t}.mp4`), join(dir, `video-${t}.mp4`));
    } catch {
      continue;
    }
    const hasPoster = await rename(join(INCOMING, `${t}.jpg`), join(dir, `video-${t}.jpg`)).then(
      () => true,
      () => false,
    );
    out.push({ src: `/api/media/${listingId}/video-${t}.mp4`, poster: hasPoster ? `/api/media/${listingId}/video-${t}.jpg` : null });
  }
  return out;
}
