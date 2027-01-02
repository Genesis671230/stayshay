import type { Metadata } from "next";
import { AgencyForm } from "@/components/agency-form";
import { Header } from "@/components/header";
import { JsonLd } from "@/components/json-ld";
import { MarketplaceProvider } from "@/components/marketplace";
import { Footer } from "@/components/sections";
import { breadcrumbLd, faqLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Real estate agencies: list your rentals free in the UAE",
  description: "List your rooms, studios and apartments on Stayshay for free. We send you renters with a budget and a date. Pay a share only when one signs.",
  alternates: { canonical: "/agencies" },
  openGraph: { images: ["/photos/partners.jpg"] },
};

const STEPS: [string, string][] = [
  ["Send your homes", "Share your XML link, or send photos and rent on WhatsApp."],
  ["We check and publish", "A person looks at each new home before renters see it."],
  ["We send you renters", "You get their budget, area and move-in date, after they agree to share their number."],
  ["You pay when one signs", "We agree the share in writing first. Listing costs nothing."],
];
const FAQ: [string, string][] = [
  ["How do my homes stay up to date?", "With an XML link we read your file every 15 minutes. New prices and taken homes change by themselves. Without a file you get a private link where you tap Free, Taken or type a new price."],
  ["Which XML file works?", "The one you already make for the property portals. We read the common Property Finder and Bayut or dubizzle layouts. Send the link and we test it with you."],
  ["What does it cost?", "Listing is free. You pay a share of your fee only when a renter we sent signs. We agree the share with you before we start."],
  ["Which homes can I list?", "Rooms, studios, apartments and villas for rent by the month or the year, in all seven emirates. Daily rents, offices and shops are left out."],
];

export default function Page() {
  return (
    <MarketplaceProvider>
      <JsonLd data={[breadcrumbLd([["Home", "/"], ["Agencies", "/agencies"]]), faqLd(FAQ)]} />
      <Header />
      <main className="mx-auto grid max-w-[1080px] gap-10 px-4 pb-20 pt-10 md:px-8 md:pt-14 lg:grid-cols-[1.1fr_1fr]" data-track-section="agencies">
        <div>
          <p className="eyebrow">For agencies</p>
          <h1 className="font-display mt-2 text-[36px] leading-[1.05] md:text-[50px]">Your empty homes, in front of people ready to move</h1>
          <p className="mt-4 max-w-[560px] text-[17px] leading-relaxed text-ink-2">List for free. We send you renters with a budget and a date. You pay a share only when one signs.</p>
          <ol className="mt-8 max-w-[560px] border-b border-line">
            {STEPS.map(([t, x], i) => (
              <li key={t} className="flex gap-4 border-t border-line py-4">
                <span className="text-[20px] font-bold text-brand">{i + 1}</span>
                <span><b className="block text-[17px]">{t}</b><span className="mt-0.5 block text-[16px] leading-relaxed text-ink-2">{x}</span></span>
              </li>
            ))}
          </ol>
        </div>
        <AgencyForm />
        <section className="lg:col-span-2">
          <h2 className="font-display text-[28px]">Questions agencies ask</h2>
          <dl className="mt-4 max-w-[760px] border-b border-line">
            {FAQ.map(([q, a]) => <div key={q} className="border-t border-line py-4"><dt className="text-[17px] font-bold">{q}</dt><dd className="mt-1 text-[16px] leading-relaxed text-ink-2">{a}</dd></div>)}
          </dl>
        </section>
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
