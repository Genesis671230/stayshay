import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Asked, PhotoHero, PhotoRail, Section, Steps, WaLine } from "@/components/blocks";
import { BeforeAfter } from "@/components/before-after";
import { CareOrder } from "@/components/care-order";
import { CityText } from "@/components/city";
import { Header } from "@/components/header";
import { JsonLd } from "@/components/json-ld";
import { MarketplaceProvider } from "@/components/marketplace";
import { Footer } from "@/components/sections";
import { SupplierRail } from "@/components/supplier-rail";
import { Icon } from "@/components/ui";
import { WorkShowcase } from "@/components/work-showcase";
import { inSiteCity } from "@/lib/city";
import { SITE, breadcrumbLd, faqLd, clip } from "@/lib/seo";
import { SERVICE_DEEP } from "@/lib/service-deep";
import { SERVICES, SERVICE_BY_SLUG, childrenOf, serviceMessage } from "@/lib/services";
import { liveSuppliers } from "@/lib/suppliers";

export function generateStaticParams() {
  return SERVICES.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const s = SERVICE_BY_SLUG.get((await params).slug);
  if (!s) return {};
  const d = SERVICE_DEEP[s.slug];
  return inSiteCity({
    title: d?.title ?? s.h1,
    description: d?.description ?? clip(s.answer),
    keywords: s.keywords,
    alternates: { canonical: `/services/${s.slug}` },
    openGraph: { title: d?.title ?? s.h1, description: d?.description ?? s.answer, images: [s.photo] },
  });
}

/** "Hair salon at home in Dubai: haircut, blow-dry…" → "Hair salon at home in Dubai". The rest is on the form. */
const CLEAN_MOVE = new Set(["movers", "home-cleaning", "deep-cleaning", "pick-and-drop"]);
const short = (h1: string) => h1.split(/[:(,]/)[0].trim();

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const s = SERVICE_BY_SLUG.get((await params).slug);
  if (!s) notFound();
  const d = SERVICE_DEEP[s.slug];
  const care = s.group === "care";
  const parent = s.parent ? SERVICE_BY_SLUG.get(s.parent) : undefined;
  const crumbs: [string, string][] = [["Home", "/"], ["Services", "/services"], ...(parent ? [[parent.name, `/services/${parent.slug}`] as [string, string]] : []), [s.name, `/services/${s.slug}`]];
  const kids = childrenOf(s.slug);
  const top = parent?.slug ?? s.slug;
  const pair = top === "movers" && s.slug !== "office-movers" && s.slug !== "pickup-truck-dubai" ? "move" : top === "home-cleaning" && ["home-cleaning", "villa-cleaning"].includes(s.slug) || s.slug === "deep-cleaning" ? "clean" : undefined;
  const siblings = parent ? childrenOf(parent.slug).filter((x) => x.slug !== s.slug) : [];
  const related = (siblings.length ? siblings : SERVICES.filter((x) => x.slug !== s.slug && x.group === s.group && !kids.includes(x))).slice(0, 4);
  const pros = await liveSuppliers("care", s.slug);
  const service = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: s.h1,
    serviceType: s.name,
    description: s.answer,
    url: `${SITE}/services/${s.slug}`,
    image: `${SITE}${s.photo}`,
    provider: { "@id": `${SITE}/#org` },
    areaServed: { "@type": "Country", name: "United Arab Emirates" },
  };
  const card = (x: (typeof SERVICES)[number]) => ({ photo: x.photo, title: x.name.replace(/ at home$/i, ""), line: x.hint, href: `/services/${x.slug}` });
  return (
    <MarketplaceProvider listings={[]}>
      <JsonLd data={[breadcrumbLd(crumbs), service, faqLd(s.faq)]} />
      <Header tone="photo" />
      <main className="pb-14" data-track-section="service">
        <PhotoHero photo={s.photo} title={<CityText>{short(s.h1)}</CityText>} sub={s.hint}>
          <CareOrder service={s.slug} name={s.name} jobs={s.jobs} care={care} move={s.move} />
        </PhotoHero>

        {kids.length > 0 && (
          <Section title={care ? "Pick a treatment" : s.move ? "Choose your move" : "Choose the cleaning"} track="care_treatments">
            <PhotoRail items={kids.map(card)} />
          </Section>
        )}
        {(pair || d?.ours) && (
          <Section title={d?.ours ? "Our starting prices" : "See the difference"} track="service_result">
            <div className="mt-4 grid items-start gap-8 md:grid-cols-2 md:gap-12">
              {pair && <BeforeAfter before={`/visuals/services/${pair}-before.webp`} after={`/visuals/services/${pair}-after.webp`} what={s.name} />}
              {d?.ours && (
                <div>
                  <dl className="border-b border-line">
                    {d.ours.map(([what, price]) => (
                      <div key={what} className="flex items-baseline justify-between gap-4 border-t border-line py-4 text-[16px]"><dt>{what}</dt><dd className="shrink-0 text-[20px] font-bold text-brand"><span className="text-[14px] font-normal text-ink-2">from</span> {price}</dd></div>
                    ))}
                  </dl>
                  <p className="mt-3 text-[14px] leading-relaxed text-ink-2">Floors, distance and packing can change it. You get the full price, with any VAT, before you book.</p>
                  <a href="#order" data-track="service_price_book" className="mt-5 inline-flex h-[52px] items-center rounded-[12px] bg-brand px-7 text-[16px] font-bold text-white hover:bg-brand-deep">Get my price</a>
                </div>
              )}
            </div>
          </Section>
        )}
        <SupplierRail items={pros} title="Who can come to you" />
        <Section title={d ? "How it works" : s.move ? "How it works" : "How the visit goes"}>
          <Steps items={d?.steps ?? ["Choose what you need, where and when.", "We confirm who is coming and the price on WhatsApp.", "They come to you. You pay after you agree."]} />
        </Section>
        <Section title="What is included">
          <ul className="mt-4 grid max-w-[900px] gap-x-8 gap-y-3 text-[16px] leading-snug sm:grid-cols-2">
            {s.includes.map((x) => (
              <li key={x} className="flex items-start gap-2.5"><Icon name="check" size={18} className="mt-0.5 shrink-0 text-brand" /> {x}</li>
            ))}
          </ul>
          <p className="mt-6 max-w-[760px] text-[16px] leading-relaxed text-ink-2"><CityText>{s.answer}</CityText></p>
          <a href="#order" data-track="service_book_again" className="mt-6 inline-flex h-[52px] items-center rounded-[12px] bg-brand px-7 text-[16px] font-bold text-white hover:bg-brand-deep">{s.move ? "Get a price" : "Book this visit"}</a>
        </Section>
        {d?.cost && !d.ours && (
          <Section title={d.cost.title} track="service_cost">
            <dl className="mt-4 max-w-[760px] border-b border-line">
              {d.cost.rows.map(([what, price, time]) => (
                <div key={what} className="border-t border-line py-3.5 text-[16px] md:flex md:items-baseline md:justify-between md:gap-6">
                  <dt>{what}</dt>
                  <dd className="mt-0.5 md:mt-0 md:shrink-0 md:text-right"><b>{price}</b>{time && <span className="block text-[14px] text-ink-2">{time}</span>}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 max-w-[760px] text-[14px] leading-relaxed text-ink-2">These are market ranges, not our quote. Source: <a href={d.cost.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{d.cost.source}</a>, read 2 January 2027. {s.group === "interiors" ? "Your price depends on your home and the materials you choose." : "Your price depends on your home and the job."}</p>
          </Section>
        )}
        {d && (
          <>
            <Section title={d.choose.title}>
              <dl className="mt-4 max-w-[760px] border-b border-line">
                {d.choose.rows.map(([k, v]) => <div key={k} className="border-t border-line py-3.5 text-[16px]"><dt className="font-bold">{k}</dt><dd className="mt-1 leading-relaxed text-ink-2">{v}</dd></div>)}
              </dl>
            </Section>
            <Section title={d.check.title}>
              <ul className="mt-4 grid max-w-[900px] gap-x-8 gap-y-3 text-[16px] leading-snug sm:grid-cols-2">
                {d.check.items.map((x) => <li key={x} className="flex items-start gap-2.5"><Icon name="check" size={18} className="mt-0.5 shrink-0 text-brand" /> {x}</li>)}
              </ul>
            </Section>
          </>
        )}
        {s.group === "interiors" && <WorkShowcase service={s.slug} className="mt-16" />}
        <Section title="Before you book">
          <Asked faq={s.faq} />
        </Section>
        {s.group === "maintenance" && !CLEAN_MOVE.has(parent?.slug ?? s.slug) && <WorkShowcase service={s.slug} compact eyebrow="Same team, bigger projects" title="Design & build work by our team" className="mt-14" />}
        <Section title={siblings.length && care ? "People also book" : "More services"} more={["See all", care ? "/care" : "/services"]} track="service_related">
          <PhotoRail items={related.map(card)} />
        </Section>
        {d && (
          <Section title="Next step" track="service_next">
            <div className="mt-4 flex flex-wrap gap-2">{d.links.map(([t, u]) => <Link key={u} href={u} className="inline-flex min-h-11 items-center rounded-[12px] border border-line px-4 text-[14px] font-semibold hover:border-brand">{t}</Link>)}</div>
          </Section>
        )}
        <WaLine text={serviceMessage(s)} />
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
