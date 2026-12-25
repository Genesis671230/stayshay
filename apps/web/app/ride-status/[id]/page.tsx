import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header } from "@/components/header";
import { MarketplaceProvider } from "@/components/marketplace";
import { RideLiveCard } from "@/components/ride-live";
import { Footer } from "@/components/sections";
import { ridesWhatsapp } from "@/lib/contact";
import { rideForKey } from "@/lib/ride-bookings";
import { rideLive } from "@/lib/ride-format";

export const dynamic = "force-dynamic";
// The link holds the customer's key: keep it out of search and out of the Referer header.
export const metadata: Metadata = { title: "Your ride", robots: { index: false, follow: false }, referrer: "no-referrer" };

export default async function RideStatus({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ k?: string | string[] }> }) {
  const [{ id }, { k }] = await Promise.all([params, searchParams]);
  const key = typeof k === "string" ? k : "";
  const b = await rideForKey(id, key);
  if (!b) notFound();
  return (
    <MarketplaceProvider>
      <Header />
      <main className="mx-auto max-w-[520px] px-4 pb-16 pt-8 md:pt-12">
        <h1 className="font-display text-[28px] leading-tight text-ink">Your ride</h1>
        <p className="mt-2 text-[16px] text-ink-2">{[b.from, b.to].filter(Boolean).join(" to ") || b.what}</p>
        <RideLiveCard ride={rideLive(b)} k={key} />
        <p className="mt-4 text-[14px] text-ink-2">Reference {b.id}</p>
        <a href={ridesWhatsapp(`Hi Stayshay, about my ride booking ${b.id}: `)} target="_blank" rel="noopener noreferrer" className="mt-5 flex min-h-[52px] items-center justify-center rounded-full bg-whatsapp px-5 text-[16px] font-bold text-white">
          Message us on WhatsApp
        </a>
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
