import type { Metadata } from "next";
import { AdminLogin } from "@/components/admin";
import { AdminSales } from "@/components/admin-sales";
import { adminAllowed } from "@/lib/admin-guard";
import { readSaleAdmin, readSaleItems, readSaleStats } from "@/lib/sales";
import { readLeads } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin · Homes for sale", robots: { index: false, follow: false, nocache: true } };

/** Sale listings with their (private) agents, publishing, featuring and per-listing analytics. */
export default async function Page() {
  if (!(await adminAllowed())) return <AdminLogin />;
  const [file, admin, stats, leads] = await Promise.all([readSaleItems(), readSaleAdmin(), readSaleStats(), readLeads()]);
  const saleLeads = leads.filter((l) => l.kind === "sale").slice(0, 200).map((l) => ({ id: l.id, createdAt: l.createdAt, name: l.name, phone: l.phone, itemId: String(l.data.itemId ?? ""), status: l.status, src: l.src ?? null }));
  return <AdminSales importedAt={file.importedAt} items={file.items} admin={admin} stats={stats} leads={saleLeads} />;
}
