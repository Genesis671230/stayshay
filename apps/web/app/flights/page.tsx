import type { Metadata } from "next";
import Link from "next/link";
import { FlightTracker } from "@/components/flight-tracker";
import { AskCard } from "@/components/ask-card";
import { Asked, WaLine } from "@/components/blocks";
import { Header } from "@/components/header";
import { JsonLd } from "@/components/json-ld";
import { MarketplaceProvider } from "@/components/marketplace";
import { Footer } from "@/components/sections";
import { AIRPORTS } from "@/lib/flight-format";
import { breadcrumbLd, faqLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Flight tracker: live landing time, terminal and bags",
  description: "See every flight at the UAE's airports, or follow one by its number anywhere in the world. See when it lands, its terminal and baggage belt, then book a UAE airport pick-up with the flight filled in.",
  alternates: { canonical: "/flights" },
};

const FAQ: [string, string][] = [
  ["Which flights can I look up?", "Passenger flights worldwide, by the number on the ticket. Some airports share live times and some only share their timetable. Each result says which one you are seeing."],
  ["Which date should I choose?", "Either the day it leaves or the day it lands, in local time. Night flights often land the next day."],
  ["Can I book a pick-up for the flight?", "Yes, when it lands at an airport in the UAE. The airport, flight number and landing time go into your booking, and you add where you are going."],
];

export default function Page() {
  return (
    <MarketplaceProvider syncUrl={false}>
      <JsonLd data={[faqLd(FAQ), breadcrumbLd([["Home", "/"], ["Flight tracker", "/flights"]])]} />
      <Header tone="dark" />
      <main className="pb-14">
        <FlightTracker title="Where is the flight now?" />
        <section className="mx-auto max-w-[760px] px-5 pt-11">
          <h2 className="text-[20px] font-bold">Airport pages</h2>
          <ul className="mt-3">
            {AIRPORTS.map((a) => (
              <li key={a.code} className="border-t border-line">
                <Link href={`/flights/${a.slug}`} className="flex min-h-[51px] items-center justify-between gap-4 text-[16px] hover:text-brand">
                  {a.short} <b>{a.code}</b>
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <section className="mx-auto max-w-[760px] px-5 pt-11">
          <h2 className="text-[20px] font-bold">Before you search</h2>
          <Asked faq={FAQ} />
        </section>
        <div className="mx-auto max-w-[824px]">
          <AskCard title="Landing late at night?" ask="I land late at night and need a pick-up." />
          <WaLine text="Hi Stayshay, I have a question about a flight pick-up: " />
        </div>
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
