import type { Metadata } from "next";
import { AdminLogin } from "@/components/admin";
import { PartnerProjects } from "@/components/partner-projects";
import { adminAllowed } from "@/lib/admin-guard";
import { readPartnerData } from "@/lib/partner-projects";
import { getAllListings } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Partner projects (private)", robots: { index: false, follow: false, nocache: true } };

const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length ? s[Math.floor(s.length / 2)] : 0;
};

/** Private stakeholder demo of haus & haus projects and listings, plus the arbitrage maths. Admins only. */
export default async function PartnerProjectsPage() {
  if (!(await adminAllowed())) return <AdminLogin />;
  const [data, live] = await Promise.all([readPartnerData(), getAllListings()]);
  const roomRent = median(live.filter((l) => l.type === "room").map((l) => l.priceAed)) || 2500;
  const partitionRent = median(live.filter((l) => l.type === "partition").map((l) => l.priceAed)) || 1200;
  return <PartnerProjects data={data} roomRent={roomRent} partitionRent={partitionRent} />;
}
