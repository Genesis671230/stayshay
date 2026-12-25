import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { h1, h2 } from "@/components/blocks";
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
  const when = [b.date && new Date(`${b.date}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }), b.time].filter(Boolean).join(", ");
  const facts = ([["Pick-up", b.from], [b.mode === "monthly" ? "Work or school" : "Drop-off", b.to], ["Service", b.what], ["When", b.mode === "monthly" ? "Every working day" : when], ["Flight", b.flight], ["Car", b.car], ["Note", b.note]] as [string, string | undefined][]).filter(([, v]) => v);
  return (
    <MarketplaceProvider>
      <Header tone="dark" />
      <main className="pb-16">
        <section className="bg-brand-deep text-white">
          <div className="mx-auto max-w-[760px] px-5 pb-[72px] pt-6 md:pt-12">
            <h1 className={h1}>{b.status === "cancelled" ? "This booking was cancelled" : b.status === "done" ? "Thanks for riding with us" : b.driverName ? "Your driver is confirmed" : b.priceAed ? "Your quote is ready" : "Your booking is in"}</h1>
            <p className="mt-2 text-[16px] text-[#cfdcd5]">Keep this page. It updates by itself.</p>
          </div>
        </section>
        <div className="mx-auto -mt-12 max-w-[760px] px-3 md:px-5">
          <div className="rounded-[16px] shadow-[0_8px_24px_rgb(11_42_31/0.10)]">
            <RideLiveCard head ride={rideLive(b)} k={key} />
          </div>
        </div>
        <section className="mx-auto max-w-[760px] px-5 pt-11">
          <h2 className={h2}>Your trip</h2>
          <dl className="mt-4 border-b border-line">
            {facts.map(([a, v]) => (
              <div key={a} className="flex justify-between gap-6 border-t border-line py-3 text-[16px]">
                <dt className="shrink-0 text-ink-2">{a}</dt>
                <dd className="min-w-0 text-right font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
          {b.flight && (
            <Link href={`/flights?flight=${encodeURIComponent(b.flight)}${b.date ? `&date=${b.date}` : ""}`} className="mt-5 flex h-[52px] items-center justify-center rounded-[12px] border border-line-strong text-[16px] font-bold">
              Follow flight {b.flight}
            </Link>
          )}
          <a href={ridesWhatsapp(`Hi Stayshay, about my ride booking ${b.id}: `)} target="_blank" rel="noopener noreferrer" className="mt-3 flex h-[52px] items-center justify-center rounded-[12px] bg-whatsapp text-[16px] font-bold text-white">
            Change something on WhatsApp
          </a>
        </section>
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
