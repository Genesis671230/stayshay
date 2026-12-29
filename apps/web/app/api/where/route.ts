import { NextResponse } from "next/server";
import { isBot, whereIs } from "@/lib/live";
import { emirateFrom } from "@/lib/city-data";

export const dynamic = "force-dynamic";

/** The visitor's emirate from their connection, or "" when it is outside the UAE or unclear. Never returns the address itself. */
export async function GET(req: Request) {
  const ip = req.headers.get("cf-connecting-ip") || req.headers.get("x-real-ip") || "";
  const country = req.headers.get("cf-ipcountry");
  const abroad = !!country && country !== "AE";
  const geo = !ip || abroad || isBot(req.headers.get("user-agent") ?? "") ? null : await whereIs(ip, country).catch(() => null);
  return NextResponse.json({ city: geo ? emirateFrom(geo) : "" }, { headers: { "cache-control": "private, no-store" } });
}
