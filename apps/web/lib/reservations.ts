import { randomUUID } from "node:crypto";
import { AREA_BY_SLUG, type Listing } from "@stayshay/core";
import { addLead, readJson, srcFromRequest, updateJson } from "./store";
import { esc, notify } from "./telegram";
import { reservationFee } from "./reserve-fee";
import { bookingKeyOk } from "./booking-link";
import { SITE } from "./seo";
import { stripeEnabled, type CheckoutSession } from "./stripe";

/**
 * Reservations: a renter holds a place by paying the reservation fee (lib/reserve-fee.ts) through Stripe Checkout,
 * from the website, the Shay chat, ChatGPT/Claude (MCP tool reserve_place) or a custom GPT (OpenAPI /api/reserve).
 * Stored in reservations.json. Paid = confirmed with Stripe (webhook or the return page), never trusted from the browser.
 */
export type ReservationStatus = "pending_payment" | "reserved" | "paid" | "moved_in" | "cancelled" | "refunded";

export interface Reservation {
  id: string;
  listingId: string;
  listingTitle: string;
  type: Listing["type"];
  areaSlug: string;
  rentAed: number;
  feeAed: number;
  name: string;
  phone: string;
  email: string;
  moveIn: string;
  note?: string;
  userId?: string | null;
  ownerUserId?: string | null;
  channel: "web" | "chat" | "mcp" | "api" | "admin";
  /** Private to the team. */
  adminNote?: string;
  src?: string | null;
  status: ReservationStatus;
  checkoutId?: string | null;
  checkoutUrl?: string | null;
  createdAt: string;
  paidAt?: string | null;
  /** The team checked with the owner that the home is free. Only then can the renter confirm. */
  ownerOkAt?: string | null;
  /** The renter said yes to the move-in day on their booking page. A new day clears it. */
  renterConfirmedAt?: string | null;
}

const FILE = "reservations.json";
export const readReservations = () => readJson<Reservation[]>(FILE, []);

export interface ReserveInput {
  listing: Listing;
  name: string;
  phone: string;
  email: string;
  moveIn: string;
  note?: string;
  userId?: string | null;
  channel: Reservation["channel"];
}

export type ReserveErrors = Partial<Record<"name" | "phone" | "email" | "moveIn" | "listing", string>>;

export function validateReserve(b: { name?: unknown; phone?: unknown; email?: unknown; moveIn?: unknown }) {
  const errors: ReserveErrors = {};
  const name = String(b.name ?? "").trim().slice(0, 80);
  const digits = String(b.phone ?? "").replace(/\D/g, "");
  const email = String(b.email ?? "").trim().toLowerCase().slice(0, 200);
  const moveIn = String(b.moveIn ?? "").trim();
  if (name.length < 2) errors.name = "Your name";
  let phone = digits;
  if (digits.startsWith("05") && digits.length === 10) phone = `971${digits.slice(1)}`;
  else if (digits.startsWith("5") && digits.length === 9) phone = `971${digits}`;
  if (phone.length < 9 || phone.length > 15) errors.phone = "A WhatsApp number, e.g. +971 50 123 4567";
  if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email)) errors.email = "A valid email for your receipt";
  const today = new Date().toISOString().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(moveIn) || moveIn < today) errors.moveIn = "Pick a move-in date from today";
  return { ok: Object.keys(errors).length === 0, errors, value: { name, phone, email, moveIn } };
}

/** Creates the reservation and, when there is a fee, a Stripe Checkout page to pay it. */
export async function createReservation(i: ReserveInput, origin: string): Promise<Reservation> {
  const fee = reservationFee(i.listing);
  if (fee === null) throw new Error("not_reservable");
  const now = new Date().toISOString();
  const r: Reservation = {
    id: `R${randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase()}`,
    listingId: i.listing.id,
    listingTitle: i.listing.title,
    type: i.listing.type,
    areaSlug: i.listing.areaSlug,
    rentAed: i.listing.priceAed,
    feeAed: fee,
    name: i.name,
    phone: i.phone,
    email: i.email,
    moveIn: i.moveIn,
    note: i.note?.slice(0, 500),
    userId: i.userId ?? null,
    ownerUserId: i.listing.ownerUserId ?? null,
    channel: i.channel,
    src: await srcFromRequest(),
    status: fee > 0 ? "pending_payment" : "reserved",
    createdAt: now,
  };
  if (fee > 0) {
    if (!stripeEnabled()) throw new Error("payments_off");
    const { createReservationCheckout } = await import("./stripe");
    const s = await createReservationCheckout({ reservation: r, origin });
    r.checkoutId = s.id;
    r.checkoutUrl = s.url;
  }
  await updateJson<Reservation[]>(FILE, [], (all) => [r, ...all].slice(0, 20000));
  // Same pipeline as every other request: admin console + Telegram.
  await addLead(
    "reservation",
    { name: r.name, phone: r.phone, email: r.email, listingId: r.listingId, moveIn: r.moveIn, fee: fee ? `AED ${fee} (awaiting payment)` : "free reservation", channel: r.channel, reservation: r.id },
    { listingId: r.listingId, listingTitle: r.listingTitle, email: r.email, userId: r.userId ?? null },
  );
  return r;
}

/** Marks a reservation paid after checking the Checkout session with Stripe. Safe to call twice. */
export async function confirmPaid(s: CheckoutSession): Promise<Reservation | null> {
  const id = s.metadata?.reservationId;
  if (!id || s.metadata?.product !== "stayshay_reservation" || s.payment_status !== "paid") return null;
  let changed: Reservation | null = null;
  let found: Reservation | null = null;
  await updateJson<Reservation[]>(FILE, [], (all) =>
    all.map((r) => {
      if (r.id !== id) return r;
      found = r;
      if (r.status === "paid") return r;
      changed = { ...r, status: "paid", paidAt: new Date().toISOString(), checkoutId: s.id };
      return changed;
    }),
  );
  if (changed) {
    const r = changed as Reservation;
    const area = AREA_BY_SLUG.get(r.areaSlug)?.name ?? r.areaSlug;
    notify(
      [`💰 <b>PAID reservation · AED ${r.feeAed}</b>`, `${esc(r.listingTitle)} · ${esc(area)}`, `${esc(r.name)} · +${esc(r.phone)} · ${esc(r.email)}`, `Move-in ${esc(r.moveIn)} · ref ${r.id} · via ${r.channel}`, r.ownerUserId ? "Owner has a Stayshay account: they see it in their account." : "Call the owner to confirm."].join("\n"),
      { urgent: true, buttons: [[{ text: "WhatsApp renter", url: `https://wa.me/${r.phone}` }, { text: "Listing", url: `${SITE}/listing/${r.listingId.toLowerCase()}` }]] },
    );
  }
  return changed ?? found;
}

/** Reservations a renter made, and reservations on places an owner listed. */
export async function reservationsFor(userId: string, email: string) {
  const all = await readReservations();
  return {
    mine: all.filter((r) => r.userId === userId || (!!email && r.email === email.toLowerCase())).slice(0, 30),
    onMyListings: all.filter((r) => r.ownerUserId === userId && r.status !== "pending_payment" && r.status !== "cancelled").slice(0, 50),
  };
}

/** Admin: move a reservation along or correct it. Money states come from Stripe only, never from here. */
export async function editReservation(id: string, patch: Partial<Pick<Reservation, "status" | "moveIn" | "adminNote" | "name" | "phone" | "email" | "ownerOkAt">>): Promise<Reservation | null> {
  let found: Reservation | null = null;
  await updateJson<Reservation[]>(FILE, [], (all) => all.map((r) => (r.id === id ? (found = { ...r, ...patch, ...(patch.moveIn && patch.moveIn !== r.moveIn ? { renterConfirmedAt: null } : {}) }) : r)));
  return found;
}

/** One reservation, for the person holding its link. */
export async function homeForKey(id: string, key: string): Promise<Reservation | null> {
  if (!/^R[0-9A-F]{8}$/.test(id) || !bookingKeyOk(id, key)) return null;
  return (await readReservations()).find((r) => r.id === id) ?? null;
}

/** The renter says yes to the move-in day they were looking at, once the owner has said the home is free. Safe to call twice. */
export async function confirmHome(id: string, key: string, seenDay: string): Promise<{ ok: boolean; booking: Reservation } | null> {
  if (!(await homeForKey(id, key))) return null;
  let found: Reservation | undefined;
  let ok = false;
  let first = false;
  await updateJson<Reservation[]>(FILE, [], (all) => all.map((r) => {
      if (r.id !== id) return r;
      ok = !!r.ownerOkAt && r.moveIn === seenDay && (r.status === "reserved" || r.status === "paid");
      first = ok && !r.renterConfirmedAt;
      return (found = first ? { ...r, renterConfirmedAt: new Date().toISOString() } : r);
    }));
  if (!found) return null;
  if (first) {
    notify([`✅ <b>RENTER CONFIRMED home ${found.id}</b>`, `${esc(found.listingTitle)} · AED ${found.rentAed} a month`, `${esc(found.name)} · +${esc(found.phone.replace(/\D/g, ""))}`, `Move-in ${esc(found.moveIn)}. Tell the owner and agree the time.`].join("\n"), {
      urgent: true,
      buttons: [[{ text: "WhatsApp renter", url: `https://wa.me/${found.phone.replace(/\D/g, "")}` }, { text: "Open reservations", url: `${SITE}/admin/reservations` }]],
    });
  }
  return { ok, booking: found };
}

/** Admin: a reservation taken by phone or WhatsApp. No fee, no message to anyone. */
export async function addManualReservation(listing: Listing, v: Pick<Reservation, "name" | "phone" | "email" | "moveIn" | "adminNote">): Promise<Reservation> {
  const r: Reservation = { id: `R${randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase()}`, listingId: listing.id, listingTitle: listing.title, type: listing.type, areaSlug: listing.areaSlug, rentAed: listing.priceAed, feeAed: 0, ...v, userId: null, ownerUserId: listing.ownerUserId ?? null, channel: "admin", src: null, status: "reserved", createdAt: new Date().toISOString() };
  await updateJson<Reservation[]>(FILE, [], (all) => [r, ...all].slice(0, 20000));
  return r;
}
