import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Asked, PhotoHero, PhotoRail, Section, Steps, WaLine } from "@/components/blocks";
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
import { SITE, breadcrumbLd, faqLd } from "@/lib/seo";
import { SERVICES, SERVICE_BY_SLUG, childrenOf, serviceMessage } from "@/lib/services";
import { liveSuppliers } from "@/lib/suppliers";

export function generateStaticParams() {
  return SERVICES.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const s = SERVICE_BY_SLUG.get((await params).slug);
  if (!s) return {};
  return inSiteCity({
    title: s.h1,
    description: s.answer.slice(0, 158),
    keywords: s.keywords,
    alternates: { canonical: `/services/${s.slug}` },
    openGraph: { title: s.h1, description: s.answer, images: [s.photo] },
  });
}

/** "Hair salon at home in Dubai: haircut, blow-dry…" → "Hair salon at home in Dubai". The rest is on the form. */
const short = (h1: string) => h1.split(/[:(,]/)[0].trim();

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const s = SERVICE_BY_SLUG.get((await params).slug);
  if (!s) notFound();
  const care = s.group === "care";
  const parent = s.parent ? SERVICE_BY_SLUG.get(s.parent) : undefined;
  const crumbs: [string, string][] = [["Home", "/"], ["Services", "/services"], ...(parent ? [[parent.name, `/services/${parent.slug}`] as [string, string]] : []), [s.name, `/services/${s.slug}`]];
  const kids = childrenOf(s.slug);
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
          <CareOrder service={s.slug} name={s.name} jobs={s.jobs} care={care} />
        </PhotoHero>

        {kids.length > 0 && (
          <Section title="Pick a treatment" track="care_treatments">
            <PhotoRail items={kids.map(card)} />
          </Section>
        )}
        <SupplierRail items={pros} title="Who can come to you" />
        <Section title="How the visit goes">
          <Steps items={["Choose what you need, where and when.", "We confirm who is coming and the price on WhatsApp.", "They come to you. You pay after you agree."]} />
        </Section>
        <Section title="What is included">
          <ul className="mt-4 grid max-w-[900px] gap-x-8 gap-y-3 text-[16px] leading-snug sm:grid-cols-2">
            {s.includes.map((x) => (
              <li key={x} className="flex items-start gap-2.5"><Icon name="check" size={18} className="mt-0.5 shrink-0 text-brand" /> {x}</li>
            ))}
          </ul>
          <p className="mt-6 max-w-[760px] text-[16px] leading-relaxed text-ink-2"><CityText>{s.answer}</CityText></p>
          <a href="#order" data-track="service_book_again" className="mt-6 inline-flex h-[52px] items-center rounded-[12px] bg-brand px-7 text-[16px] font-bold text-white hover:bg-brand-deep">Book this visit</a>
        </Section>
        {s.group === "interiors" && <WorkShowcase service={s.slug} className="mt-16" />}
        <Section title="Before you book">
          <Asked faq={s.faq} />
        </Section>
        {s.group === "maintenance" && <WorkShowcase service={s.slug} compact eyebrow="Same team, bigger projects" title="Design & build work by our team" className="mt-14" />}
        <Section title={siblings.length ? "People also book" : "More services"} more={["See all", care ? "/care" : "/services"]} track="service_related">
          <PhotoRail items={related.map(card)} />
        </Section>
        <WaLine text={serviceMessage(s)} />
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
