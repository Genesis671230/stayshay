import type { Metadata } from "next";
import Link from "next/link";
import { AskCard } from "@/components/ask-card";
import { Asked, PhotoHero, PhotoRail, Section, Steps, WaLine } from "@/components/blocks";
import { Header } from "@/components/header";
import { JsonLd } from "@/components/json-ld";
import { MarketplaceProvider } from "@/components/marketplace";
import { Footer } from "@/components/sections";
import { TripForm } from "@/components/trip-form";
import { CHECKED, EVENT_BY_SLUG, VENUES, dateLine, eventOption, isOver, upcoming } from "@/lib/event-rides";
import { SITE, breadcrumbLd, faqLd } from "@/lib/seo";

export const revalidate = 3600;
const title = "Events and exhibitions in Dubai and Abu Dhabi 2027, with rides";
const description = "Exhibitions, concerts and races in Dubai, Abu Dhabi and RAK in 2027: dates, venues, where to be dropped off and a car with a driver there and home.";
export const metadata: Metadata = { title, description, alternates: { canonical: "/events" }, openGraph: { title, description, images: ["/visuals/rides/night.webp"] } };

const FAQ: [string, string][] = [
  ["Can I book a car to an exhibition for several days?", "Yes. Choose every day of the show and tell us the pick-up time. You keep the same plan each day and get one quote."],
  ["How do I get home after a concert?", "Book the return together with the way there. Agree one meeting point a few minutes from the exit, because that is where people lose time."],
  ["Which exhibition venue is mine?", "Dubai World Trade Centre is on Sheikh Zayed Road. Dubai Exhibition Centre is at Expo City. ADNEC is in Abu Dhabi. World Health Expo and Gulfood use both Dubai venues, so check the hall."],
  ["How much does it cost?", "You get one quote for the whole car after you send your pick-up, day and group size. You pay nothing until you say yes."],
];

export default function Page() {
  const next = upcoming();
  const team = EVENT_BY_SLUG.get("exhibition-team-transport")!;
  return (
    <MarketplaceProvider listings={[]}>
      <Header tone="photo" />
      <JsonLd data={[faqLd(FAQ), breadcrumbLd([["Home", "/"], ["Rides", "/rides"], ["Events", "/events"]]), { "@context": "https://schema.org", "@type": "ItemList", name: title, itemListElement: [...next, ...VENUES, team].map((e, i) => ({ "@type": "ListItem", position: i + 1, name: e.name, url: `${SITE}/events/${e.slug}` })) }]} />
      <main className="pb-14" data-track-section="events">
        <PhotoHero photo="/visuals/rides/night.webp" title="There on time. Home without the queue." sub="Rides to exhibitions, concerts and races.">
          <TripForm trips={[...next, ...VENUES, team].map(eventOption)} />
        </PhotoHero>
        <Section title="What’s on, and when">
          <div className="no-scrollbar -mx-5 mt-4 overflow-x-auto px-5 md:mx-0 md:px-0">
            <table className="w-full min-w-[560px] border-b border-line text-left text-[16px]">
              <thead><tr className="text-[14px] text-ink-2">{["Event", "Dates", "Where"].map((x) => <th key={x} scope="col" className="py-3 pr-4 font-semibold">{x}</th>)}</tr></thead>
              <tbody>{next.map((e) => (
                <tr key={e.slug} className="border-t border-line align-top">
                  <th scope="row" className="py-3 pr-4 font-bold"><Link href={`/events/${e.slug}`} className="underline underline-offset-4">{e.name}</Link></th>
                  <td className="py-3 pr-4">{dateLine(e)}</td>
                  <td className="py-3">{e.place}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
          <p className="mt-3 text-[14px] text-ink-2">Dates checked on {CHECKED}. Each page links to where they come from.</p>
        </Section>
        <Section title="Find your venue">
          <PhotoRail items={VENUES.map((e) => ({ photo: e.photo, title: e.name, line: e.line, href: `/events/${e.slug}` }))} wide />
        </Section>
        {!isOver(team) && (
          <Section title="Bringing a team to a show?" more={["Team transport", `/events/${team.slug}`]}>
            <p className="mt-3 max-w-[760px] text-[16px] leading-relaxed text-ink-2">{team.answer}</p>
            <Steps items={team.plan} />
          </Section>
        )}
        <Section title="Before you book"><Asked faq={FAQ} /></Section>
        <AskCard title="Going to something else?" ask="I need a ride to an event." />
        <WaLine text="Hi Stayshay, I have a question about a ride to an event: " />
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
