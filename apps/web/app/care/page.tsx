import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Header } from "@/components/header";
import { Footer } from "@/components/sections";
import { MarketplaceProvider } from "@/components/marketplace";
import { JsonLd } from "@/components/json-ld";
import { WaButton } from "@/components/wa-button";
import { ExplainerVideo } from "@/components/explainer-video";
import { Faq } from "@/components/seo-blocks";
import { Icon } from "@/components/ui";
import { CARE_LINE } from "@/lib/contact";
import { SERVICES, childrenOf } from "@/lib/services";
import { SITE, breadcrumbLd, faqLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Beauty, spa & wellness at home in Dubai: hair salon, manicure, pedicure, massage, bridal makeup",
  description: "Hair salon, men's grooming, manicure, pedicure, bridal makeup, facials, waxing, massage, spa, physiotherapy and elderly care at home in Dubai. Women professionals on request, price on WhatsApp before the visit.",
  alternates: { canonical: "/care" },
};

const FAQ: [string, string][] = [
  ["What beauty and wellness services can I book at home?", "Hair salon (cuts, blow-dry, colour, keratin), men's grooming, manicure, pedicure, makeup and bridal makeup, facials, waxing and threading, massage, spa packages, physiotherapy and caregivers for elderly relatives."],
  ["Can I ask for a woman professional?", "Yes, for every treatment. Tick it on the order form and we confirm who is coming before the visit."],
  ["How do I pay?", "You get the full price on WhatsApp before the visit is confirmed. Nothing is charged until you agree it."],
];

const UMBRELLAS = ["salon-at-home", "wellness-at-home"];

export default function Page() {
  const groups = UMBRELLAS.map((slug) => ({ top: SERVICES.find((s) => s.slug === slug)!, kids: childrenOf(slug) }));
  const all = groups.flatMap((g) => [g.top, ...g.kids]);
  const crumbs: [string, string][] = [["Home", "/"], ["Care at home", "/care"]];
  return (
    <MarketplaceProvider listings={[]}>
      <Header />
      <JsonLd data={[breadcrumbLd(crumbs), faqLd(FAQ), { "@context": "https://schema.org", "@type": "ItemList", name: "Stayshay care at home", itemListElement: all.map((s, i) => ({ "@type": "ListItem", position: i + 1, name: s.name, url: `${SITE}/services/${s.slug}` })) }]} />
      <main className="pb-16" data-track-section="care_index">
        <section className="mx-auto max-w-[1240px] px-4 pt-10 md:px-8 md:pt-16">
          <p className="eyebrow">Care at home</p>
          <h1 className="font-display mt-2 max-w-[900px] text-[38px] leading-[1.03] md:text-[60px]">Salon, spa and wellness, in your own room.</h1>
          <p className="mt-4 max-w-[660px] text-[16.5px] text-muted">Pick the treatment, a slot and whether you want a woman professional. You get the price on WhatsApp before anyone comes.</p>
          <WaButton text="Hi Stayshay, I'd like to book care at home: … Area: … Time: …" kind="care" label="Care hub" className="mt-6 inline-flex h-12 items-center gap-2 rounded-[14px] bg-[#25d366] px-6 text-[15.5px] font-semibold text-white hover:brightness-95">
            <Icon name="whatsapp" size={18} /> WhatsApp {CARE_LINE.display}
          </WaButton>
        </section>

        {groups.map(({ top, kids }) => (
          <section key={top.slug} className="mx-auto max-w-[1240px] px-4 pt-14 md:px-8">
            <div className="flex items-end justify-between gap-4">
              <h2 className="font-display text-[28px] md:text-[40px]">{top.name}</h2>
              <Link href={`/services/${top.slug}`} className="text-[14.5px] font-semibold underline underline-offset-4">Book any {top.name.toLowerCase()}</Link>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {kids.map((s) => (
                <Link key={s.slug} href={`/services/${s.slug}`} className="group relative flex min-h-[260px] flex-col justify-end overflow-hidden rounded-[24px] bg-brand-deep text-white">
                  <Image src={s.photo} alt="" fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition duration-700 group-hover:scale-105" />
                  <span className="absolute inset-0 bg-[linear-gradient(180deg,rgb(6_25_15/0)_30%,rgb(6_25_15/0.92)_100%)]" />
                  <span className="absolute right-4 top-4 grid size-10 place-items-center rounded-full bg-white text-brand transition group-hover:rotate-45">
                    <ArrowUpRight className="size-5" />
                  </span>
                  <span className="relative p-5">
                    <span className="font-display block text-[23px] leading-tight">{s.name}</span>
                    <span className="mt-1 block text-[13.5px] text-white/80">{s.hint}</span>
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ))}

        <ExplainerVideo keys={["care", "services"]} title="Care at home, booked in one tap" className="pt-16" />

        <div className="mx-auto max-w-[820px] px-4 pt-14 md:px-8">
          <Faq faq={FAQ} />
        </div>
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
