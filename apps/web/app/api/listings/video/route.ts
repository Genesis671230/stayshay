import { NextResponse } from "next/server";
import { MAX_VIDEO_BYTES, ingestVideo } from "@/lib/video";

/**
 * One video tour per request (multipart `video`). Transcoded and parked until the listing is submitted,
 * which claims it by token. Nothing here is public: the listing still goes through admin review.
 */
export const maxDuration = 300;
const hits = new Map<string, number[]>();

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const recent = (hits.get(ip) ?? []).filter((t) => Date.now() - t < 60 * 60 * 1000);
  if (recent.length >= 12) return NextResponse.json({ ok: false, error: "Too many uploads from this connection. Try again in an hour." }, { status: 429 });
  const form = await req.formData().catch(() => null);
  const file = form?.get("video");
  if (!(file instanceof File)) return NextResponse.json({ ok: false, error: "Pick a video" }, { status: 400 });
  if (file.size > MAX_VIDEO_BYTES) return NextResponse.json({ ok: false, error: "Videos can be up to 100 MB" }, { status: 413 });
  hits.set(ip, [...recent, Date.now()]);
  const v = await ingestVideo(file);
  if (!v) return NextResponse.json({ ok: false, error: "We couldn’t read that video. Try an MP4 or MOV from your phone." }, { status: 422 });
  return NextResponse.json({ ok: true, ...v });
}
