import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminLogin } from "@/components/admin";
import { LeadDetail } from "@/components/admin-console";
import { MarketplaceProvider } from "@/components/marketplace";
import { adminAllowed } from "@/lib/admin-guard";
import { getListingsForAdmin, readLeads } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin · Request", robots: { index: false, follow: false, nocache: true } };

/** One request on its own page: everything they sent, the listing and lister, reply and status. */
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  if (!(await adminAllowed())) return <AdminLogin />;
  const { id } = await params;
  const lead = (await readLeads()).find((l) => l.id === id);
  if (!lead) notFound();
  const ref = lead.listingId ?? JSON.stringify(lead.data ?? {}).match(/\bSS\d{3,6}\b/i)?.[0];
  const listing = ref ? ((await getListingsForAdmin()).find((x) => x.id.toUpperCase() === ref.toUpperCase()) ?? null) : null;
  return (
    <MarketplaceProvider>
      <main className="px-4 py-6 md:px-8">
        <LeadDetail lead={lead} listing={listing} />
      </main>
    </MarketplaceProvider>
  );
}
