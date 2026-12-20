import { NextResponse } from "next/server";
import { SESSION_COOKIE, googleEnabled, sessionCookieOptions, sessionValue, toPublic, upsertGoogleUser, verifyGoogleIdToken } from "@/lib/auth";
import { pageFromRequest } from "@/lib/store";

/**
 * Google One Tap: the browser posts the ID token Google gave it; we have Google verify it, sign the visitor in
 * and keep them on the same page. Like the soft prompt, it records that they want new-room and deal emails.
 */
export async function POST(req: Request) {
  if (!googleEnabled()) return NextResponse.json({ ok: false, error: "google_off" }, { status: 503 });
  // Same-site only: the token must come from our own page's script.
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (origin && host && new URL(origin).host !== host) return NextResponse.json({ ok: false, error: "origin" }, { status: 403 });
  const { credential } = (await req.json().catch(() => ({}))) as { credential?: string };
  if (!credential || credential.length > 4096) return NextResponse.json({ ok: false, error: "credential" }, { status: 400 });
  try {
    const profile = await verifyGoogleIdToken(credential);
    const page = (await pageFromRequest()).split("?")[0] || null;
    const user = await upsertGoogleUser(profile, { marketing: true, page });
    const res = NextResponse.json({ ok: true, user: toPublic(user) });
    res.cookies.set(SESSION_COOKIE, sessionValue(user.id), sessionCookieOptions);
    return res;
  } catch (e) {
    console.error("[stayshay] google one tap failed", (e as Error).message);
    return NextResponse.json({ ok: false, error: "verify" }, { status: 401 });
  }
}
