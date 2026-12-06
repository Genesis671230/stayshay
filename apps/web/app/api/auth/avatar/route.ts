import { NextResponse } from "next/server";
import { currentUser, setPicture } from "@/lib/auth";
import { savePhoto } from "@/lib/roommates";

/** Profile photo upload (multipart field "photo"). Cropped to a 600px square JPEG. */
export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ ok: false, error: "signin" }, { status: 401 });
  const form = await req.formData().catch(() => null);
  const file = form?.get("photo");
  if (!(file instanceof File)) return NextResponse.json({ ok: false, error: "Choose a photo" }, { status: 400 });
  const url = await savePhoto(`user-${user.id.slice(0, 8)}`, file);
  if (!url) return NextResponse.json({ ok: false, error: "Use a JPG, PNG or WEBP photo under 10 MB" }, { status: 422 });
  await setPicture(user.id, url);
  return NextResponse.json({ ok: true, picture: url });
}
