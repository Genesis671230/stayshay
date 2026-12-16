import type { Metadata } from "next";
import { AdminLogin } from "@/components/admin";
import { AdminFleet } from "@/components/admin-fleet";
import { adminAllowed } from "@/lib/admin-guard";
import { readFleet } from "@/lib/fleet";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin · Fleet", robots: { index: false, follow: false } };

export default async function Page() {
  if (!(await adminAllowed())) return <AdminLogin />;
  return <AdminFleet initial={await readFleet()} />;
}
