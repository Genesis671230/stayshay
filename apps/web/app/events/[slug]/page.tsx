import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AskCard } from "@/components/ask-card";
import { Asked, PhotoHero, PhotoRail, Section, Steps, WaLine } from "@/components/blocks";
import { Header } from "@/components/header";
import { JsonLd } from "@/components/json-ld";
import { MarketplaceProvider } from "@/components/marketplace";
import { RoadTable, roadRows } from "@/components/road-table";
import { Footer } from "@/components/sections";
import { TripForm } from "@/components/trip-form";
import { CHECKED, EVENT_BY_SLUG, EVENT_RIDES, dateLine, eventOption, isOver, relatedEvents, type EventRide } from "@/lib/event-rides";
import { SITE, breadcrumbLd, faqLd } from "@/lib/seo";

export const revalidate = 3600;
export const dynamicParams = false;
export const generateStaticParams = () => EVENT_RIDES.map((e) => ({ slug: e.slug }));
type P = { params: Promise<{ slug: string }> };

const FROM = ["marina", "downtown", "deira", "jvc", "dxb-t3", "al-nahda-sharjah", "abu-dhabi", "auh"];

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const e = EVENT_BY_SLUG.get((await params).slug);
  if (!e) return {};
  return { title: e.title, description: e.description, alternates: { canonical: `/events/${e.slug}` }, openGraph: { title: e.title, description: e.description, images: [e.photo] } };
}

function eventLd(e: EventRide) {
  const place = { "@type": "Place", name: e.place, address: { "@type": "PostalAddress", addressLocality: e.city, addressCountry: "AE" }, geo: { "@type": "GeoCoordinates", latitude: e.at.lat, longitude: e.at.lng } };
  const service = { "@context": "https://schema.org", "@type": "Service", serviceType: "Car with driver", name: `Rides to ${e.name}`, description: e.description, url: `${SITE}/events/${e.slug}`, areaServed: place, provider: { "@type": "Organization", name: "Stayshay", url: SITE } };
  if (!e.start || isOver(e) || !e.sources[0]) return [service];
  return [service, { "@context": "https://schema.org", "@type": e.kind === "sport" ? "SportsEvent" : e.kind === "music" ? "MusicEvent" : "ExhibitionEvent", name: e.name, startDate: e.start, endDate: e.end, eventStatus: "https://schema.org/EventScheduled", location: place, url: e.sources[0][1] }];
}

export default async function Page({ params }: P) {
  const e = EVENT_BY_SLUG.get((await params).slug);
  if (!e) notFound();
  const over = isOver(e);
  const rows = e.kind === "team" ? [] : roadRows(FROM, e.at);
  return (
    <MarketplaceProvider listings={[]}>
      <Header tone="photo" />
      <JsonLd data={[faqLd(e.faq), ...eventLd(e), breadcrumbLd([["Home", "/"], ["Rides", "/rides"], ["Events", "/events"], [e.name, `/events/${e.slug}`]])]} />
      <main className="pb-14" data-track-section="event_page">
        <PhotoHero photo={e.photo} title={e.h1} sub={over ? "This one is over. The guide below still helps for the next." : e.start ? `${dateLine(e)}. ${e.place}.` : e.line}>
          <TripForm trips={[eventOption(e)]} trip={eventOption(e).name} />
        </PhotoHero>
        <Section title={e.kind === "team" ? "How it works" : "The short answer"}>
          <p className="mt-3 max-w-[760px] text-[16px] leading-relaxed text-ink-2 md:text-[18px]">{e.answer}</p>
          <dl className="mt-4 max-w-[760px] border-b border-line">{e.facts.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-6 border-t border-line py-3 text-[16px]"><dt className="shrink-0">{k}</dt><dd className="text-right font-bold">{v}</dd></div>
          ))}</dl>
        </Section>
        {rows.length > 0 && (
          <Section title="How long is the drive?">
            <RoadTable rows={rows} first="From" />
            <p className="mt-3 max-w-[760px] text-[14px] leading-snug text-ink-2">Without traffic. On event days and at rush hour, add half as much again.</p>
          </Section>
        )}
        <Section title={e.kind === "team" ? "What teams book" : "Ways to get there"}>
          <dl className="mt-4 max-w-[760px] border-b border-line">{e.ways.map(([k, v]) => (
            <div key={k} className="border-t border-line py-3.5 text-[16px]"><dt className="font-bold">{k}</dt><dd className="mt-1 leading-relaxed text-ink-2">{v}</dd></div>
          ))}</dl>
        </Section>
        {e.dates && (
          <Section title="Dates to know, 2027">
            <dl className="mt-4 max-w-[760px] border-b border-line">{e.dates.map(([k, v]) => (
              <div key={k + v} className="flex justify-between gap-6 border-t border-line py-3 text-[16px]"><dt className="shrink-0">{k}</dt><dd className="text-right font-bold">{v}</dd></div>
            ))}</dl>
          </Section>
        )}
        <Section title="A plan that works"><Steps items={e.plan} /></Section>
        <Section title="Questions people ask"><Asked faq={e.faq} /></Section>
        <Section title="Also coming up" more={["All events", "/events"]}>
          <PhotoRail items={relatedEvents(e).map((x) => ({ photo: x.photo, title: x.name, line: x.start ? dateLine(x) : x.line, href: `/events/${x.slug}` }))} wide />
        </Section>
        {e.sources.length > 0 && (
          <Section title="Where these facts come from">
            <p className="mt-3 max-w-[760px] text-[14px] leading-relaxed text-ink-2">
              Checked on {CHECKED}. Stayshay is not the organiser. Times can change, so look at the official page before you travel:{" "}
              {e.sources.map(([name, url], i) => <span key={url}>{i > 0 && ", "}<a href={url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{name}</a></span>)}.
            </p>
          </Section>
        )}
        <AskCard title="Several stops or a big group?" ask={`I need a ride to ${e.name}.`} />
        <WaLine text={`Hi Stayshay, I have a question about a ride to ${e.name}: `} />
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
