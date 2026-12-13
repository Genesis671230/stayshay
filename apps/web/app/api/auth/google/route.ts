import { NextResponse } from "next/server";
import { googleAuthUrl, googleEnabled, newState, siteUrl } from "@/lib/auth";

/** Starts Google sign-in. `?next=/path` returns there afterwards. */
export async function GET(req: Request) {
  const base = siteUrl(req);
  if (!googleEnabled()) return NextResponse.redirect(`${base}/login?error=google_off`);
  const next = new URL(req.url).searchParams.get("next") ?? "/account";
  const state = newState();
  const res = NextResponse.redirect(googleAuthUrl(`${base}/api/auth/google/callback`, state));
  const opts = { httpOnly: true, sameSite: "lax" as const, secure: base.startsWith("https:"), path: "/", maxAge: 600 };
  res.cookies.set("ss_oauth_state", state, opts);
  res.cookies.set("ss_oauth_next", next.startsWith("/") && !next.startsWith("//") ? next : "/account", opts);
  // soft=1: the "save your search" prompt. Bring them straight back to the page they were on (phone can come later)
  // and record that they asked for new-room and deal emails.
  if (new URL(req.url).searchParams.get("soft") === "1") res.cookies.set("ss_oauth_soft", "1", opts);
  return res;
}
