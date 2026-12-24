import { NextResponse } from "next/server";
import { readPoint } from "@/lib/geo";
import { quoteTrip } from "@/lib/ride-quote";

export const dynamic = "force-dynamic";

/** Distance, time, Salik gates and starting price between two places. */
export async function POST(req: Request) {
  const b = (await req.json().catch(() => null)) as { from?: unknown; to?: unknown } | null;
  const from = readPoint(b?.from);
  const to = readPoint(b?.to);
  const quote = from && to ? quoteTrip(from, to) : null;
  return NextResponse.json(quote ? { ok: true, from, to, quote } : { ok: false });
}
