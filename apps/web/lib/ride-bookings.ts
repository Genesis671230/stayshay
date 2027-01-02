import { randomUUID } from "node:crypto";
import { adFromRequest, readJson, refCodeFromRequest, srcFromRequest, updateJson } from "./store";
import { esc, notify, sendTelegram } from "./telegram";
import { bookingKeyOk } from "./booking-link";
import { SITE } from "./seo";
import { rideSummary } from "./ride-format";
import { getCheckoutSession, stripeEnabled, stripeCall, type CheckoutSession } from "./stripe";

/**
 * Ride and car bookings: airport transfers, city-to-city rides, monthly pick & drop and car rental.
 * Kept apart from the room leads (ride-bookings.json) because a ride has its own life:
 *   new → quoted (price set, pay link sent) → confirmed (driver assigned) → paid → done, or cancelled.
 * Money: the customer pays the fixed fare by card through Stripe Checkout (at booking, or from a link the team
 * sends on WhatsApp), or pays the driver. Paid is only ever set from Stripe (webhook or the return page).
 */
import type { RideBooking } from "./ride-format";
export type { RideBooking, RideMode, RideStatus } from "./ride-format";

const FILE = "ride-bookings.json";
export const readRideBookings = () => readJson<RideBooking[]>(FILE, []);

export type RideInput = Omit<RideBooking, "id" | "status" | "createdAt" | "updatedAt" | "src" | "refCode" | "checkoutId" | "checkoutUrl" | "paidAt" | "paidAed" | "key" | "answeredAt" | "ad">;

export async function createRideBooking(i: RideInput): Promise<RideBooking> {
  const now = new Date().toISOString();
  const [src, refCode, ad] = await Promise.all([srcFromRequest().catch(() => null), refCodeFromRequest().catch(() => null), adFromRequest().catch(() => null)]);
  const b: RideBooking = { ...i, id: `T${randomUUID().replace(/-/g, "").slice(0, 7).toUpperCase()}`, status: "new", createdAt: now, updatedAt: now, src, refCode, ad, key: randomUUID().replace(/-/g, "").slice(0, 16) };
  const digits = b.phone.replace(/\D/g, "");
  // A full disk must not lose a customer: the alert goes out first, then the error reaches the form.
  await updateJson<RideBooking[]>(FILE, [], (all) => [b, ...all].slice(0, 10000)).catch(async (e) => {
    await sendTelegram(`🆘 <b>RIDE NOT SAVED (${esc(String((e as NodeJS.ErrnoException).code ?? "error"))})</b>\n${esc(b.name)} · +${esc(digits)}\n${esc(rideSummary(b))}\nAnswer from here, it is not in admin.`, { urgent: true }).catch(() => {});
    throw e;
  });
  notify(
    [
      `🚗 <b>RIDE BOOKING ${b.id}</b>${b.src ? ` · from ${esc(b.src)}` : ""} · via ${b.channel}`,
      b.ad?.gclid || b.ad?.campaign ? `📣 From an ad${b.ad.campaign ? `: ${esc(b.ad.campaign)}` : ""}${b.ad.term ? ` · ${esc(b.ad.term)}` : ""}` : "",
      `${esc(b.name)} · +${esc(digits)}${b.email ? ` · ${esc(b.email)}` : ""}`,
      esc(rideSummary(b)),
      b.fromAt ? `Pick-up pin: https://maps.google.com/?q=${b.fromAt.lat},${b.fromAt.lng}` : "",
      b.toAt ? `Drop-off pin: https://maps.google.com/?q=${b.toAt.lat},${b.toAt.lng}` : "",
      b.estimateAed ? `Site fare: from AED ${b.estimateAed}${b.offerPct ? ` (first ride, ${b.offerPct}% off)` : ""}` : "No estimate: quote it",
      b.note ? `Note: ${esc(b.note)}` : "",
      "Find a driver, set the price in admin, send the pay link.",
    ].filter(Boolean).join("\n"),
    { urgent: true, buttons: [[...(digits.length >= 9 ? [{ text: "WhatsApp them", url: `https://wa.me/${digits}` }] : []), { text: "Open rides", url: `${SITE}/admin/rides` }]] },
  );
  void import("./events").then((ev) => ev.appendEvent({ t: Date.now(), ev: "lead", slot: "ride", src: src ?? undefined, ad: ad ? ev.adKey(ad) : undefined, label: b.mode === "transfer" ? "ride · transfer" : `ride · ${b.mode}`, page: b.page || "/transfers" })).catch(() => {});
  return b;
}

export async function updateRideBooking(id: string, patch: Partial<Pick<RideBooking, "status" | "priceAed" | "driverName" | "driverPhone" | "costAed" | "adminNote" | "checkoutId" | "checkoutUrl" | "email">>) {
  let found: RideBooking | undefined;
  await updateJson<RideBooking[]>(FILE, [], (all) => all.map((b) => {
      if (b.id !== id) return b;
      const now = new Date().toISOString();
      const answered = b.answeredAt ?? (patch.priceAed || patch.driverName || (patch.status && patch.status !== "new") ? now : undefined);
      // They said yes to the old price, not to this one.
      const again = "priceAed" in patch && patch.priceAed !== b.priceAed ? { customerConfirmedAt: null } : {};
      return (found = { ...b, ...patch, ...again, answeredAt: answered, updatedAt: now });
    }));
  return found;
}

/** One booking, for the person holding its key. */
export async function rideForKey(id: string, key: string): Promise<RideBooking | null> {
  if (!/^T[0-9A-F]{7}$/.test(id) || !key) return null;
  const b = (await readRideBookings()).find((x) => x.id === id);
  return b && (b.key ? b.key === key : bookingKeyOk(id, key)) ? b : null;
}

/**
 * The customer says yes to the price they were looking at. If the team changed it meanwhile, nothing is confirmed and
 * the page shows the new one. Safe to call twice; the team hears about it once.
 */
export async function confirmRide(id: string, key: string, seenAed: number): Promise<{ ok: boolean; booking: RideBooking } | null> {
  if (!(await rideForKey(id, key))) return null;
  let found: RideBooking | undefined;
  let ok = false;
  let first = false;
  await updateJson<RideBooking[]>(FILE, [], (all) => all.map((b) => {
      if (b.id !== id) return b;
      ok = !!b.priceAed && b.priceAed === seenAed && b.status !== "cancelled" && b.status !== "done";
      first = ok && !b.customerConfirmedAt;
      const now = new Date().toISOString();
      return (found = first ? { ...b, customerConfirmedAt: now, updatedAt: now } : b);
    }));
  if (!found) return null;
  if (first) {
    const digits = found.phone.replace(/\D/g, "");
    notify([`✅ <b>CUSTOMER CONFIRMED ride ${found.id}</b> · AED ${found.priceAed}`, `${esc(found.name)} · +${esc(digits)}`, esc(rideSummary(found)), found.driverName ? `Driver: ${esc(found.driverName)}` : "⚠️ No driver assigned yet: assign one now."].join("\n"), {
      urgent: true,
      buttons: [[{ text: "WhatsApp customer", url: `https://wa.me/${digits}` }, { text: "Open rides", url: `${SITE}/admin/rides` }]],
    });
  }
  return { ok, booking: found };
}

/** Count a "no reply yet" reminder (followups cron). */
export async function markRideReminded(id: string, reminders: number) {
  await updateJson<RideBooking[]>(FILE, [], (all) => all.map((b) => (b.id === id ? { ...b, reminders } : b)));
}

/** A Stripe Checkout page for the booking's fixed price (good for 23 hours). */
export async function createRidePayLink(id: string, origin = SITE): Promise<RideBooking> {
  if (!stripeEnabled()) throw new Error("stripe_off");
  const b = (await readRideBookings()).find((x) => x.id === id);
  if (!b) throw new Error("not_found");
  const amount = Math.round(b.priceAed ?? b.estimateAed ?? 0);
  if (amount < 20) throw new Error("no_price");
  const title = b.mode === "transfer" ? `Private transfer · ${b.from} → ${b.to}` : `${b.what || "Car rental"}${b.car ? ` · ${b.car}` : ""}`;
  const s = await stripeCall<CheckoutSession>("POST", "checkout/sessions", {
    mode: "payment",
    line_items: [{ quantity: 1, price_data: { currency: "aed", unit_amount: amount * 100, product_data: { name: `Stayshay Rides · ${title}`.slice(0, 250), description: `${rideSummary(b)} · ref ${b.id}. Price incl. tolls and parking. Full refund if we cannot confirm your car, free cancellation up to 6 hours before.`.slice(0, 500) } } }],
    ...(b.email ? { customer_email: b.email } : {}),
    client_reference_id: b.id,
    metadata: { product: "stayshay_ride", rideId: b.id },
    payment_intent_data: { statement_descriptor_suffix: "STAYSHAY", description: `Stayshay ride ${b.id}`, metadata: { rideId: b.id } },
    phone_number_collection: { enabled: !b.phone },
    success_url: `${origin}/transfers/paid?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/transfers?pay=cancelled&ref=${b.id}`,
    expires_at: Math.floor(Date.now() / 1000) + 23 * 3600,
  });
  const next = await updateRideBooking(id, { checkoutId: s.id, checkoutUrl: s.url, priceAed: amount, status: b.status === "new" ? "quoted" : b.status });
  return next!;
}

/** Marks the booking paid from a Stripe session (webhook or return page). Idempotent. */
export async function confirmRidePaid(s: CheckoutSession): Promise<RideBooking | null> {
  if (s.payment_status !== "paid" || s.metadata?.product !== "stayshay_ride") return null;
  const id = s.metadata.rideId;
  let changed: RideBooking | null = null;
  let found: RideBooking | null = null;
  await updateJson<RideBooking[]>(FILE, [], (all) =>
    all.map((b) => {
      if (b.id !== id) return b;
      found = b;
      if (b.paidAt) return b;
      changed = { ...b, status: b.status === "done" ? "done" : "paid", paidAt: new Date().toISOString(), paidAed: Math.round((s.amount_total ?? 0) / 100), checkoutId: s.id, updatedAt: new Date().toISOString() };
      return changed;
    }),
  );
  if (changed) {
    const b = changed as RideBooking;
    notify([`💰 <b>PAID ride · AED ${b.paidAed}</b> · ${b.id}`, `${esc(b.name)} · +${esc(b.phone)}`, esc(rideSummary(b)), b.driverName ? `Driver: ${esc(b.driverName)}` : "⚠️ No driver assigned yet: assign one now."].join("\n"), {
      urgent: true,
      buttons: [[{ text: "WhatsApp customer", url: `https://wa.me/${b.phone.replace(/\D/g, "")}` }, { text: "Open rides", url: `${SITE}/admin/rides` }]],
    });
  }
  return changed ?? found;
}

export async function confirmRideFromSessionId(sessionId: string) {
  if (!/^cs_[A-Za-z0-9_]+$/.test(sessionId)) return null;
  return confirmRidePaid(await getCheckoutSession(sessionId));
}

export { rideSummary, rideQuoteMessage, rideStatusLabel } from "./ride-format";
