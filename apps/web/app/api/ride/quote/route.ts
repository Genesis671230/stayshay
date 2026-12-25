import { NextResponse } from "next/server";
import { readPoint } from "@/lib/geo";
import { quoteTrip } from "@/lib/ride-quote";

export const dynamic = "force-dynamic";

/** The route between two places: map, distance, time and Salik gates. The fare is only given once a booking is saved (/api/ride). */
export async function POST(req: Request) {
  const b = (await req.json().catch(() => null)) as { from?: unknown; to?: unknown } | null;
  const from = readPoint(b?.from);
  const to = readPoint(b?.to);
  const quote = from && to ? quoteTrip(from, to) : null;
  if (!quote) return NextResponse.json({ ok: false });
  const { km, minutes, gates, map } = quote;
  return NextResponse.json({ ok: true, from, to, quote: { km, minutes, gates, map } });
}
