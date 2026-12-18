import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/header";
import { MarketplaceProvider } from "@/components/marketplace";
import { confirmRideFromSessionId, rideSummary } from "@/lib/ride-bookings";
import { ridesWhatsapp as stayshayWhatsapp } from "@/lib/contact";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Ride paid", robots: { index: false, follow: false } };

/** Stripe sends riders here after paying. The payment is checked with Stripe on the server before we confirm. */
export default async function RidePaid({ searchParams }: { searchParams: Promise<{ session_id?: string }> }) {
  const { session_id: id = "" } = await searchParams;
  const b = await confirmRideFromSessionId(id).catch((e) => (console.error("[ride] confirm", e), null));
  const ok = !!b?.paidAt;
  return (
    <MarketplaceProvider>
      <Header />
      <main className="mx-auto max-w-[560px] px-4 pb-20 pt-10">
        <div className="card p-7 text-center">
          <p className="mx-auto grid size-14 place-items-center rounded-full bg-[#dff6ea] text-[28px]">{ok ? "✓" : "…"}</p>
          <h1 className="mt-4 text-[26px] font-bold tracking-[-0.02em]">{ok ? "Your ride is paid and locked in" : "We’re checking your payment"}</h1>
          {b && (
            <p className="mt-2 text-[15px] text-muted">
              {rideSummary(b)} · {ok ? `AED ${b.paidAed} received` : "status pending"} · ref <b className="text-ink">{b.id}</b>
            </p>
          )}
          <p className="mt-4 rounded-[14px] bg-surface p-4 text-left text-[13.5px] text-ink-2">
            <b>What happens next:</b> we WhatsApp you the driver’s name, number and car before pick-up. Free cancellation up to 6 hours before; full refund if we can’t confirm your car.
          </p>
          <a href={stayshayWhatsapp(`Hi Patricia, I paid for ride ${b?.id ?? ""}. Please send the driver details.`)} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex h-12 items-center rounded-full bg-[#25D366] px-6 text-[15px] font-semibold text-white">
            Message us on WhatsApp
          </a>
          <p className="mt-4 text-[13px]">
            <Link href="/" className="text-brand underline">Need a room near your work too?</Link>
          </p>
        </div>
      </main>
    </MarketplaceProvider>
  );
}
