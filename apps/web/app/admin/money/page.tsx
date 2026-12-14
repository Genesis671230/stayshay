import type { Metadata } from "next";
import { AdminLogin } from "@/components/admin";
import { AdminMoney } from "@/components/admin-money";
import { adminAllowed } from "@/lib/admin-guard";
import { readEvents, readSponsors, summarize } from "@/lib/events";
import { readReservations } from "@/lib/reservations";
import { conversionReport } from "@/lib/conversions";
import { readRideBookings } from "@/lib/ride-bookings";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin · Conversions & money", robots: { index: false, follow: false } };

export default async function Page() {
  if (!(await adminAllowed())) return <AdminLogin />;
  const [ev7, ev30, sponsors, reservations, conv1, conv7, conv30, rides] = await Promise.all([readEvents(7), readEvents(30), readSponsors(), readReservations().catch(() => []), conversionReport(1), conversionReport(7), conversionReport(30), readRideBookings().catch(() => [])]);
  const rides30 = rides.filter((r) => Date.parse(r.createdAt) >= Date.now() - 30 * 86_400_000);
  const since30 = Date.now() - 30 * 86_400_000;
  const held = reservations.filter((r) => (r.status === "paid" || r.status === "reserved") && Date.parse(r.createdAt) >= since30);
  return (
    <AdminMoney
      rows7={summarize(ev7.filter((e) => e.ev === "view" || e.ev === "click"))}
      rows30={summarize(ev30.filter((e) => e.ev === "view" || e.ev === "click"))}
      conv1={conv1}
      conv7={conv7}
      rides={{ count: rides30.length, paid: rides30.filter((r) => r.paidAt).length, paidAed: rides30.reduce((n, r) => n + (r.paidAed || 0), 0) }}
      conv30={conv30}
      sponsors={sponsors}
      reservations={{ count: held.length, paid: held.filter((r) => r.status === "paid").length, feesAed: held.filter((r) => r.status === "paid").reduce((n, r) => n + (r.feeAed || 0), 0) }}
    />
  );
}
