import type { Metadata } from "next";
import Link from "next/link";
import { AskCard } from "@/components/ask-card";
import { Asked, Section, WaLine, h1, wrap } from "@/components/blocks";
import { Header } from "@/components/header";
import { JsonLd } from "@/components/json-ld";
import { MarketplaceProvider } from "@/components/marketplace";
import { Footer } from "@/components/sections";
import { TourFinder } from "@/components/tour-finder";
import { TripForm } from "@/components/trip-form";
import { GETAWAYS, TAGS, tripOption } from "@/lib/getaways";
import { SITE, breadcrumbLd, faqLd } from "@/lib/seo";

export const revalidate = 600;
const title = "Private chauffeur tours in the UAE: Al Marjan Island, Jebel Hafeet, Khor Fakkan, Love Lake";
const description = "Private tours from Dubai with your own chauffeur: Al Marjan Island, Ras Al Khaimah, Jebel Jais, Jebel Hafeet, Khor Fakkan, Love Lake, Hatta, Abu Dhabi and more. Compare drive times, then book.";
export const metadata: Metadata = { title, description, alternates: { canonical: "/trips" }, openGraph: { title, description, images: ["/visuals/trips/khor-fakkan.webp"] } };

const FAQ: [string, string][] = [
  ["What is the best day trip from Dubai?", "For beaches, Al Marjan Island or Khor Fakkan. For mountains, Jebel Jais or Hatta. For sunset close to the city, Love Lake. For culture, Abu Dhabi or Sharjah."],
  ["Which tours are under an hour from Dubai?", "Love Lake is about 45 minutes and Sharjah 30 to 60 minutes. Dubai highlights and Old Dubai start at your door. Al Marjan Island is about an hour."],
  ["What is included in a chauffeur tour?", "A private car and chauffeur for your group only, pick-up and drop-off at your door, waiting at each stop, fuel and tolls. Entry tickets, boats and meals are paid where you use them."],
  ["Can we change the stops?", "Yes. Every tour is private, so add, skip or swap stops. Write them when you book or tell the chauffeur on the day."],
  ["How much does it cost?", "You get one quote for the whole car after you book, based on your pick-up, group and hours. You pay nothing until you accept it."],
];

export default function Page() {
  return (
    <MarketplaceProvider listings={[]}>
      <Header />
      <JsonLd data={[faqLd(FAQ), breadcrumbLd([["Home", "/"], ["Rides", "/rides"], ["Tours", "/trips"]]), { "@context": "https://schema.org", "@type": "ItemList", name: title, itemListElement: GETAWAYS.map((g, i) => ({ "@type": "ListItem", position: i + 1, name: g.title, url: `${SITE}/trips/${g.slug}` })) }]} />
      <main className="pb-14" data-track-section="tours">
        <div className={`${wrap} pt-6 md:pt-12`}>
          <h1 className={`${h1} md:text-[48px]`}>See the UAE with your own chauffeur</h1>
          <p className="mt-2 max-w-[640px] text-[16px] leading-snug text-ink-2 md:mt-3 md:text-[18px]">Private tours, collected from your door. Pick a place, or tap what you feel like.</p>
          <TourFinder tours={GETAWAYS.map(({ slug, name, line, photo, drive, length, tags }) => ({ slug, name, line, photo, drive, length, tags }))} tags={TAGS} />
        </div>
        <Section title="Compare the tours">
          <div className="no-scrollbar -mx-5 mt-4 overflow-x-auto px-5 md:mx-0 md:px-0">
            <table className="w-full min-w-[620px] border-b border-line text-left text-[15px]">
              <thead><tr className="text-[14px] text-ink-2">{["Tour", "Drive from Dubai", "Length", "Good start", "Good for"].map((x) => <th key={x} scope="col" className="py-3 pr-4 font-semibold">{x}</th>)}</tr></thead>
              <tbody>
                {[...GETAWAYS].sort((a, b) => a.mins - b.mins).map((g) => (
                  <tr key={g.slug} className="border-t border-line align-top">
                    <th scope="row" className="py-3 pr-4 font-bold"><Link href={`/trips/${g.slug}`} className="underline underline-offset-4">{g.name}</Link></th>
                    <td className="py-3 pr-4">{g.drive}</td>
                    <td className="py-3 pr-4">{g.length}</td>
                    <td className="py-3 pr-4">{g.facts.find(([k]) => k === "Good start")?.[1] ?? "Early"}</td>
                    <td className="py-3">{g.tags.join(", ")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
        <Section title="Book a tour" className="max-w-[560px]! md:mx-auto">
          <div className="mt-4"><TripForm trips={GETAWAYS.map(tripOption)} /></div>
        </Section>
        <Section title="Before you book"><Asked faq={FAQ} /></Section>
        <AskCard title="Not sure where to go?" ask="Which UAE chauffeur tour fits me best?" />
        <WaLine text="Hi Stayshay, I have a question about a UAE tour: " />
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
