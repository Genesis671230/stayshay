import type { Metadata } from "next";
import Link from "next/link";
import { areaRidePlaces, ridePath } from "@/lib/area-rides";
import { CarLine } from "@/components/car-line";
import { Header } from "@/components/header";
import { Footer } from "@/components/sections";
import { MarketplaceProvider } from "@/components/marketplace";
import { JsonLd } from "@/components/json-ld";
import { Faq } from "@/components/seo-blocks";
import { RideBooking } from "@/components/ride-booking";
import { RideHero, RideSteps, RouteDirectory } from "@/components/rides-ui";
import { CompareTable, FinalCta, Guarantee, MoveBundle, OfferStack, RentalGroups, TrustStrip } from "@/components/ride-funnel";
import { StickyRideBar } from "@/components/ride-funnel-client";
import { RP } from "@/lib/ride-photos";
import { RIDE_FAQ, ROUTES } from "@/lib/rides";
import { SITE, breadcrumbLd, faqLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Dubai airport transfer: DXB, AUH and Dubai to Abu Dhabi",
  description: "Book a private airport pick-up or city-to-city car in Dubai, Abu Dhabi and Sharjah. Salik included, flight tracked, 60 minutes of free waiting.",
  openGraph: { images: ["/visuals/gen/chauffeur-arrivals.webp"] },
  alternates: { canonical: "/transfers" },
  keywords: ["dubai airport transfer", "abu dhabi airport to dubai taxi", "dubai to abu dhabi car service", "dxb airport pick up", "private driver dubai"],
};

export default function Page() {
  return (
    <MarketplaceProvider>
      <JsonLd
        data={[
          faqLd(RIDE_FAQ),
          breadcrumbLd([["Home", "/"], ["Airport transfers", "/transfers"]]),
          { "@context": "https://schema.org", "@type": "TaxiService", name: "Stayshay airport transfers", url: `${SITE}/transfers`, areaServed: ["Dubai", "Abu Dhabi", "Sharjah", "Ajman", "Ras Al Khaimah", "Fujairah", "Al Ain"], provider: { "@type": "Organization", name: "Stayshay", url: SITE } },
        ]}
      />
      <Header tone="photo" />
      <main className="bg-[#f7faf8]">
        <RideHero eyebrow="Airport & city rides" h1="Land in the UAE. Your driver is already waiting." answer={`All seven UAE passenger airports, from Dubai and Abu Dhabi to Ras Al Khaimah and Fujairah, to your room, hotel or office, plus city-to-city rides across the Emirates. ${ROUTES.length} routes from AED 200, flight tracking and a driver waiting with your name.`} photo={RP.arrivals}>
          <RideBooking mode="transfer" />
        </RideHero>
        <CarLine />
        <TrustStrip />
        <div className="h-10" />
        <section className="mx-auto max-w-[1180px] px-4 pb-14 md:px-8">
          <RouteDirectory />
        </section>
        <section className="mx-auto max-w-[1180px] px-4 pb-14 md:px-8">
          <details className="group rounded-[18px] bg-white px-4 ring-1 ring-line md:px-6">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 py-3">
            <h2 className="text-[17px] font-bold text-ink">Prices by area: airport, car lift, driver</h2>
            <span aria-hidden className="text-[22px] leading-none text-brand transition group-open:rotate-45">+</span>
          </summary>
          <ul className="grid pb-3 gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
            {areaRidePlaces()
              .sort((a, b) => a.short.localeCompare(b.short))
              .map((p) => (
                <li key={p.key} className="flex items-center justify-between gap-2 border-t border-line/70 py-2.5 text-[14px]">
                  <Link href={ridePath("airport-pickup", p)} className="font-semibold text-ink hover:text-brand">
                    {p.short}
                  </Link>
                  <span className="flex shrink-0 gap-3 text-[12.5px] text-muted">
                    <Link href={ridePath("car-lift", p)} className="hover:text-brand">Car lift</Link>
                    <Link href={ridePath("car-service", p)} className="hover:text-brand">Driver</Link>
                  </span>
                </li>
              ))}
          </ul>
          </details>
        </section>
        <OfferStack airport />
        <CompareTable airport />
        <section className="mx-auto max-w-[1180px] px-4 md:px-8">
          <RideSteps />
        </section>
        <Guarantee />
        <MoveBundle />
        <section className="mx-auto max-w-[1180px] px-4 pb-12 md:px-8">
          <h2 className="font-display text-[24px] md:text-[30px]">Need a car for longer?</h2>
          <div className="mt-5">
            <RentalGroups />
          </div>
        </section>
        <section className="mx-auto max-w-[860px] px-4 pb-16 md:px-8">
          <Faq faq={RIDE_FAQ} />
        </section>
        <FinalCta title="Book the ride before you board." sub="Tolls and parking included, a driver at arrivals and a real person on WhatsApp." wa="Hi Stayshay, I need an airport pick-up. Flight and date: " />
        <StickyRideBar label="Airport & city transfers" price="Book in under a minute" wa="Hi Stayshay, I need an airport pick-up. Flight and date: " />
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
