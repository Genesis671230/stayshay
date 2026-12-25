import { NextResponse } from "next/server";
import { rideForKey } from "@/lib/ride-bookings";
import { rideLive } from "@/lib/ride-format";

export const dynamic = "force-dynamic";

/** Where a booking stands, for the person who made it (id + the key they were given). */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const b = await rideForKey(q.get("id") ?? "", q.get("k") ?? "");
  return NextResponse.json(b ? { ok: true, ride: rideLive(b) } : { ok: false }, { status: b ? 200 : 404, headers: { "cache-control": "no-store" } });
}
