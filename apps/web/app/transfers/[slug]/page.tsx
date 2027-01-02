import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CarLine } from "@/components/car-line";
import { Header } from "@/components/header";
import { Footer } from "@/components/sections";
import { MarketplaceProvider } from "@/components/marketplace";
import { JsonLd } from "@/components/json-ld";
import { Faq } from "@/components/seo-blocks";
import { RideBooking } from "@/components/ride-booking";
import { RIDE_HERO, RentalLinks, RideHero, RideSteps, RouteCard } from "@/components/rides-ui";
import { CompareTable, FinalCta, GuideSections, Guarantee, MoveBundle, OfferStack, TrustStrip } from "@/components/ride-funnel";
import { StickyRideBar } from "@/components/ride-funnel-client";
import { routeGuide } from "@/lib/ride-content";
import { hasTrain, routeTrips } from "@/lib/route-extra";
import { getaway } from "@/lib/getaways";
import { RP } from "@/lib/ride-photos";
import { Icon } from "@/components/ui";
import { RIDE_FAQ, ROUTES, ROUTE_BY_SLUG, VEHICLES, routeFare, fromOffer, isAirport, relatedRoutes, spotFor, routeAnswer, routeH1, routeTitle } from "@/lib/rides";
import { SITE, breadcrumbLd, faqLd, clip } from "@/lib/seo";

/** Hero photo by route type: terminal, Abu Dhabi, departures, old town, Sharjah, or the city at night. */
function routePhoto(r: (typeof ROUTES)[number]): string {
  const ad = r.to.emirate === "Abu Dhabi" || r.from.emirate === "Abu Dhabi";
  if (r.from.key === "auh") return RP.auhArrivals;
  if (ad) return RP.abudhabi;
  if (r.from.key.startsWith("dxb-t")) return RP.terminal;
  if (r.to.kind === "airport") return RP.departures;
  const area = r.to.kind === "area" ? r.to : r.from;
  if (["deira", "bur-dubai", "al-rigga", "naif", "al-mankhool", "meena-bazaar", "al-karama"].includes(area.area ?? area.key)) return RP.creek;
  if (area.emirate === "Sharjah" || area.emirate === "Ajman") return RP.sharjahCommute;
  if (r.from.kind === "airport") return r.km > 40 ? RP.nightArrival : RP.arrivals;
  return RP.highway;
}

export function generateStaticParams() {
  return ROUTES.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const r = ROUTE_BY_SLUG.get((await params).slug);
  if (!r) return {};
  const title = `${routeTitle(r)} transfer from AED ${routeFare(r)}`;
  return {
    title,
    description: clip(routeAnswer(r)),
    alternates: { canonical: `/transfers/${r.slug}` },
    keywords: [`${r.from.short} to ${r.to.short} taxi`, `${r.from.short} to ${r.to.short} transfer`, `${r.from.short} to ${r.to.short} car`, `${r.from.short} to ${r.to.short} price`],
    openGraph: { title, description: routeAnswer(r), images: [RIDE_HERO] },
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const r = ROUTE_BY_SLUG.get((await params).slug);
  if (!r) notFound();
  const faq: [string, string][] = [
    [`How much is a taxi from ${r.from.short} to ${r.to.short}?`, `A private car from ${r.from.name} to ${r.to.name} starts from AED ${routeFare(r)}, Salik included, or AED ${routeFare(r, "van")} for a group of up to 7. We confirm the final price on WhatsApp before you travel.`],
    [`How long does it take from ${r.from.short} to ${r.to.short}?`, `About ${r.minutes} minutes for ${r.km} km, longer at rush hour (7–9am and 5–8pm).`],
    ...routeGuide(r).filter((b) => /cost|meet|leave|stop/i.test(b.h)).slice(1).map((b): [string, string] => [b.h, b.p.join(" ")]),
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
            offers: VEHICLES.map((v) => fromOffer(v.name, routeFare(r, v.key))),
          },
        ]}
      />
      <Header tone="photo" />
      <main className="bg-[#f7faf8]">
        <RideHero eyebrow={isAirport(r) ? "Airport transfer" : "City to city"} h1={routeH1(r)} answer={routeAnswer(r)} photo={routePhoto(r)}>
          <RideBooking mode="transfer" from={spotFor(r.from)} to={spotFor(r.to)} />
        </RideHero>
        <CarLine />
        <TrustStrip />
        <CompareTable airport={isAirport(r)} />
        <OfferStack price={routeFare(r)} airport={r.from.kind === "airport"} />
        <section className="mx-auto max-w-[1180px] px-4 pt-14 md:px-8">
          <h2 className="font-display text-[26px] md:text-[36px]">Booked in 30 seconds</h2>
          <div className="mt-6">
            <RideSteps />
          </div>
        </section>
        <Guarantee />
        <GuideSections title={`${routeTitle(r)}: the complete guide`} blocks={routeGuide(r)} />
        {(routeTrips(r).length > 0 || hasTrain(r)) && (
          <section className="mx-auto max-w-[860px] px-4 pb-8 md:px-8">
            <div className="flex flex-wrap gap-2">
              {[...routeTrips(r).map((t) => [`/trips/${t}`, `${getaway(t)?.name} with a driver`]), ...(hasTrain(r) ? [["/blog/etihad-rail-dubai-abu-dhabi-fujairah", "Train times and fares"]] : [])].map(([href, label]) => (
                <Link key={href} href={href} className="inline-flex h-11 items-center rounded-full bg-white px-4 text-[14px] font-semibold text-ink ring-1 ring-line hover:text-brand">
                  {label}
                </Link>
              ))}
            </div>
          </section>
        )}
        <MoveBundle areaSlug={area} areaName={area ? r.to.short : undefined} />
        {(() => {
          const ap = r.to.kind === "area" ? r.to : r.from.kind === "area" ? r.from : undefined;
          return ap?.area ? (
            <section className="mx-auto max-w-[1180px] px-4 pb-8 md:px-8">
              <div className="flex flex-wrap gap-2">
                {([["airport-pickup", "Every airport to"], ["car-lift", "Monthly car lift from"], ["car-service", "Car with driver in"]] as const).map(([f, l]) => (
                  <Link key={f} href={`/${f}/${ap.area}`} className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white px-4 text-[14px] font-semibold text-ink ring-1 ring-line hover:text-brand">
                    <Icon name="car" size={14} /> {l} {ap.short}
                  </Link>
                ))}
              </div>
            </section>
          ) : null;
        })()}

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
        <FinalCta title={`${routeTitle(r)}, sorted.`} sub={`From AED ${routeFare(r)}, a driver who ${r.from.kind === "airport" ? "is waiting when you land" : "is on time"}, and a real person on WhatsApp.`} wa={`Hi Stayshay, I need a car ${routeTitle(r)}. Date: `} photo={r.to.kind === "airport" ? RP.departures : RP.nightArrival} />
        <StickyRideBar label={routeTitle(r)} price={`from AED ${routeFare(r)}`} wa={`Hi Stayshay, I need a car ${routeTitle(r)}. Date: `} />
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
