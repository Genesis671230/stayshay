import type { Metadata } from "next";
import { AdminLogin } from "@/components/admin";
import { AdminCity } from "@/components/admin-city";
import { adminAllowed } from "@/lib/admin-guard";
import { siteCity } from "@/lib/city";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin · City & region", robots: { index: false, follow: false } };

export default async function Page() {
  if (!(await adminAllowed())) return <AdminLogin />;
  return <AdminCity initial={await siteCity()} />;
}
