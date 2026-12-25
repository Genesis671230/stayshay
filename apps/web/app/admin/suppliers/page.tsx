import type { Metadata } from "next";
import { AdminLogin } from "@/components/admin";
import { AdminSuppliers } from "@/components/admin-suppliers";
import { adminAllowed } from "@/lib/admin-guard";
import { readSuppliers } from "@/lib/suppliers";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin · Cars, drivers & care", robots: { index: false, follow: false } };

export default async function Page() {
  if (!(await adminAllowed())) return <AdminLogin />;
  return <AdminSuppliers initial={await readSuppliers()} />;
}
