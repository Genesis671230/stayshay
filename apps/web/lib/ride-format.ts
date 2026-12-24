/** Ride booking types and text helpers, safe for client components (no server imports). */
export type RideStatus = "new" | "quoted" | "confirmed" | "paid" | "done" | "cancelled";
export type RideMode = "transfer" | "rental" | "monthly";

export interface RideBooking {
  id: string;
  mode: RideMode;
  status: RideStatus;
  createdAt: string;
  updatedAt: string;
  name: string;
  phone: string;
  email?: string | null;
  userId?: string | null;
  /** Transfer: pick-up and drop-off. Rental / monthly: what was asked for. */
  from?: string;
  to?: string;
  what?: string;
  /** Exact pins, when the customer picked a place or moved the pin. */
  fromAt?: { lat: number; lng: number };
  toAt?: { lat: number; lng: number };
  /** First-ride discount already taken off estimateAed. */
  offerPct?: number;
  /** Empty when the day is still to be agreed on WhatsApp. */
  date: string;
  time?: string;
  vehicle?: string;
  passengers?: number;
  bags?: number;
  flight?: string;
  car?: string;
  duration?: string;
  driver?: boolean;
  note?: string;
  page?: string;
  /** Fare shown on the site when they booked. */
  estimateAed?: number;
  /** Fixed price the team confirmed (what the pay link charges). */
  priceAed?: number;
  driverName?: string;
  driverPhone?: string;
  /** Supplier cost, to see the margin. Admin only. */
  costAed?: number;
  checkoutId?: string | null;
  checkoutUrl?: string | null;
  paidAt?: string | null;
  paidAed?: number;
  channel: "web" | "mcp" | "api" | "admin";
  src?: string | null;
  refCode?: string | null;
  adminNote?: string;
  /** Unanswered-request reminders sent to the team (followups cron): 15 min, then 2 h. */
  reminders?: number;
}

export const STATUS_LABEL: Record<RideStatus, string> = { new: "New", quoted: "Quoted", confirmed: "Confirmed", paid: "Paid", done: "Done", cancelled: "Cancelled" };
export const rideStatusLabel = (s: RideStatus) => STATUS_LABEL[s];

export function rideSummary(b: Pick<RideBooking, "mode" | "from" | "to" | "what" | "date" | "time" | "vehicle" | "car" | "duration" | "driver" | "passengers" | "flight">): string {
  if (b.mode === "transfer") return `${b.from || "?"} → ${b.to || "?"} · ${b.date || "day to agree"}${b.time ? ` ${b.time}` : ""}${b.vehicle ? ` · ${b.vehicle}` : ""}${b.passengers ? ` · ${b.passengers} pax` : ""}${b.flight ? ` · flight ${b.flight}` : ""}`;
  const trip = b.from && b.to ? ` · ${b.from} → ${b.to}` : b.from ? ` · ${b.from}` : "";
  return `${b.what || "Car"}${trip}${b.car ? ` · ${b.car}` : ""}${b.driver ? " with driver" : ""}${b.date ? ` · from ${b.date}` : " · start to agree"}${b.time ? ` ${b.time}` : ""}${b.duration ? ` · ${b.duration}` : ""}`;
}

/** The WhatsApp text the team sends with the price and pay link. */
export function rideQuoteMessage(b: RideBooking): string {
  const first = b.name.split(" ")[0] || "there";
  const lines = [`Hi ${first}, this is Patricia from Stayshay Rides.`, `Your booking ${b.id}: ${rideSummary(b)}.`];
  if (b.priceAed) lines.push(`Fixed price: AED ${b.priceAed}, tolls and parking included.`);
  if (b.checkoutUrl) lines.push(`Pay securely by card to lock it in: ${b.checkoutUrl}`);
  else lines.push("You can pay the driver in cash or by card.");
  if (b.driverName) lines.push(`Your driver: ${b.driverName}${b.driverPhone ? `, ${b.driverPhone}` : ""}.`);
  return lines.join("\n");
}
