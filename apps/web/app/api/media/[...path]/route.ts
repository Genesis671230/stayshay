import { createReadStream } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import { join, normalize } from "node:path";
import { Readable } from "node:stream";
import { UPLOAD_DIR } from "@/lib/store";

const TYPES: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", avif: "image/avif", heic: "image/heic", mp4: "video/mp4", webm: "video/webm" };
const CACHE = "public, max-age=31536000, immutable";

// Uploaded photos and videos live outside /public (files added after build aren't served from there).
// Videos honour Range requests so they seek, and so Safari/iOS will play them at all.
export async function GET(req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const rel = normalize((await params).path.join("/"));
  if (rel.startsWith("..") || rel.includes("\0")) return new Response("Not found", { status: 404 });
  const ext = rel.split(".").pop() ?? "";
  const type = TYPES[ext] ?? "application/octet-stream";
  const file = join(UPLOAD_DIR, rel);
  try {
    if (type.startsWith("video/")) {
      const { size } = await stat(file);
      const m = /bytes=(\d*)-(\d*)/.exec(req.headers.get("range") ?? "");
      if (m) {
        const start = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]));
        const end = m[1] && m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
        if (start >= size || start > end) return new Response(null, { status: 416, headers: { "content-range": `bytes */${size}` } });
        const body = Readable.toWeb(createReadStream(file, { start, end })) as ReadableStream;
        return new Response(body, { status: 206, headers: { "content-type": type, "content-length": String(end - start + 1), "content-range": `bytes ${start}-${end}/${size}`, "accept-ranges": "bytes", "cache-control": CACHE } });
      }
      const body = Readable.toWeb(createReadStream(file)) as ReadableStream;
      return new Response(body, { headers: { "content-type": type, "content-length": String(size), "accept-ranges": "bytes", "cache-control": CACHE } });
    }
    const body = await readFile(file);
    return new Response(new Uint8Array(body), { headers: { "content-type": type, "cache-control": CACHE } });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
