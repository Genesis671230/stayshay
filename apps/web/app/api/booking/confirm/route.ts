import { NextResponse } from "next/server";
import { confirmHome } from "@/lib/reservations";
import { confirmRide } from "@/lib/ride-bookings";
import { rideLive } from "@/lib/ride-format";

export const dynamic = "force-dynamic";

/**
 * POST { id, k, seen } from the booking page: the customer says yes to what they are looking at (a ride's price, a
 * home's move-in day). Only a tap confirms, never opening the link: WhatsApp and mail apps open links by themselves.
 */
export async function POST(req: Request) {
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const id = String(b.id ?? "");
  const k = String(b.k ?? "");
  const headers = { "cache-control": "no-store" };
  if (id.startsWith("R")) {
    const r = await confirmHome(id, k, String(b.seen ?? ""));
    return NextResponse.json({ ok: !!r?.ok }, { status: r ? (r.ok ? 200 : 409) : 404, headers });
  }
  const r = await confirmRide(id, k, Number(b.seen));
  return NextResponse.json({ ok: !!r?.ok, ...(r && { ride: rideLive(r.booking) }) }, { status: r ? (r.ok ? 200 : 409) : 404, headers });
}
