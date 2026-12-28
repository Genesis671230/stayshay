import type { Metadata } from "next";
import { AdminLogin } from "@/components/admin";
import { AdminRides } from "@/components/admin-rides";
import { adminAllowed } from "@/lib/admin-guard";
import { withRideKey } from "@/lib/booking-link";
import { readRideBookings } from "@/lib/ride-bookings";
import { readLeads } from "@/lib/store";
import { liveDrivers } from "@/lib/suppliers";
import { stripeEnabled, stripeLive } from "@/lib/stripe";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin · Rides & cars", robots: { index: false, follow: false, nocache: true } };

/** Ride and car bookings with price, driver, pay link and payment status. Older ride leads from the inbox are listed below. */
export default async function Page() {
  if (!(await adminAllowed())) return <AdminLogin />;
  const [bookings, leads, drivers] = await Promise.all([readRideBookings(), readLeads(), liveDrivers()]);
  const legacy = leads.filter((l) => l.kind === "ride").slice(0, 100).map((l) => ({ id: l.id, createdAt: l.createdAt, name: l.name, phone: l.phone, status: l.status, data: l.data as Record<string, unknown> }));
  return <AdminRides drivers={drivers} initial={bookings.map(withRideKey)} legacy={legacy} stripe={stripeEnabled() ? (stripeLive() ? "live" : "test") : "off"} />;
}
