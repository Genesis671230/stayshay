import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/header";
import { MarketplaceProvider } from "@/components/marketplace";
import { getCheckoutSession } from "@/lib/stripe";
import { confirmPaid } from "@/lib/reservations";
import { bookingPath } from "@/lib/booking-link";
import { FEE_TERMS } from "@/lib/reserve-fee";
import { BRAND } from "@stayshay/core";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Reservation confirmed", robots: { index: false, follow: false } };

/** Stripe sends renters here after paying. The payment is checked with Stripe on the server before we confirm. */
export default async function Done({ searchParams }: { searchParams: Promise<{ session_id?: string }> }) {
  const { session_id: id = "" } = await searchParams;
  let r = null;
  if (/^cs_(live|test)_[A-Za-z0-9]+$/.test(id)) {
    try {
      r = await confirmPaid(await getCheckoutSession(id));
    } catch (e) {
      console.error("[reserve] confirm", e);
    }
  }
  return (
    <MarketplaceProvider>
      <Header />
      <main className="mx-auto max-w-[560px] px-4 pb-20 pt-10">
        {r && r.status === "paid" ? (
          <div className="card p-7 text-center">
            <p className="mx-auto grid size-14 place-items-center rounded-full bg-[#dff6ea] text-[28px]">✓</p>
            <h1 className="mt-4 text-[26px] font-bold tracking-[-0.02em]">It’s reserved for you</h1>
            <p className="mt-2 text-[15px] text-muted">
              {r.listingTitle} · move-in {r.moveIn}. We’ve received AED {r.feeAed}. Reference <b className="text-ink">{r.id}</b>.
            </p>
            <p className="mt-4 rounded-[14px] bg-surface p-4 text-left text-[13.5px] text-ink-2">
              <b>What happens next:</b> the team confirms with the owner and WhatsApps you on +{r.phone} with the viewing and move-in details, usually within a few hours. {FEE_TERMS}
            </p>
            <Link href={bookingPath(r.id)} className="mt-6 inline-flex h-12 items-center rounded-[12px] bg-brand px-6 text-[15px] font-semibold text-white">
              Open your booking
            </Link>
          </div>
        ) : (
          <div className="card p-7 text-center">
            <h1 className="text-[24px] font-bold">We couldn’t confirm the payment yet</h1>
            <p className="mt-2 text-[15px] text-muted">If you were charged, don’t worry: it will show in your account shortly. Questions? WhatsApp {BRAND.whatsappDisplay}.</p>
            <Link href="/account" className="mt-6 inline-flex h-12 items-center rounded-[12px] bg-brand px-6 text-[15px] font-semibold text-white">
              My account
            </Link>
          </div>
        )}
      </main>
    </MarketplaceProvider>
  );
}
