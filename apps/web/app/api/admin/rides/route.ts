import { NextResponse } from "next/server";
import { normalizePhone } from "@stayshay/core";
import { adminAllowed } from "@/lib/admin-guard";
import { withRideKey } from "@/lib/booking-link";
import { createRideBooking, createRidePayLink, readRideBookings, updateRideBooking, type RideStatus } from "@/lib/ride-bookings";

export const dynamic = "force-dynamic";
const STATUSES: RideStatus[] = ["new", "quoted", "confirmed", "paid", "done", "cancelled"];

/** Admin: list ride bookings. */
export async function GET() {
  if (!(await adminAllowed())) return NextResponse.json({ ok: false }, { status: 401 });
  return NextResponse.json({ ok: true, bookings: (await readRideBookings()).map(withRideKey) });
}

/** Admin: add a booking taken by phone/WhatsApp, or create a Stripe pay link ({ id, action: "paylink" }). */
export async function POST(req: Request) {
  if (!(await adminAllowed())) return NextResponse.json({ ok: false }, { status: 401 });
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const s = (k: string, n = 120) => (typeof b[k] === "string" ? (b[k] as string).trim().slice(0, n) : "");
  if (b.action === "paylink") {
    try {
      return NextResponse.json({ ok: true, booking: withRideKey(await createRidePayLink(s("id", 20))) });
    } catch (e) {
      const m = (e as Error).message;
      return NextResponse.json({ ok: false, error: m === "no_price" ? "Set a price first" : m === "stripe_off" ? "Stripe is not configured" : m }, { status: 400 });
    }
  }
  const phone = normalizePhone(s("phone", 30)) ?? "";
  if (s("name").length < 2 || phone.length < 9) return NextResponse.json({ ok: false, error: "Name and phone" }, { status: 422 });
  const price = Number(b.priceAed) > 0 ? Math.round(Number(b.priceAed)) : undefined;
  const mode = b.mode === "rental" || b.mode === "monthly" ? b.mode : "transfer";
  const rec = await createRideBooking({ mode, name: s("name", 60), phone, email: s("email", 200) || null, date: s("date", 10) || new Date().toISOString().slice(0, 10), time: s("time", 5), from: s("from"), to: s("to"), what: s("what"), vehicle: s("vehicle", 20) || "sedan", note: s("note", 400), estimateAed: price, channel: "admin" });
  const next = price ? await updateRideBooking(rec.id, { priceAed: price }) : rec;
  return NextResponse.json({ ok: true, booking: next && withRideKey(next) });
}

/** Admin: set price, driver, cost, status, note. */
export async function PATCH(req: Request) {
  if (!(await adminAllowed())) return NextResponse.json({ ok: false }, { status: 401 });
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const id = typeof b.id === "string" ? b.id : "";
  const str = (k: string, n: number) => (typeof b[k] === "string" ? (b[k] as string).trim().slice(0, n) : undefined);
  const num = (k: string) => (k in b ? (Number(b[k]) > 0 ? Math.round(Number(b[k])) : undefined) : undefined);
  const patch: Parameters<typeof updateRideBooking>[1] = {};
  if (typeof b.status === "string" && STATUSES.includes(b.status as RideStatus) && b.status !== "paid") patch.status = b.status as RideStatus;
  for (const k of ["driverName", "driverPhone", "adminNote", "email"] as const) {
    const v = str(k, k === "adminNote" ? 500 : 80);
    if (v !== undefined) patch[k] = v;
  }
  if ("priceAed" in b) {
    patch.priceAed = num("priceAed");
    // A new price makes the old pay link wrong.
    patch.checkoutUrl = null;
    patch.checkoutId = null;
  }
  if ("costAed" in b) patch.costAed = num("costAed");
  const next = await updateRideBooking(id, patch);
  if (!next) return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });
  return NextResponse.json({ ok: true, booking: withRideKey(next) });
}
