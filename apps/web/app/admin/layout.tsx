import { Suspense } from "react";
import { AdminShell } from "@/components/admin-shell";
import { adminAllowed } from "@/lib/admin-guard";
import { getListingsForAdmin, readLeads, readTenancies } from "@/lib/store";
import { readRoommates } from "@/lib/roommates";

/** Branded shell (sidebar on desktop, drawer + bottom tabs on mobile) around every admin page once signed in. */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!(await adminAllowed())) return children;
  const [leads, listings, tenancies, roommates] = await Promise.all([readLeads(), getListingsForAdmin(), readTenancies(), readRoommates()]);
  const soon = Date.now() + 30 * 86400000;
  const counts = {
    inbox: leads.filter((l) => l.status === "new").length,
    listings: listings.filter((l) => l.status === "pending_review").length,
    tenancies: tenancies.filter((t) => t.status === "active" && Date.parse(`${t.endDate}T00:00:00`) <= soon).length,
    roommates: roommates.filter((p) => p.status === "pending").length,
  };
  return (
    <Suspense>
      <AdminShell initialCounts={counts}>{children}</AdminShell>
    </Suspense>
  );
}
