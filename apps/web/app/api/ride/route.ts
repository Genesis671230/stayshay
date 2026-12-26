import { NextResponse } from "next/server";
import { normalizePhone } from "@stayshay/core";
import { createRideBooking, createRidePayLink, readRideBookings } from "@/lib/ride-bookings";
import { stripeEnabled } from "@/lib/stripe";
import { SITE } from "@/lib/seo";
import { VEHICLES, quoteFare } from "@/lib/rides";
import { readPoint } from "@/lib/geo";
import { CAR_BY_SLUG, rentTotal } from "@/lib/supercars";
import { quoteTrip } from "@/lib/ride-quote";
import { currentUser } from "@/lib/auth";
import { appendEvent } from "@/lib/events";
import { rideLive } from "@/lib/ride-format";

export const dynamic = "force-dynamic";

const recent = new Map<string, number[]>();

/** Airport transfer, city-to-city ride or car-rental request: is stored as a ride booking (/admin/rides) + Telegram; optional card payment right away. */
export async function POST(req: Request) {
  const ip = req.headers.get("cf-connecting-ip") || req.headers.get("x-real-ip") || "";
  const now = Date.now();
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < 3_600_000);
  if (hits.length >= 6) return NextResponse.json({ ok: false, error: "Too many requests. Please WhatsApp us." }, { status: 429 });
  hits.push(now);
  recent.set(ip, hits);

  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!b || b.website) return NextResponse.json({ ok: true, id: "ok" });
  const s = (k: string, n = 120) => (typeof b[k] === "string" ? (b[k] as string).trim().slice(0, n) : "");
  const errors: Record<string, string> = {};
  const name = s("name", 60);
  const phone = normalizePhone(s("phone", 30)) ?? "";
  const mode = s("mode") === "rental" ? "rental" : s("mode") === "monthly" ? "monthly" : "transfer";
  const date = s("date", 10);
  if (name.length < 2) errors.name = "Your name";
  if (phone.replace(/\D/g, "").length < 9) errors.phone = "A WhatsApp number we can reach";
  // The forms only ask where. The day and time are agreed on WhatsApp, so a missing date is fine and a broken one is not.
  if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) errors.date = "Pick a date";
  if (mode !== "rental" && (!s("from") || !s("to"))) errors.from = mode === "monthly" ? "Home and work areas" : "Pick-up and drop-off";
  if (Object.keys(errors).length) return NextResponse.json({ ok: false, errors }, { status: 422 });

  const u = await currentUser().catch(() => null);
  const email = s("email", 200).toLowerCase();
  const vehicle = s("vehicle", 20);
  // Transfers are priced here, never by the browser: this number is what a card payment charges.
  const known = VEHICLES.find((v) => v.key === (vehicle || "sedan"))?.key;
  const pin = (at: unknown, name: string) => readPoint(at && typeof at === "object" ? { ...at, name } : name);
  const a = pin(b.fromAt, s("from"));
  const z = pin(b.toAt, s("to"));
  const trip = mode === "transfer" && a && z ? quoteTrip(a, z) : null;
  // First-ride offer: once per WhatsApp number.
  const first = !!trip?.offer && !(await readRideBookings()).some((r) => r.status !== "cancelled" && r.phone.replace(/\D/g, "") === phone.replace(/\D/g, ""));
  // Self-drive luxury cars: list price for the days, worked out here. With a driver it is quoted by a person.
  const rented = mode === "rental" ? CAR_BY_SLUG.get(s("carSlug", 60)) : undefined;
  const estimate = rented ? (b.driver === true ? undefined : rentTotal(rented, Number(b.days) || 1)) : mode === "transfer" ? (trip && !vehicle ? (first ? trip.offer!.price : trip.price) : known ? quoteFare(s("from"), s("to"), known) : undefined) : mode === "monthly" && a && z ? quoteTrip(a, z)?.monthly : Number(b.estimate) > 0 ? Math.round(Number(b.estimate)) : undefined;
  const rec = await createRideBooking({
    mode: mode === "monthly" ? "monthly" : mode === "rental" ? (/month|transport|pick/i.test(s("what")) && !/rental/i.test(s("what")) ? "monthly" : "rental") : "transfer",
    name,
    phone,
    email: /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email) ? email : (u?.email ?? null),
    userId: u?.id ?? null,
    date,
    time: s("time", 5),
    from: s("from"),
    to: s("to"),
    vehicle,
    passengers: Math.min(20, Math.max(1, Number(b.passengers) || 1)),
    bags: Math.min(20, Math.max(0, Number(b.bags) || 0)),
    flight: s("flight", 12).toUpperCase(),
    estimateAed: estimate,
    ...(b.fromAt && a ? { fromAt: { lat: a.lat, lng: a.lng } } : {}),
    ...(b.toAt && z ? { toAt: { lat: z.lat, lng: z.lng } } : {}),
    ...(trip && !vehicle && first ? { offerPct: trip.offer!.pct } : {}),
    what: s("what"),
    car: rented?.name ?? s("car", 40),
    duration: s("duration", 40),
    driver: b.driver === true,
    note: s("note", 400),
    page: s("page", 160),
    channel: b.channel === "api" ? "api" : "web",
  });
  void appendEvent({ t: now, ev: "click", slot: "ride_booked", label: mode !== "transfer" ? `rental:${rec.what}` : `${rec.from} → ${rec.to}`, page: String(rec.page) }).catch(() => {});

  // Pay now: a fixed-fare transfer can be paid by card right away (the cash-flow path).
  let payUrl: string | null = null;
  if (b.pay === true && rec.mode === "transfer" && estimate && stripeEnabled()) {
    const origin = new URL(req.url).origin.includes("localhost") ? new URL(req.url).origin : SITE;
    payUrl = (await createRidePayLink(rec.id, origin).catch((e) => (console.error("[ride] pay link", e), null)))?.checkoutUrl ?? null;
  }
  return NextResponse.json({ ok: true, id: rec.id, key: rec.key, ride: rideLive(rec), price: rec.estimateAed ?? null, payUrl });
}
