import type { Metadata } from "next";
import Link from "next/link";
import { areaRidePlaces, ridePath } from "@/lib/area-rides";
import { Header } from "@/components/header";
import { Footer } from "@/components/sections";
import { MarketplaceProvider } from "@/components/marketplace";
import { JsonLd } from "@/components/json-ld";
import { Faq } from "@/components/seo-blocks";
import { RideBooking } from "@/components/ride-booking";
import { RideHero, RideSteps, RouteDirectory } from "@/components/rides-ui";
import { CompareTable, FinalCta, Guarantee, MoveBundle, OfferStack, RentalGroups, TrustStrip, VehicleShowcase } from "@/components/ride-funnel";
import { StickyRideBar } from "@/components/ride-funnel-client";
import { RP } from "@/lib/ride-photos";
import { RIDE_FAQ, ROUTES } from "@/lib/rides";
import { SITE, breadcrumbLd, faqLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Dubai airport transfer from AED 120, fixed price | DXB, AUH, Dubai to Abu Dhabi",
  description: "Book a private airport pick-up or city-to-city car in Dubai, Abu Dhabi and Sharjah. Fixed price, flight tracking, 60 min free waiting. DXB, AUH, DWC and SHJ.",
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
      <Header />
      <main className="bg-[#f7faf8]">
        <RideHero eyebrow="Airport & city rides" h1="Land in the UAE. Your driver is already waiting." answer={`Dubai, Abu Dhabi, Sharjah and Al Maktoum airports to your room, hotel or office, plus city-to-city rides across the Emirates. ${ROUTES.length} fixed-price routes from AED 120, flight tracking and a driver waiting with your name.`} photo={RP.arrivals}>
          <RideBooking mode="transfer" />
        </RideHero>
        <TrustStrip />
        <VehicleShowcase />
        <section className="mx-auto max-w-[1180px] px-4 pb-14 md:px-8">
          <RouteDirectory />
        </section>
        <section className="mx-auto max-w-[1180px] px-4 pb-14 md:px-8">
          <h2 className="font-display text-[24px] md:text-[30px]">Airport pick-up, car lift and driver by area</h2>
          <p className="mt-2 text-[15px] text-muted">Every airport&apos;s fare to your area on one page, plus monthly transport to work and a car with driver.</p>
          <ul className="mt-5 grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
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
        <FinalCta title="Book the ride before you board." sub="One fixed price, tolls and parking included, a driver at arrivals and a real person on WhatsApp." wa="Hi Patricia, I need an airport pick-up. Flight and date: " />
        <StickyRideBar label="Airport & city transfers" price="from AED 120" wa="Hi Patricia, I need an airport pick-up. Flight and date: " />
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
