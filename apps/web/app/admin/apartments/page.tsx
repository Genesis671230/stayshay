import type { Metadata } from "next";
import { AdminLogin } from "@/components/admin";
import { ManagerApp } from "@/components/manager";
import { adminAllowed } from "@/lib/admin-guard";
import { ownerData } from "@/lib/manager";
import { HQ_OWNER } from "@/lib/manager-owner";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin · Apartments", robots: { index: false, follow: false } };

/** Stayshay's own apartments: every room, partition and bed space, tenants, rent collection, landlord rent and bills. */
export default async function Page() {
  if (!(await adminAllowed())) return <AdminLogin />;
  return <ManagerApp initial={await ownerData(HQ_OWNER)} ownerName="Stayshay" hq />;
}
