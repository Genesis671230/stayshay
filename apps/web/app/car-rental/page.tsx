import { CityText } from "@/components/city";
import { cityMetadata } from "@/lib/city";
import { CarLine } from "@/components/car-line";
import { Header } from "@/components/header";
import { Footer } from "@/components/sections";
import { MarketplaceProvider } from "@/components/marketplace";
import { JsonLd } from "@/components/json-ld";
import { Faq } from "@/components/seo-blocks";
import { RideBooking } from "@/components/ride-booking";
import { RideHero } from "@/components/rides-ui";
import { FinalCta, GuideSections, Guarantee, MoveBundle, RentalGroups, RentalPriceTable, TrustStrip } from "@/components/ride-funnel";
import { CommuteCalculator, StickyRideBar } from "@/components/ride-funnel-client";
import { RENTALS, RENTAL_FAQ } from "@/lib/rides";
import { RENTAL_EXTRA, RENTAL_REQUIREMENTS } from "@/lib/ride-content";
import { RP } from "@/lib/ride-photos";
import { SITE, breadcrumbLd, faqLd } from "@/lib/seo";

export const generateMetadata = cityMetadata({
  title: "Car rental Dubai from AED 200/day · monthly from AED 1,100 · car lift & chauffeur",
  description: "Rent a car in Dubai, Abu Dhabi or Sharjah by the day, week or month, book a monthly car lift to work, or a chauffeur and luxury car. Deposit and km in writing, delivered. Quotes on WhatsApp.",
  alternates: { canonical: "/car-rental" },
  keywords: ["car rental dubai", "monthly car rental dubai", "car rental dubai no deposit", "car lift dubai", "car with driver dubai", "luxury car rental dubai", "car rental abu dhabi", "car rental sharjah"],
});

const FAQ: [string, string][] = [
  ["What is the cheapest way to have a car in Dubai?", "For a month or more, monthly rental is usually cheapest: economy cars start from AED 1,100 a month with insurance and servicing included. If you only need to get to work, a shared monthly car lift seat (starting from AED 450 a month) costs even less."],
  ["What do I need to rent a car in the UAE?", RENTAL_REQUIREMENTS.join("; ") + "."],
  ["How many kilometres are included?", "Most everyday rentals include about 250 km a day or 4,500 km a month. Extra kilometres are charged per km; your quote states the exact limit."],
  ...RENTAL_FAQ.slice(1),
];

export default function Page() {
  const wa = "Hi Stayshay, I need a car. Type, dates and area: ";
  return (
    <MarketplaceProvider>
      <JsonLd
        data={[
          faqLd(FAQ),
          breadcrumbLd([["Home", "/"], ["Car rental", "/car-rental"]]),
          { "@context": "https://schema.org", "@type": "AutoRental", name: "Stayshay car rental", url: `${SITE}/car-rental`, areaServed: ["Dubai", "Abu Dhabi", "Sharjah", "Ajman"], priceRange: "From AED 200 / day" },
        ]}
      />
      <Header tone="photo" />
      <main className="bg-[#f7faf8]">
        <RideHero
          eyebrow="Car rental · car lift · chauffeur"
          h1="Any car you need in the UAE, starting from AED 200 a day"
          answer="Tell us the car and the dates once. We send quotes from licensed rental companies within minutes, with the deposit, insurance and kilometres spelled out. Commuting? Get a monthly car lift seat instead. Special day? A chauffeur or a Rolls-Royce."
          photo={RP.sedan}
          points={["Economy to supercar", "Deposit and km in writing", "Delivered to your door", "Monthly from AED 1,100"]}
        >
          <RideBooking mode="rental" what="Car rental" city="UAE" />
        </RideHero>
        <CarLine rental />
        <TrustStrip />
        <section className="mx-auto max-w-[1180px] px-4 py-14 md:px-8">
          <p className="text-[12.5px] font-extrabold uppercase tracking-[0.14em] text-[#e0431f]">Pick what fits</p>
          <h2 className="font-display mt-2 text-[26px] leading-[1.1] md:text-[36px]">{RENTALS.length} ways to get around, cheapest first</h2>
          <div className="mt-6">
            <RentalGroups />
          </div>
        </section>
        <section className="mx-auto max-w-[1180px] px-4 pb-14 md:px-8">
          <h2 className="font-display text-[26px] leading-[1.1] md:text-[36px]"><CityText>{"Car rental prices in Dubai, 2026"}</CityText></h2>
          <div className="mt-6">
            <RentalPriceTable rows={RENTAL_EXTRA["monthly-car-rental-dubai"].table!} note="Typical market prices before 5% VAT. Your quote names the company, the exact car, the deposit and the mileage." />
          </div>
        </section>
        <section className="mx-auto max-w-[1180px] px-4 pb-6 md:px-8">
          <h2 className="font-display mb-6 text-[26px] leading-[1.1] md:text-[36px]">Only need to get to work? Do the maths.</h2>
          <CommuteCalculator seatFrom={450} />
        </section>
        <Guarantee />
        <GuideSections
          title="Renting a car in the UAE: the short guide"
          blocks={[
            { h: "What do I need to rent a car?", p: ["The rental company checks these at handover:"], list: RENTAL_REQUIREMENTS },
            { h: "Deposit, Salik and fines", p: ["Expect AED 1,000–1,500 held on a credit card for an everyday car, released about 30 days after return once Salik tolls (about AED 4–6 a gate) and any fines are settled. Low and zero-deposit plans exist; ask and we send only those."] },
            { h: "Rent, car lift or buy?", p: ["New in the UAE or on probation: rent monthly or use a car lift. Settled for years: buying starts to make sense. A car lift beats both if you only drive to work and back."] },
          ]}
        />
        <MoveBundle />
        <section className="mx-auto max-w-[860px] px-4 pb-16 md:px-8">
          <Faq faq={FAQ} />
        </section>
        <FinalCta title="Your car, sorted today." sub="Send the car and dates once. Live quotes from licensed companies, with deposit and km spelled out." wa={wa} photo={RP.night} />
        <StickyRideBar label="Car rental" price="from AED 200 / day" wa={wa} />
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
