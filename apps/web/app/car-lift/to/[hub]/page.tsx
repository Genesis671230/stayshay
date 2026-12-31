import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AskCard } from "@/components/ask-card";
import { Asked, PhotoHero, Section, WaLine } from "@/components/blocks";
import { Header } from "@/components/header";
import { JsonLd } from "@/components/json-ld";
import { MarketplaceProvider } from "@/components/marketplace";
import { RideBooking } from "@/components/ride-booking";
import { RoadTable, roadRows } from "@/components/road-table";
import { Footer } from "@/components/sections";
import { LIFT_HUBS, LIFT_HUB_BY_SLUG } from "@/lib/lift-hubs";
import { PLACES } from "@/lib/rides";
import { SITE, breadcrumbLd, faqLd } from "@/lib/seo";

export const revalidate = 86400;
export const dynamicParams = false;
export const generateStaticParams = () => LIFT_HUBS.map((h) => ({ hub: h.slug }));
type P = { params: Promise<{ hub: string }> };
const PHOTO = "/visuals/gen/office-commute.webp";

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const h = LIFT_HUB_BY_SLUG.get((await params).hub);
  if (!h) return {};
  return { title: h.title, description: h.description, alternates: { canonical: `/car-lift/to/${h.slug}` }, openGraph: { title: h.title, description: h.description, images: [PHOTO] } };
}

export default async function Page({ params }: P) {
  const h = LIFT_HUB_BY_SLUG.get((await params).hub);
  if (!h) notFound();
  const path = `/car-lift/to/${h.slug}`;
  const faq: [string, string][] = [...h.faq, [`How much is a car lift to ${h.name}?`, "It depends on your street, your hours and whether you share. Send them once and you get one monthly quote with tolls inside. You pay nothing until you say yes."], [`How do I get to ${h.name} without a car?`, h.transit]];
  const chip = "inline-flex min-h-11 items-center rounded-[12px] border border-line px-4 text-[14px] font-semibold hover:border-brand";
  return (
    <MarketplaceProvider>
      <Header tone="photo" />
      <JsonLd data={[faqLd(faq), breadcrumbLd([["Home", "/"], ["Rides", "/rides"], ["Monthly car lift", "/car-lift"], [`To ${h.name}`, path]]), { "@context": "https://schema.org", "@type": "Service", serviceType: "Monthly car lift", name: h.title, description: h.description, url: `${SITE}${path}`, areaServed: { "@type": "Place", name: h.name, address: { "@type": "PostalAddress", addressCountry: "AE" } }, provider: { "@type": "Organization", name: "Stayshay", url: SITE } }]} />
      <main className="pb-14" data-track-section="lift_hub">
        <PhotoHero photo={PHOTO} title={h.h1} sub={`Monthly car lift to ${h.name}.`}>
          <RideBooking mode="monthly" what={`Monthly transport to ${h.name}`} city={h.slug === "abu-dhabi" ? "Abu Dhabi" : "Dubai"} work={{ name: h.name, ...h.at }} />
        </PhotoHero>
        <Section title="The short answer"><p className="mt-3 max-w-[760px] text-[16px] leading-relaxed text-ink-2 md:text-[18px]">{h.answer}</p></Section>
        <Section title={`Your area to ${h.name}`}>
          <RoadTable rows={roadRows(h.from, h.at)} first="Home" />
          <p className="mt-3 max-w-[760px] text-[14px] leading-snug text-ink-2">Without traffic. {h.hours}</p>
        </Section>
        <Section title="Where you are dropped"><p className="mt-3 max-w-[760px] text-[16px] leading-relaxed text-ink-2">{h.drop}</p></Section>
        <Section title="Questions people ask"><Asked faq={faq} /></Section>
        <Section title="Start from your area">
          <div className="mt-4 flex flex-wrap gap-2">
            {h.from.map((k) => PLACES[k]).filter((p) => p?.area).map((p) => <Link key={p.key} href={`/car-lift/${p.area}`} className={chip}>Car lift from {p.short}</Link>)}
          </div>
        </Section>
        <Section title="Other workplaces">
          <div className="mt-4 flex flex-wrap gap-2">{LIFT_HUBS.filter((x) => x.slug !== h.slug).map((x) => <Link key={x.slug} href={`/car-lift/to/${x.slug}`} className={chip}>To {x.name}</Link>)}</div>
        </Section>
        <AskCard title="Different hours each week?" ask={`I need a car lift to ${h.name}, but my hours change every week.`} />
        <WaLine text={`Hi Stayshay, about a monthly car lift to ${h.name}: `} />
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
