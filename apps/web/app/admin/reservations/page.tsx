import type { Metadata } from "next";
import { AREA_BY_SLUG } from "@stayshay/core";
import { AdminLogin } from "@/components/admin";
import { AdminReservations } from "@/components/admin-reservations";
import { adminAllowed } from "@/lib/admin-guard";
import { bookingPath } from "@/lib/booking-link";
import { SITE } from "@/lib/seo";
import { readReservations } from "@/lib/reservations";
import { readRideBookings } from "@/lib/ride-bookings";
import { SERVICES } from "@/lib/services";
import { readLeads } from "@/lib/store";
import { supplierTitle } from "@/lib/supplier-data";
import { readSuppliers } from "@/lib/suppliers";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin · Reservations", robots: { index: false, follow: false } };

/** Every booking in one place: homes, care visits, and how many rides are open (they are run from Rides & cars). */
export default async function Page() {
  if (!(await adminAllowed())) return <AdminLogin />;
  const [homes, leads, rides, suppliers] = await Promise.all([readReservations(), readLeads(), readRideBookings(), readSuppliers()]);
  return (
    <AdminReservations
      homes={homes.map((r) => ({ ...r, area: AREA_BY_SLUG.get(r.areaSlug)?.name ?? r.areaSlug, link: `${SITE}${bookingPath(r.id)}` }))}
      visits={leads.filter((l) => l.kind === "service")}
      ridesOpen={rides.filter((r) => ["new", "quoted", "confirmed", "paid"].includes(r.status)).length}
      services={SERVICES.map((s) => [s.slug, s.name])}
      pros={suppliers.filter((s) => s.kind === "care" && s.status === "live").map((s) => ({ name: s.person?.name || s.name, phone: s.phone, title: supplierTitle(s), jobs: s.jobs }))}
    />
  );
}
