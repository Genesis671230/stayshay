import type { Metadata } from "next";
import { AdminLogin } from "@/components/admin";
import { AdminAgencies } from "@/components/admin-agencies";
import { adminAllowed } from "@/lib/admin-guard";
import { agencyUrl, isTheirs, readAgencies } from "@/lib/agencies";
import { getListingsForAdmin } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin · Agencies", robots: { index: false, follow: false } };

export default async function Page() {
  if (!(await adminAllowed())) return <AdminLogin />;
  const [agencies, listings] = await Promise.all([readAgencies(), getListingsForAdmin()]);
  return <AdminAgencies rows={agencies.map((a) => { const own = listings.filter((l) => isTheirs(l, a)); return { ...a, link: agencyUrl(a.id), homes_live: own.filter((l) => (l.status ?? "live") === "live").length, homes_wait: own.filter((l) => l.status === "pending_review").length }; })} />;
}
