import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AskCard } from "@/components/ask-card";
import { Asked, Fact, PhotoHero, PhotoRail, Section, Steps, WaLine } from "@/components/blocks";
import { Header } from "@/components/header";
import { JsonLd } from "@/components/json-ld";
import { MarketplaceProvider } from "@/components/marketplace";
import { Footer } from "@/components/sections";
import { TripForm } from "@/components/trip-form";
import { GETAWAYS, NYE_TIMES, inSeason, nyeOpen, tripOption } from "@/lib/getaways";
import { SITE, breadcrumbLd, faqLd } from "@/lib/seo";

export const dynamic = "force-dynamic";
const title = "New Year 2027 rides and day trips in the UAE with a private driver";
const description = "A car and driver for New Year’s Eve in Dubai, and day trips for the 1 to 3 January weekend: Hatta, Jebel Jais, Khor Fakkan, Abu Dhabi, Al Ain and Musandam. Book, then get your quote.";
export const metadata: Metadata = { title, description, alternates: { canonical: "/new-year" }, openGraph: { title, description, images: ["/visuals/gen/highway-night.webp"] } };

const FAQ: [string, string][] = [
  ["Can the car drop us at Burj Khalifa on New Year’s Eve?", "Only before the roads close, from 16:00. We suggest a 15:00 pick-up or earlier. Afterwards you walk out to a meeting point outside the closed area, which we agree with you before the day."],
  ["When is the New Year holiday?", "Friday 1 January 2027 is a public holiday for government and private companies. With a Saturday and Sunday weekend that makes three days."],
  ["What is included?", "A private car, your chauffeur, fuel and tolls, for your group only. Entry tickets, boats and meals are paid where you use them."],
  ["When do I pay?", "After you accept the quote. You can pay by card online. If we can’t confirm a car, you pay nothing."],
];

export default function Page() {
  if (!inSeason()) redirect("/trips");
  const eve = nyeOpen();
  const trips = [
    ...GETAWAYS.filter((g) => ["hatta", "jebel-jais", "khor-fakkan", "al-marjan-island", "oman-musandam"].includes(g.slug)).map((g) => ({ photo: g.photo, title: g.name, line: g.line, href: `/trips/${g.slug}` })),
    { photo: "/visuals/cars/new-year.webp", title: "A supercar", line: "Lamborghini, Ferrari or Rolls-Royce for the day", href: "/supercars/new-year" },
    { photo: "/visuals/trips/desert-camp.webp", title: "Desert evening", line: "Dunes and dinner, your group only", href: "/rides/desert-safari" },
    { photo: "/visuals/gen/family-van.webp", title: "Another emirate", line: "To family or a hotel, one way or return", href: "/transfers" },
  ];
  return (
    <MarketplaceProvider listings={[]}>
      <Header tone="photo" />
      <JsonLd data={[faqLd(FAQ), breadcrumbLd([["Home", "/"], ["Rides", "/rides"], ["New Year", "/new-year"]]), { "@context": "https://schema.org", "@type": "ItemList", name: title, itemListElement: trips.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.title, url: `${SITE}${x.href}` })) }]} />
      <main className="pb-14" data-track-section="new_year">
        <PhotoHero photo="/visuals/gen/highway-night.webp" title={eve ? "Your New Year, driven" : "A long weekend, driven"} sub={eve ? "A driver for the night, or for the long weekend after it." : "A car and driver for the New Year weekend."}>
          <TripForm trips={GETAWAYS.map(tripOption)} night />
        </PhotoHero>
        <Section title="Three days off, 1 to 3 January" more={["All tours", "/trips"]}>
          <PhotoRail items={trips} wide />
        </Section>
        {eve && (
          <>
            <Section title="Downtown Dubai on 31 December">
              <dl className="mt-4 max-w-[760px] border-b border-line">{NYE_TIMES.map(([name, value]) => <Fact key={name} name={name} value={value} />)}</dl>
              <p className="mt-3 max-w-[760px] text-[14px] text-ink-2">Announced times, checked on 26 December. Roads can close earlier if it gets crowded, so look at the RTA’s updates on the day.</p>
            </Section>
            <Section title="How the night works">
              <Steps items={["Your driver drops you before the roads close.", "You both save one meeting point outside the closed area.", "After the show you walk out to it, and the car takes you home."]} />
            </Section>
          </>
        )}
        <Section title="Before you book">
          <Asked faq={eve ? FAQ : FAQ.slice(1)} />
        </Section>
        <AskCard title="Not sure where to go?" ask="Help me plan a New Year ride or day trip in the UAE." />
        <WaLine text="Hi Stayshay, I have a question about a New Year ride or trip: " />
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
