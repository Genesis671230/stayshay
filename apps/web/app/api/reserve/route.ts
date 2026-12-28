import { NextResponse } from "next/server";
import { currentUser, siteUrl } from "@/lib/auth";
import { getListing } from "@/lib/store";
import { createReservation, validateReserve } from "@/lib/reservations";
import { bookingPath } from "@/lib/booking-link";
import { FEE_TERMS, reservationFee } from "@/lib/reserve-fee";

export const dynamic = "force-dynamic";
const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "content-type" };
const hits = new Map<string, number[]>();

/** GET /api/reserve?listingId=X → what it costs to reserve. */
export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("listingId") ?? "";
  const l = await getListing(id);
  const fee = l ? reservationFee(l) : null;
  if (!l || fee === null) return NextResponse.json({ ok: false, error: "not_reservable" }, { status: 404, headers: cors });
  return NextResponse.json({ ok: true, listingId: l.id, title: l.title, rentAed: l.priceAed, feeAed: fee, terms: FEE_TERMS }, { headers: cors });
}

/**
 * POST { listingId, name, phone, email, moveIn, note? } → { ok, reservationId, feeAed, paymentUrl|null }
 * Used by the website, the Shay chat, ChatGPT/Claude via MCP and custom GPT actions (see /openapi.json).
 */
export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "?";
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 30 * 60_000);
  if (recent.length >= 8) return NextResponse.json({ ok: false, error: "slow_down" }, { status: 429, headers: cors });
  hits.set(ip, [...recent, now]);

  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const listing = await getListing(String(b.listingId ?? ""));
  if (!listing || reservationFee(listing) === null) return NextResponse.json({ ok: false, errors: { listing: "This place can’t be reserved online." } }, { status: 404, headers: cors });
  const check = validateReserve(b);
  if (!check.ok) return NextResponse.json({ ok: false, errors: check.errors }, { status: 422, headers: cors });
  const user = await currentUser().catch(() => null);
  const channel = b.channel === "chat" || b.channel === "mcp" || b.channel === "api" ? b.channel : "web";
  try {
    const r = await createReservation({ listing, ...check.value, note: typeof b.note === "string" ? b.note : undefined, userId: user?.id ?? null, channel }, siteUrl(req));
    return NextResponse.json({ ok: true, reservationId: r.id, feeAed: r.feeAed, status: r.status, paymentUrl: r.checkoutUrl ?? null, bookingUrl: `${siteUrl(req)}${bookingPath(r.id)}`, terms: FEE_TERMS }, { headers: cors });
  } catch (e) {
    console.error("[reserve]", e);
    return NextResponse.json({ ok: false, error: "payments_unavailable" }, { status: 503, headers: cors });
  }
}

export function OPTIONS() {
  return new NextResponse(null, { headers: { ...cors, "access-control-allow-methods": "GET,POST,OPTIONS" } });
}
