import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AREA_BY_SLUG } from "@stayshay/core";
import { AskDrawer } from "@/components/ask-drawer";
import { Asked, PhotoHero, PhotoRail, Section, Steps, WaLine, wrap } from "@/components/blocks";
import { CareOrder } from "@/components/care-order";
import { Header } from "@/components/header";
import { JsonLd } from "@/components/json-ld";
import { MarketplaceProvider } from "@/components/marketplace";
import { MatchRequest } from "@/components/match-request";
import { NearHomes } from "@/components/near-homes";
import { RideBooking } from "@/components/ride-booking";
import { Footer } from "@/components/sections";
import { STATIONS } from "@/lib/collections";
import { byPrice } from "@/lib/guide-homes";
import { NEAR_ME, NEAR_ME_BY_SLUG, homesFor, nearMePath } from "@/lib/near-me";
import { SITE, breadcrumbLd, faqLd, itemListLd, liveAreas, priceStats, rentPath } from "@/lib/seo";
import { SERVICE_BY_SLUG } from "@/lib/services";
import { getAllListings, slim } from "@/lib/store";

export const dynamic = "force-dynamic";
type P = { params: Promise<{ slug: string }> };
const aed = (n: number) => `AED ${n.toLocaleString("en-US")}`;

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const n = NEAR_ME_BY_SLUG.get((await params).slug);
  if (!n) return {};
  const s = n.kind === "home" ? priceStats(homesFor(n, await getAllListings())) : null;
  const title = s ? `${n.title}: ${s.count} live, from ${aed(s.min)} a month` : n.title;
  const description = s ? `${s.count} homes live now from ${aed(s.min)} a month. Sort by distance from you or a metro station. Rent, bills and deposit shown. Visit before you pay.` : `${n.sub}. ${n.intro}`.slice(0, 157);
  return {
    title,
    description,
    keywords: n.phrases,
    alternates: { canonical: nearMePath(n.slug) },
    openGraph: { title, description, url: nearMePath(n.slug), images: [n.photo] },
    robots: n.kind === "home" && !s ? { index: false, follow: true } : undefined,
  };
}

export default async function Page({ params }: P) {
  const n = NEAR_ME_BY_SLUG.get((await params).slug);
  if (!n) notFound();
  const all = await getAllListings();
  const crumbs: [string, string][] = [["Home", "/"], ["Near me", "/near-me"], [n.name, nearMePath(n.slug)]];
  const others = NEAR_ME.filter((x) => x.slug !== n.slug && x.kind === n.kind).slice(0, 8);
  const rail = (
    <Section title="Also near you" more={["See all", "/near-me"]} track="near_related">
      <PhotoRail items={others.map((x) => ({ photo: x.photo, title: x.name, line: x.sub, href: nearMePath(x.slug) }))} />
    </Section>
  );

  if (n.kind === "home") {
    const homes = homesFor(n, all).sort(byPrice);
    const s = priceStats(homes);
    const areas = liveAreas(homes).slice(0, 14);
    const stations = STATIONS.flatMap((st) => {
      const a = st.areas.map((x) => AREA_BY_SLUG.get(x)).find(Boolean);
      return a ? [{ name: st.name, lat: a.lat, lng: a.lng }] : [];
    }).sort((a, b) => a.name.localeCompare(b.name));
    const faq: [string, string][] = s ? [[`How much is a ${n.name.toLowerCase()}?`, `Today ${s.count} are live on Stayshay, from ${aed(s.min)} a month. The middle price is ${aed(s.median)}. Each home shows its rent, deposit and whether bills are included.`], ...n.faq] : n.faq;
    return (
      <MarketplaceProvider listings={slim(homes)}>
        <JsonLd data={[breadcrumbLd(crumbs), itemListLd(n.h1, homes), faqLd(faq)]} />
        <Header />
        <main className="pb-14">
          <div className={wrap}>
            <h1 className="font-display pt-4 text-[28px] leading-[1.12] text-ink md:pt-8 md:text-[40px]">{n.h1}</h1>
            <p className="mb-5 mt-1 text-[16px] text-ink-2">{s ? `${s.count} live now, from ${aed(s.min)} a month` : "None live today. Tell us what you need and we ask owners."}</p>
            <NearHomes homes={slim(homes)} stations={stations} />
            <div className="mt-10">
              <AskDrawer hash="match" title="Nothing close enough?" line="Send your area and budget. We ask owners nearby and message you on WhatsApp.">
                <MatchRequest type={n.type === "roommate" ? undefined : n.type} formId="match-form" />
              </AskDrawer>
            </div>
          </div>
          <Section title="Pick an area instead">
            <div className="mt-4 flex flex-wrap gap-2">
              {areas.map(({ area, count }) => (
                <Link key={area.slug} href={rentPath(n.type, area.slug)} className="inline-flex h-11 items-center gap-1.5 rounded-full border border-line px-4 text-[14px] hover:border-ink">
                  {area.name} <span className="text-muted">{count}</span>
                </Link>
              ))}
            </div>
          </Section>
          <Section title="Before you visit">
            <p className="mt-3 max-w-[760px] text-[16px] leading-relaxed text-ink-2">{n.intro}</p>
            <Asked faq={faq} />
          </Section>
          {rail}
          <p className={`${wrap} pt-8 text-[15px] text-ink-2`}>Have an empty place? <Link href="/wanted" className="font-semibold text-ink underline underline-offset-4">See who is looking near you</Link></p>
        </main>
        <Footer />
      </MarketplaceProvider>
    );
  }

  const main = n.kind === "care" ? SERVICE_BY_SLUG.get(n.services[0])! : null;
  const linked = n.kind === "care" ? n.services.map((x) => SERVICE_BY_SLUG.get(x)!).filter(Boolean) : [];
  const service = { "@context": "https://schema.org", "@type": "Service", name: n.h1, serviceType: n.name, description: n.intro, url: `${SITE}${nearMePath(n.slug)}`, image: `${SITE}${n.photo}`, provider: { "@id": `${SITE}/#org` }, areaServed: { "@type": "Country", name: "United Arab Emirates" } };
  return (
    <MarketplaceProvider listings={[]}>
      <JsonLd data={[breadcrumbLd(crumbs), service, faqLd(n.faq)]} />
      <Header tone="photo" />
      <main className="pb-14" data-track-section={`near_${n.slug}`}>
        <PhotoHero photo={n.photo} title={n.h1} sub={n.sub}>
          {main ? (
            <CareOrder service={main.slug} name={main.name} jobs={main.jobs} care={main.group === "care"} move={main.move} />
          ) : n.kind === "ride" && n.ride === "lift" ? (
            <RideBooking mode="monthly" what="Car lift" city="UAE" />
          ) : (
            <RideBooking mode="rental" what={n.name} city="UAE" driver={n.kind === "ride" && n.ride === "driver"} />
          )}
        </PhotoHero>
        <Section title="How it works">
          <p className="mt-3 max-w-[760px] text-[16px] leading-relaxed text-ink-2">{n.intro}</p>
          <Steps items={n.kind === "care" ? ["Choose what you need, where and when.", "We confirm who is coming and the price on WhatsApp.", "They come to you. You pay after you agree."] : ["Tell us where and when.", "Your quote comes next, on WhatsApp.", "Say yes, and we confirm the car."]} />
        </Section>
        {linked.length > 1 && (
          <Section title="Choose a treatment or job" track="near_services">
            <PhotoRail items={linked.map((x) => ({ photo: x.photo, title: x.name, line: x.hint, href: `/services/${x.slug}` }))} />
          </Section>
        )}
        <Section title="Good to know">
          <Asked faq={n.faq} />
        </Section>
        {rail}
        <WaLine text={`Hi Stayshay, I need this near me: ${n.name}. My area is `} />
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
