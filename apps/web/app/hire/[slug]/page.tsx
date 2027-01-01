import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AskCard } from "@/components/ask-card";
import { Asked, PhotoHero, Section, Steps, WaLine } from "@/components/blocks";
import { Header } from "@/components/header";
import { JsonLd } from "@/components/json-ld";
import { MarketplaceProvider } from "@/components/marketplace";
import { Footer } from "@/components/sections";
import { TripForm } from "@/components/trip-form";
import { HIRES, HIRE_BY_SLUG } from "@/lib/hire";
import { SITE, breadcrumbLd, faqLd } from "@/lib/seo";

export const revalidate = 86400;
export const dynamicParams = false;
export const generateStaticParams = () => HIRES.map((h) => ({ slug: h.slug }));
type P = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const h = HIRE_BY_SLUG.get((await params).slug);
  if (!h) return {};
  return { title: h.title, description: h.description, alternates: { canonical: `/hire/${h.slug}` }, openGraph: { title: h.title, description: h.description, images: [h.photo] } };
}

export default async function Page({ params }: P) {
  const h = HIRE_BY_SLUG.get((await params).slug);
  if (!h) notFound();
  const path = `/hire/${h.slug}`;
  return (
    <MarketplaceProvider listings={[]}>
      <Header tone="photo" />
      <JsonLd data={[faqLd(h.faq), breadcrumbLd([["Home", "/"], ["Rides", "/rides"], [h.name, path]]), { "@context": "https://schema.org", "@type": "Service", serviceType: h.name, name: h.title, description: h.description, url: `${SITE}${path}`, areaServed: { "@type": "City", name: "Dubai" }, provider: { "@type": "Organization", name: "Stayshay", url: SITE } }]} />
      <main className="pb-14" data-track-section="hire_page">
        <PhotoHero photo={h.photo} title={h.h1} sub={h.sub}>
          <TripForm trips={[h.form]} trip={h.form.name} />
        </PhotoHero>
        <Section title="The short answer">
          <p className="mt-3 max-w-[760px] text-[16px] leading-relaxed text-ink-2 md:text-[18px]">{h.answer}</p>
          <dl className="mt-4 max-w-[760px] border-b border-line">{h.facts.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-6 border-t border-line py-3 text-[16px]"><dt className="shrink-0">{k}</dt><dd className="text-right font-bold">{v}</dd></div>
          ))}</dl>
        </Section>
        <Section title="Which one fits you?">
          <dl className="mt-4 max-w-[760px] border-b border-line">{h.choose.map(([k, v]) => (
            <div key={k} className="border-t border-line py-3.5 text-[16px]"><dt className="font-bold">{k}</dt><dd className="mt-1 leading-relaxed text-ink-2">{v}</dd></div>
          ))}</dl>
        </Section>
        <Section title="Before you book"><Steps items={h.steps} /></Section>
        <Section title="Questions people ask"><Asked faq={h.faq} /></Section>
        <Section title="You may also need">
          <div className="mt-4 flex flex-wrap gap-2">{h.links.map(([t, u]) => <Link key={u} href={u} className="inline-flex min-h-11 items-center rounded-[12px] border border-line px-4 text-[14px] font-semibold hover:border-brand">{t}</Link>)}</div>
        </Section>
        <AskCard title="Not sure what you need?" ask={`I have a question about this: ${h.name}.`} />
        <WaLine text={`Hi Stayshay, I have a question about ${h.name.toLowerCase()}: `} />
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
