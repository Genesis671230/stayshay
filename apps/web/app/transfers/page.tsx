import type { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/sections";
import { MarketplaceProvider } from "@/components/marketplace";
import { JsonLd } from "@/components/json-ld";
import { Faq } from "@/components/seo-blocks";
import { RideBooking } from "@/components/ride-booking";
import { RIDE_HERO, RentalLinks, RideHero, RideSteps, RouteDirectory } from "@/components/rides-ui";
import { RIDE_FAQ, ROUTES } from "@/lib/rides";
import { SITE, breadcrumbLd, faqLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Airport transfers & private car service in the UAE | DXB, AUH, Dubai to Abu Dhabi",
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
        <RideHero eyebrow="Airport & city rides" h1="Airport pick-up and private car, anywhere in the UAE" answer={`Dubai, Abu Dhabi, Sharjah and Al Maktoum airports to your room, hotel or office, plus city-to-city rides across the Emirates. ${ROUTES.length} fixed-price routes, flight tracking and a driver waiting with your name.`} photo={RIDE_HERO}>
          <RideBooking mode="transfer" />
        </RideHero>
        <section className="mx-auto max-w-[1180px] px-4 py-12 md:px-8">
          <RideSteps />
        </section>
        <section className="mx-auto max-w-[1180px] px-4 pb-12 md:px-8">
          <RouteDirectory />
        </section>
        <section className="mx-auto max-w-[1180px] px-4 pb-12 md:px-8">
          <h2 className="font-display text-[24px] md:text-[30px]">Rent a car instead</h2>
          <div className="mt-4">
            <RentalLinks />
          </div>
        </section>
        <section className="mx-auto max-w-[860px] px-4 pb-16 md:px-8">
          <Faq faq={RIDE_FAQ} />
        </section>
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
