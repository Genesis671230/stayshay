import { NextResponse } from "next/server";
import { currentUser, googleEnabled, toPublic } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const u = await currentUser();
  return NextResponse.json({ user: u ? toPublic(u) : null, google: googleEnabled(), googleClientId: googleEnabled() ? process.env.GOOGLE_CLIENT_ID : null }, { headers: { "cache-control": "no-store" } });
}
