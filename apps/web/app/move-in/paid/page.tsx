import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/header";
import { MarketplaceProvider } from "@/components/marketplace";
import { confirmPresaleFromSessionId, presaleSummary, PRESALE_PACKAGES } from "@/lib/presales";
import { stayshayWhatsapp } from "@/lib/contact";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Search started", robots: { index: false, follow: false } };

/** Stripe sends buyers here after paying. The payment is checked with Stripe on the server before we confirm. */
export default async function PresalePaid({ searchParams }: { searchParams: Promise<{ session_id?: string }> }) {
  const { session_id: id = "" } = await searchParams;
  const p = await confirmPresaleFromSessionId(id).catch((e) => (console.error("[presale] confirm", e), null));
  const ok = !!p?.paidAt;
  const pkg = PRESALE_PACKAGES.find((x) => x.id === p?.packageId);
  return (
    <MarketplaceProvider>
      <Header />
      <main className="mx-auto max-w-[560px] px-4 pb-20 pt-10">
        <div className="card p-7 text-center">
          <p className="mx-auto grid size-14 place-items-center rounded-full bg-[#dff6ea] text-[28px]">{ok ? "✓" : "…"}</p>
          <h1 className="mt-4 text-[26px] font-bold tracking-[-0.02em]">{ok ? "Paid. Your search has started." : "We’re checking your payment"}</h1>
          {p && (
            <p className="mt-2 text-[15px] text-muted">
              {pkg?.name} · {presaleSummary(p)} · {ok ? `AED ${p.paidAed} received` : "status pending"} · ref <b className="text-ink">{p.id}</b>
            </p>
          )}
          <p className="mt-4 rounded-[14px] bg-surface p-4 text-left text-[13.5px] text-ink-2">
            <b>What happens next:</b> a real person WhatsApps you within the hour to confirm the details, and your shortlist arrives within 24 hours. {pkg?.guarantee}
          </p>
          <a href={stayshayWhatsapp(`Hi Stayshay, I paid for ${pkg?.name ?? "Move-in Match"} (ref ${p?.id ?? ""}). Here are my details: `)} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex h-12 items-center rounded-full bg-[#25D366] px-6 text-[15px] font-semibold text-white">
            Message us on WhatsApp
          </a>
          <p className="mt-4 text-[13px]">
            <Link href="/transfers" className="text-brand underline">Need an airport pick-up too?</Link>
          </p>
        </div>
      </main>
    </MarketplaceProvider>
  );
}
