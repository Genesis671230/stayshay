import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header } from "@/components/header";
import { Footer } from "@/components/sections";
import { MarketplaceProvider } from "@/components/marketplace";
import { JsonLd } from "@/components/json-ld";
import { Faq } from "@/components/seo-blocks";
import { RideBooking } from "@/components/ride-booking";
import { RIDE_HERO, RentalLinks, RideHero, RideSteps, RouteCard } from "@/components/rides-ui";
import { Icon } from "@/components/ui";
import { RIDE_FAQ, ROUTES, ROUTE_BY_SLUG, VEHICLES, routeFare, isAirport, relatedRoutes, routeAnswer, routeH1, routeTitle } from "@/lib/rides";
import { SITE, breadcrumbLd, faqLd } from "@/lib/seo";

export function generateStaticParams() {
  return ROUTES.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const r = ROUTE_BY_SLUG.get((await params).slug);
  if (!r) return {};
  const title = `${routeTitle(r)} taxi & private transfer from AED ${routeFare(r)}`;
  return {
    title,
    description: routeAnswer(r).slice(0, 158),
    alternates: { canonical: `/transfers/${r.slug}` },
    keywords: [`${r.from.short} to ${r.to.short} taxi`, `${r.from.short} to ${r.to.short} transfer`, `${r.from.short} to ${r.to.short} car`, `${r.from.short} to ${r.to.short} price`],
    openGraph: { title, description: routeAnswer(r), images: [RIDE_HERO] },
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const r = ROUTE_BY_SLUG.get((await params).slug);
  if (!r) notFound();
  const faq: [string, string][] = [
    [`How much is a taxi from ${r.from.short} to ${r.to.short}?`, `A private sedan from ${r.from.name} to ${r.to.name} is about AED ${routeFare(r)}, an SUV about AED ${routeFare(r, "suv")} and a 7-seat van about AED ${routeFare(r, "van")}. You get one fixed price on WhatsApp before you travel.`],
    [`How long does it take from ${r.from.short} to ${r.to.short}?`, `About ${r.minutes} minutes for ${r.km} km, longer at rush hour (7–9am and 5–8pm).`],
    ...RIDE_FAQ,
  ];
  const area = r.to.area;
  return (
    <MarketplaceProvider>
      <JsonLd
        data={[
          faqLd(faq),
          breadcrumbLd([["Home", "/"], ["Airport transfers", "/transfers"], [routeTitle(r), `/transfers/${r.slug}`]]),
          {
            "@context": "https://schema.org",
            "@type": "TaxiService",
            name: `${routeTitle(r)} private transfer`,
            url: `${SITE}/transfers/${r.slug}`,
            areaServed: [r.from.emirate, r.to.emirate],
            provider: { "@type": "Organization", name: "Stayshay", url: SITE },
            offers: VEHICLES.map((v) => ({ "@type": "Offer", name: v.name, price: routeFare(r, v.key), priceCurrency: "AED" })),
          },
        ]}
      />
      <Header />
      <main className="bg-[#f7faf8]">
        <RideHero eyebrow={isAirport(r) ? "Airport transfer" : "City to city"} h1={routeH1(r)} answer={routeAnswer(r)} photo={RIDE_HERO}>
          <RideBooking mode="transfer" from={r.from.name} to={r.to.name} km={r.km} fareKey={`${r.from.key}>${r.to.key}`} airport={r.from.kind === "airport"} />
        </RideHero>

        <section className="mx-auto max-w-[1180px] px-4 py-12 md:px-8">
          <h2 className="font-display text-[24px] md:text-[30px]">{routeTitle(r)} prices</h2>
          <div className="mt-4 overflow-hidden rounded-[20px] bg-white ring-1 ring-line">
            {VEHICLES.map((v) => (
              <div key={v.key} className="flex items-center justify-between gap-4 border-b border-line px-5 py-4 last:border-0">
                <span>
                  <span className="block text-[15px] font-bold">{v.name}</span>
                  <span className="block text-[13px] text-muted">{v.seats} · {v.bags} · {v.examples}</span>
                </span>
                <span className="font-figure text-[18px] font-bold text-brand">~AED {routeFare(r, v.key)}</span>
              </div>
            ))}
          </div>
          <p className="mt-2 text-[12.5px] text-muted">Estimated one-way fares including Salik tolls. The exact fixed price is confirmed before you book.</p>
        </section>

        <section className="mx-auto max-w-[1180px] px-4 pb-12 md:px-8">
          <RideSteps />
        </section>

        {area && (
          <section className="mx-auto max-w-[1180px] px-4 pb-12 md:px-8">
            <Link href={`/areas/${area}`} className="group flex items-center gap-4 rounded-[22px] bg-brand-deep p-5 text-white md:p-6">
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-white/10">
                <Icon name="bed" size={22} />
              </span>
              <span className="flex-1">
                <span className="block text-[17px] font-bold">Moving to {r.to.short}? See rooms there</span>
                <span className="block text-[13.5px] text-white/75">Bed spaces, partitions, rooms and studios, monthly, 0% commission.</span>
              </span>
              <Icon name="arrow-right" size={18} className="transition group-hover:translate-x-1" />
            </Link>
          </section>
        )}

        <section className="mx-auto max-w-[1180px] px-4 pb-12 md:px-8">
          <h2 className="font-display text-[24px] md:text-[30px]">Other routes</h2>
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {relatedRoutes(r).map((x) => (
              <RouteCard key={x.slug} r={x} />
            ))}
          </div>
          <Link href="/transfers" className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-semibold text-brand">
            All {ROUTES.length} routes <Icon name="arrow-right" size={14} />
          </Link>
          <h2 className="font-display mt-10 text-[24px] md:text-[30px]">Need a car for longer?</h2>
          <div className="mt-4">
            <RentalLinks />
          </div>
        </section>

        <section className="mx-auto max-w-[860px] px-4 pb-16 md:px-8">
          <Faq faq={faq} />
        </section>
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
