import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AskCard } from "@/components/ask-card";
import { Asked, PhotoHero, PhotoRail, Section, Steps, WaLine } from "@/components/blocks";
import { Header } from "@/components/header";
import { JsonLd } from "@/components/json-ld";
import { MarketplaceProvider } from "@/components/marketplace";
import { Footer } from "@/components/sections";
import { TripForm } from "@/components/trip-form";
import { GETAWAYS, getaway, inSeason } from "@/lib/getaways";
import { breadcrumbLd, faqLd } from "@/lib/seo";

export const revalidate = 600;
export const dynamicParams = false;
export const generateStaticParams = () => GETAWAYS.map((g) => ({ slug: g.slug }));
type P = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const g = getaway((await params).slug);
  if (!g) return {};
  return { title: g.title, description: g.description, alternates: { canonical: `/trips/${g.slug}` }, openGraph: { title: g.title, description: g.description, images: [g.photo] } };
}

export default async function Page({ params }: P) {
  const g = getaway((await params).slug);
  if (!g) notFound();
  const season = inSeason();
  return (
    <MarketplaceProvider listings={[]}>
      <Header tone="photo" />
      <JsonLd data={[faqLd(g.faq), breadcrumbLd([["Home", "/"], ["Rides", "/rides"], season ? ["New Year", "/new-year"] : ["Weekend trips", "/rides/weekend-trips"], [g.name, `/trips/${g.slug}`]])]} />
      <main className="pb-14" data-track-section="trip_page">
        <PhotoHero photo={g.photo} title={g.h1} sub={g.line}>
          <TripForm trips={[{ name: g.name, border: g.border }]} trip={g.name} />
        </PhotoHero>
        <Section title="Good to know">
          <p className="mt-3 max-w-[760px] text-[16px] leading-relaxed text-ink-2">{g.intro}</p>
          <dl className="mt-4 max-w-[760px] border-b border-line">{g.facts.map(([name, value]) => (
            <div key={name} className="flex justify-between gap-6 border-t border-line py-3 text-[16px]"><dt className="shrink-0">{name}</dt><dd className="text-right font-bold">{value}</dd></div>
          ))}</dl>
        </Section>
        <Section title={g.border ? "How it works" : "A day that works"}>
          <Steps items={g.plan} />
        </Section>
        <Section title="Other trips" more={season ? ["See New Year", "/new-year"] : ["See all", "/rides/weekend-trips"]}>
          <PhotoRail items={GETAWAYS.filter((x) => x.slug !== g.slug).slice(-4).map((x) => ({ photo: x.photo, title: x.name, line: x.line, href: `/trips/${x.slug}` }))} wide />
        </Section>
        <Section title="Before you book">
          <Asked faq={g.faq} />
        </Section>
        <AskCard title="Want a different plan?" ask={`I want a trip to ${g.name} with a driver.`} />
        <WaLine text={`Hi Stayshay, I have a question about a trip to ${g.name}: `} />
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
