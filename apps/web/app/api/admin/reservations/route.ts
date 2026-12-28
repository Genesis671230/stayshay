import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { normalizePhone } from "@stayshay/core";
import { denyUnlessAdmin } from "@/lib/admin-guard";
import { addManualReservation, editReservation, readReservations, type ReservationStatus } from "@/lib/reservations";
import { bookingPath } from "@/lib/booking-link";
import { SITE } from "@/lib/seo";
import { SERVICE_BY_SLUG } from "@/lib/services";
import { getListingsForAdmin, readLeads, updateJson, updateLeadData, type LeadRecord, type LeadStatus } from "@/lib/store";

export const dynamic = "force-dynamic";
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const linked = <T extends { id: string }>(r: T) => ({ ...r, link: `${SITE}${bookingPath(r.id)}` });
const text = (b: Record<string, unknown>, k: string, n = 80) => (typeof b[k] === "string" ? (b[k] as string).trim().slice(0, n) : "");

/** Add a home reservation or a care visit taken by phone. Rides have their own page. */
export async function POST(req: Request) {
  const no = await denyUnlessAdmin();
  if (no) return no;
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const name = text(b, "name", 60);
  const phone = normalizePhone(text(b, "phone", 30));
  const date = text(b, "date", 10);
  const bad = (error: string) => NextResponse.json({ ok: false, error }, { status: 422 });
  if (name.length < 2) return bad("Enter the customer’s name.");
  if (!phone) return bad("Enter the full WhatsApp number.");
  if (!DAY.test(date)) return bad("Pick a day.");
  if (b.kind === "home") {
    const ref = text(b, "listing", 20).replace(/^#/, "").toUpperCase();
    const listing = (await getListingsForAdmin()).find((l) => l.id.toUpperCase() === ref);
    if (!listing) return bad("No home has that number. Copy it from Listings.");
    return NextResponse.json({ ok: true, home: linked(await addManualReservation(listing, { name, phone, email: text(b, "email", 200), moveIn: date, adminNote: text(b, "note", 500) })) });
  }
  const s = SERVICE_BY_SLUG.get(text(b, "service", 60));
  if (!s) return bad("Choose the service.");
  if (!text(b, "area", 60)) return bad("Enter the area.");
  const now = new Date().toISOString();
  // Saved straight to the list: the team typed it, so nobody needs an alert about it.
  const visit: LeadRecord = { id: randomUUID().slice(0, 8), kind: "service", status: "contacted", createdAt: now, updatedAt: now, name, phone, source: "web", data: { name, phone, service: s.slug, serviceName: s.name, jobs: [s.name], area: text(b, "area", 60), date, time: text(b, "time", 20), people: 1, woman: false, note: text(b, "note", 300), byTeam: true } };
  await updateJson<LeadRecord[]>("leads.json", [], (all) => [visit, ...all].slice(0, 5000));
  return NextResponse.json({ ok: true, visit });
}

const HOME: ReservationStatus[] = ["reserved", "moved_in", "cancelled"];
const VISIT: LeadStatus[] = ["new", "contacted", "matched", "closed"];

export async function PATCH(req: Request) {
  const no = await denyUnlessAdmin();
  if (no) return no;
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const id = text(b, "id", 20);
  if (b.kind === "home") {
    const old = (await readReservations()).find((r) => r.id === id);
    const status = HOME.find((s) => s === b.status);
    // A paid one can finish or be cancelled here, but it can't be turned into "unpaid", and paid is Stripe's word.
    if (status === "reserved" && (old?.status === "paid" || old?.status === "pending_payment" || old?.paidAt)) return NextResponse.json({ ok: false, error: "Payment status comes from Stripe" }, { status: 422 });
    const home = await editReservation(id, { ...(status && { status }), ...(typeof b.ownerOk === "boolean" && { ownerOkAt: b.ownerOk ? new Date().toISOString() : null }), ...(DAY.test(text(b, "date", 10)) && { moveIn: text(b, "date", 10) }), ...(typeof b.note === "string" && { adminNote: text(b, "note", 500) }) });
    return home ? NextResponse.json({ ok: true, home: linked(home) }) : NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
  }
  const old = (await readLeads()).find((l) => l.id === id && l.kind === "service");
  if (!old) return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
  const price = Math.max(0, Math.min(100000, Math.round(Number(b.price) || 0)));
  const visit = await updateLeadData(id, "service", {
    ...(DAY.test(text(b, "date", 10)) && { date: text(b, "date", 10) }),
    ...(typeof b.time === "string" && { time: text(b, "time", 20) }),
    ...(typeof b.pro === "string" && { pro: text(b, "pro", 80) }),
    ...(typeof b.proPhone === "string" && { proPhone: normalizePhone(text(b, "proPhone", 30)) ?? "" }),
    ...(b.price !== undefined && { priceAed: price || null }),
    ...(typeof b.note === "string" && { teamNote: text(b, "note", 500) }),
  }, VISIT.find((s) => s === b.status));
  return NextResponse.json({ ok: true, visit });
}
