import { cityMetadata } from "@/lib/city";
import Image from "next/image";
import Link from "next/link";
import { AskCard } from "@/components/ask-card";
import { Asked, Section, Steps, WaLine } from "@/components/blocks";
import { CareStart } from "@/components/care-start";
import { Header } from "@/components/header";
import { Footer } from "@/components/sections";
import { MarketplaceProvider } from "@/components/marketplace";
import { JsonLd } from "@/components/json-ld";
import { CARE_TREATMENTS, SERVICES, childrenOf } from "@/lib/services";
import { SITE, breadcrumbLd, faqLd } from "@/lib/seo";

export const generateMetadata = cityMetadata({
  title: "Beauty, spa & wellness at home in Dubai: hair salon, manicure, pedicure, massage, bridal makeup",
  description: "Hair salon, men's grooming, manicure, pedicure, bridal makeup, facials, waxing, massage, spa, physiotherapy and elderly care at home in Dubai. Women professionals on request, price on WhatsApp before the visit.",
  alternates: { canonical: "/care" },
});

const FAQ: [string, string][] = [
  ["What beauty and wellness services can I book at home?", "Hair salon (cuts, blow-dry, colour, keratin), men's grooming, manicure, pedicure, makeup and bridal makeup, facials, waxing and threading, massage, spa packages, physiotherapy and caregivers for elderly relatives."],
  ["Can I ask for a woman professional?", "Yes, for every treatment. Tick it on the order form and we confirm who is coming before the visit."],
  ["How do I pay?", "You get the full price on WhatsApp before the visit is confirmed. Nothing is charged until you agree it."],
];

const FIRST = ["massage-at-home", "hair-salon-at-home", "physiotherapy-at-home", "manicure-at-home"];
const UMBRELLAS = ["salon-at-home", "wellness-at-home"];

export default function Page() {
  const groups = UMBRELLAS.map((slug) => ({ top: SERVICES.find((s) => s.slug === slug)!, kids: childrenOf(slug) }));
  const all = groups.flatMap((g) => [g.top, ...g.kids]);
  const crumbs: [string, string][] = [["Home", "/"], ["Care at home", "/care"]];
  return (
    <MarketplaceProvider listings={[]}>
      <Header tone="photo" />
      <JsonLd data={[breadcrumbLd(crumbs), faqLd(FAQ), { "@context": "https://schema.org", "@type": "ItemList", name: "Stayshay care at home", itemListElement: all.map((s, i) => ({ "@type": "ListItem", position: i + 1, name: s.name, url: `${SITE}/services/${s.slug}` })) }]} />
      <main className="pb-14" data-track-section="care_index">
        <CareStart photo="/visuals/care/hair-salon-at-home.webp" treatments={CARE_TREATMENTS.map((t) => ({ slug: t.slug, name: t.name }))}>
          <Section title="What would you like?">
            <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-5 md:grid-cols-4 md:gap-x-6 md:gap-y-8">
              {[...FIRST.map((s) => CARE_TREATMENTS.find((t) => t.slug === s)!), ...CARE_TREATMENTS.filter((t) => !FIRST.includes(t.slug))].map((t) => (
                <Link key={t.slug} href={`/services/${t.slug}`} className="group block">
                  <span className="relative block aspect-[169/150] overflow-hidden rounded-[16px] bg-surface">
                    <Image src={t.photo} alt="" fill sizes="(min-width: 768px) 290px, 50vw" className="object-cover transition duration-700 group-hover:scale-[1.03]" />
                  </span>
                  <span className="mt-2 block text-[14px] font-semibold leading-snug md:text-[16px]">{t.name.replace(/ at home$/i, "")}</span>
                </Link>
              ))}
            </div>
            <p className="mt-5 text-[14px] text-ink-2 md:text-[16px]">
              Or book a whole visit: {groups.map(({ top }, i) => <span key={top.slug}>{i > 0 && " or "}<Link href={`/services/${top.slug}`} className="font-semibold text-ink underline underline-offset-4">{top.name.toLowerCase()}</Link></span>)}.
            </p>
          </Section>
        </CareStart>
        <Section title="How the visit goes">
          <Steps items={["Pick a treatment, place and time.", "We confirm who is coming and the price.", "They come to you. You pay after you agree."]} />
        </Section>
        <Section title="Before you book">
          <Asked faq={FAQ} />
        </Section>
        <AskCard title="Need regular visits?" ask="I would like regular care visits at home." />
        <WaLine text="Hi Stayshay, I'd like to book care at home: … Area: … Time: …" />
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
