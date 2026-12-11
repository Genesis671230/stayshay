import type { Metadata } from "next";
import { AdminLogin } from "@/components/admin";
import { AdminMoney } from "@/components/admin-money";
import { adminAllowed } from "@/lib/admin-guard";
import { readEvents, readSponsors, summarize } from "@/lib/events";
import { readReservations } from "@/lib/reservations";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin · Money", robots: { index: false, follow: false } };

export default async function Page() {
  if (!(await adminAllowed())) return <AdminLogin />;
  const [ev7, ev30, sponsors, reservations] = await Promise.all([readEvents(7), readEvents(30), readSponsors(), readReservations().catch(() => [])]);
  const since30 = Date.now() - 30 * 86_400_000;
  const paid = reservations.filter((r) => (r.status === "paid" || r.status === "reserved") && Date.parse(r.createdAt) >= since30);
  const daily = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(Date.now() - (13 - i) * 86_400_000).toISOString().slice(0, 10);
    const es = ev30.filter((e) => new Date(e.t).toISOString().slice(0, 10) === d);
    return { d, clicks: es.filter((e) => e.ev === "click").length, wa: es.filter((e) => e.ev === "wa").length };
  });
  return (
    <AdminMoney
      rows7={summarize(ev7)}
      rows30={summarize(ev30)}
      daily={daily}
      sponsors={sponsors}
      reservations={{ count: paid.length, feesAed: paid.filter((r) => r.status === "paid").reduce((n, r) => n + (r.feeAed || 0), 0) }}
    />
  );
}
