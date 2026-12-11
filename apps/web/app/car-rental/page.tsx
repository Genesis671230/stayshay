import type { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/sections";
import { MarketplaceProvider } from "@/components/marketplace";
import { JsonLd } from "@/components/json-ld";
import { Faq } from "@/components/seo-blocks";
import { RideBooking } from "@/components/ride-booking";
import { RENT_HERO, RentalLinks, RideHero, RouteDirectory } from "@/components/rides-ui";
import { RENTAL_FAQ } from "@/lib/rides";
import { breadcrumbLd, faqLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Car rental in Dubai, Abu Dhabi & Sharjah: daily, weekly, monthly quotes",
  description: "Rent a car in the UAE by the day, week or month, or with a driver. Insurance included, delivered to your door. Get quotes from licensed companies on WhatsApp.",
  alternates: { canonical: "/car-rental" },
  keywords: ["car rental dubai", "monthly car rental dubai", "car rental abu dhabi", "car with driver dubai"],
};

export default function Page() {
  return (
    <MarketplaceProvider>
      <JsonLd data={[faqLd(RENTAL_FAQ), breadcrumbLd([["Home", "/"], ["Car rental", "/car-rental"]])]} />
      <Header />
      <main className="bg-[#f7faf8]">
        <RideHero eyebrow="Car rental" h1="Rent a car in the UAE, by the day, week or month" answer="Tell us the car and dates once. We send quotes from licensed rental companies within minutes, with insurance, deposit and delivery spelled out. Prefer not to drive? Add a driver." photo={RENT_HERO}>
          <RideBooking mode="rental" what="Car rental" city="UAE" />
        </RideHero>
        <section className="mx-auto max-w-[1180px] px-4 py-12 md:px-8">
          <h2 className="font-display text-[24px] md:text-[30px]">Popular rentals</h2>
          <div className="mt-4">
            <RentalLinks />
          </div>
        </section>
        <section className="mx-auto max-w-[1180px] px-4 pb-12 md:px-8">
          <RouteDirectory only={(r) => r.from.kind === "airport" && r.from.key === "dxb"} />
        </section>
        <section className="mx-auto max-w-[860px] px-4 pb-16 md:px-8">
          <Faq faq={RENTAL_FAQ} />
        </section>
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
