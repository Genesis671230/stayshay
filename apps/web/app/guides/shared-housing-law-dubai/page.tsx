import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { DocPage } from "@/components/doc-page";
import { Cta, Faq } from "@/components/seo-blocks";
import { JsonLd } from "@/components/json-ld";
import { WaButton } from "@/components/wa-button";
import { SITE, breadcrumbLd, faqLd } from "@/lib/seo";

const PATH = "/guides/shared-housing-law-dubai";
const UPDATED = "2026-12-14";

export const metadata: Metadata = {
  title: "Dubai shared housing law 2026 (Law No. 4): what bed space and room tenants must check",
  description: "Dubai's Law No. 4 of 2026 explained for tenants: permits from Dubai Municipality, no subletting beds, DLD registry and rent indicator, fines up to AED 1M, and the 6 things to check before you pay.",
  alternates: { canonical: PATH },
  openGraph: { images: ["/visuals/gen/shared-room.webp"] },
};

const SRC = {
  gn1: ["Gulf News: 6 changes if you rent a bed space or share a flat", "https://gulfnews.com/business/property/dubais-new-shared-housing-law-6-changes-if-you-rent-a-bed-space-or-share-a-flat-1.500471337"],
  gn2: ["Gulf News: complete guide for residents and owners", "https://gulfnews.com/living-in-uae/housing/dubais-new-shared-housing-law-a-complete-guide-for-residents-and-owners-1.500472181"],
  tn: ["The National: what the law means for tenants, landlords and operators", "https://www.thenationalnews.com/news/uae/2026/09/03/what-dubais-new-shared-housing-law-means-for-tenants-landlords-and-operators/"],
  kta: ["Khaleej Times: eligible groups and monthly rent", "https://www.khaleejtimes.com/uae/dubai-shared-housing-law-eligible-groups-monthly-rent"],
  kto: ["Khaleej Times: regulated shared housing could cut rent", "https://www.khaleejtimes.com/business/regulated-shared-housing-could-cut-dubai-tenants-rent-by-half-say-experts"],
} as const;

function S({ k }: { k: keyof typeof SRC }) {
  return (
    <a href={SRC[k][1]} target="_blank" rel="noopener" className="text-[12px] font-semibold text-muted underline-offset-2 hover:underline">
      [{k === "gn1" || k === "gn2" ? "Gulf News" : k === "tn" ? "The National" : "Khaleej Times"}]
    </a>
  );
}

const CHECKS: [string, string][] = [
  ["The permit number", "Ads and the operator must show a Dubai Municipality shared-housing permit number. Ask for a copy of the permit before you pay anything."],
  ["The sign at the door", "The building or unit should have a visible sign, in Arabic and English, naming the permit holder and the approved category."],
  ["Who is letting it", "Only the owner, a licensed operator managing for the owner, or a company that leases from the owner may let shared units. A tenant subletting a bed is no longer allowed."],
  ["The category and the limit", "Ask which category the unit is approved for (for example individual women, individual men, families, students or company staff) and the maximum number of occupants."],
  ["A registered contract", "Your lease should be registered in the DLD shared-housing registry, and you should get a copy with your rights, obligations and emergency contacts."],
  ["What the rent includes", "By default, electricity and water are included in the rent and paid monthly in advance, unless your contract says otherwise. Get it in writing."],
];

const FAQ: [string, string][] = [
  ["Is bed space legal in Dubai in 2026?", "Yes, when it is run under a permit. Dubai's Law No. 4 of 2026 allows shared housing, including bed spaces and shared rooms, only in units with a Dubai Municipality permit, let by the owner or a licensed operator. Tenants may no longer sublet beds or partitioned space themselves."],
  ["Who issues shared housing permits in Dubai?", "Dubai Municipality issues the permits and sets occupancy and space standards and the areas where shared housing is allowed. The Dubai Land Department (DLD) runs the electronic registry, the standard contracts and a rent indicator for shared units."],
  ["Can I sublet my bed or partition in Dubai?", "No. Under Law No. 4 of 2026, tenants cannot sublet part of a unit, including a bed or partitioned space. Only the owner, a licensed operator or an authorised company may let shared units."],
  ["What are the fines under Dubai's shared housing law?", "Fines range from AED 500 to AED 500,000, and a repeat violation within a year can be doubled up to AED 1 million. Authorities can also suspend activity for up to six months, cancel permits, cut services and evict residents from non-compliant units."],
  ["When do existing bed spaces have to comply?", "Existing owners and operators have one year from the law taking effect to comply, with a possible one-time extension. The National reports the deadline as September 2027; Khaleej Times reports the law came into effect on 27 August 2026."],
  ["Will legal shared housing be cheaper than a studio?", "Experts quoted by Khaleej Times expect a compliant room at about AED 2,000–3,000 a month, against about AED 3,500–5,000 for a studio or one-bedroom in the same areas, though legal shared housing may cost more than informal bed spaces."],
  ["How does Stayshay handle permits?", "From now on we ask every shared-housing operator for their permit number, and we can ask for it for you before a viewing. Message Patricia on WhatsApp with the listing and we'll check what the operator can show."],
];

export default function Page() {
  const article = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "Dubai shared housing law 2026 (Law No. 4): what tenants must check",
    datePublished: UPDATED,
    dateModified: UPDATED,
    author: { "@type": "Organization", name: "Stayshay", url: SITE },
    publisher: { "@type": "Organization", name: "Stayshay", url: SITE },
    image: `${SITE}/visuals/gen/shared-room.webp`,
    mainEntityOfPage: `${SITE}${PATH}`,
    citation: Object.values(SRC).map(([name, url]) => ({ "@type": "CreativeWork", name, url })),
  };
  return (
    <DocPage
      eyebrow="Guide · Dubai shared housing law"
      title="Renting a bed space or shared room? Here's what the 2026 law changes."
      intro="Dubai's Law No. 4 of 2026 makes shared housing legal only with a Dubai Municipality permit, bans tenants from subletting beds, and gives owners until about September 2027 to comply. Here are the rules in plain English, and the six things to check before you pay."
      updated={UPDATED}
    >
      <JsonLd data={[article, faqLd(FAQ), breadcrumbLd([["Home", "/"], ["Guides", "/blog"], ["Shared housing law", PATH]])]} />

      <div className="not-prose relative mb-10 aspect-[16/8] overflow-hidden rounded-[22px]">
        <Image src="/visuals/gen/shared-room.webp" alt="A clean, well-kept shared room with three beds and lockers (illustration)" fill sizes="(min-width:820px) 760px, 100vw" className="object-cover" priority />
      </div>

      <h2>The short answer</h2>
      <p>
        Shared housing (bed spaces, shared rooms and partitioned units) is allowed in Dubai only in a unit with a <strong>Dubai Municipality permit</strong>, let by the <strong>owner or a licensed operator</strong>. A tenant can no longer sublet a bed or partition. Leases go into a <strong>DLD registry</strong>, and fines run from <strong>AED 500 to AED 500,000</strong>, up to AED 1 million for repeat violations. <S k="gn1" /> <S k="gn2" />
      </p>

      <h2>What changed, in 7 points</h2>
      <ul>
        <li><strong>Permit first.</strong> No property may be used for shared housing without a permit. Dubai Municipality issues it, normally for one year (two on request), renewable 30 days before expiry. <S k="gn2" /></li>
        <li><strong>Only three people can let a shared unit:</strong> the owner directly, a licensed operator managing for the owner, or a company that leases from the owner and sublets. <S k="tn" /></li>
        <li><strong>No more tenant subletting.</strong> You can't sublet part of your unit, including a bed or partitioned space. <S k="gn1" /> <S k="kto" /></li>
        <li><strong>Standards on space and occupancy.</strong> Dubai Municipality sets the maximum residents, the minimum space per person and shared kitchen and bathroom rules. The exact numbers had not been published at the time of writing. <S k="gn1" /> <S k="tn" /></li>
        <li><strong>Categories.</strong> Units are approved for one category, such as families, individual women, individual men, female students, male students, or government and company staff. <S k="kta" /></li>
        <li><strong>Registry and rent indicator.</strong> The DLD keeps an electronic registry of shared units and contracts, and will publish a rent indicator for shared housing. <S k="gn1" /> <S k="gn2" /></li>
        <li><strong>Where.</strong> The law covers all of Dubai, including free zones and private developments, but not labour camps. Dubai Municipality has identified more than 44 areas for shared housing. <S k="gn2" /> <S k="kto" /></li>
      </ul>

      <div className="not-prose my-10 rounded-[22px] bg-brand p-6 text-white md:p-8">
        <div className="flex items-start gap-4">
          <Image src="/visuals/icons/verified.webp" alt="" width={72} height={72} className="size-16 shrink-0 rounded-2xl bg-white p-1" />
          <div>
            <p className="text-[12px] font-extrabold uppercase tracking-[0.14em] text-[#8fe3bd]">Before you pay</p>
            <p className="font-display mt-1 text-[26px] leading-tight md:text-[30px]">The 6-point permit check</p>
          </div>
        </div>
        <ol className="mt-6 grid gap-3 md:grid-cols-2">
          {CHECKS.map(([t, d], i) => (
            <li key={t} className="rounded-[16px] bg-white/10 p-4">
              <p className="font-bold">
                <span className="mr-2 text-[#e9cf98]">{i + 1}.</span>
                {t}
              </p>
              <p className="mt-1 text-[14px] leading-relaxed text-white/80">{d}</p>
            </li>
          ))}
        </ol>
        <WaButton text="Hi Patricia, can you check the shared-housing permit for this listing before I view it? " kind="help" label="law_permit_check" className="mt-6 inline-flex h-12 items-center rounded-full bg-[#25d366] px-6 text-[15px] font-bold text-white">
          Ask Patricia to check a permit for me
        </WaButton>
      </div>

      <h2>Deadlines and fines</h2>
      <ul>
        <li><strong>Existing bed spaces</strong> have one year from the law taking effect to comply, with one possible extension. Khaleej Times reports it came into effect on 27 August 2026; The National puts the deadline at September 2027. <S k="kta" /> <S k="tn" /></li>
        <li><strong>Fines:</strong> AED 500 to AED 500,000; a repeat within a year may be doubled, up to AED 1 million. Authorities can also suspend activity for up to six months, cancel permits, disconnect services and evict residents from non-compliant units. <S k="gn2" /></li>
        <li><strong>If your building is shut down</strong>, lawful occupants get time to relocate; forced removal needs a court decision, you can challenge an eviction within seven days, and you can claim prepaid rent through the Rental Disputes Centre. <S k="tn" /></li>
      </ul>

      <h2>What it means for your rent</h2>
      <p>
        Experts quoted by Khaleej Times expect a compliant shared room at about <strong>AED 2,000–3,000 a month</strong>, against <strong>AED 3,500–5,000</strong> for a studio or one-bedroom in the same areas. They also warn that legal shared housing may cost more than today's informal bed spaces. <S k="kto" /> For live asking rents by area, see our <Link href="/prices">Dubai rent index</Link>.
      </p>

      <h2>How Stayshay handles it</h2>
      <p>
        Every listing is reviewed by our team before it goes live, and we now ask shared-housing operators for their permit number. If you've found a bed space or room (on Stayshay or anywhere else), send it to Patricia on WhatsApp and we'll ask the operator for the permit before your viewing. Browse <Link href="/rent/bed-space">bed spaces</Link>, <Link href="/rent/partitions">partitions</Link> and <Link href="/rent/rooms">private rooms</Link>, or <Link href="/rent/studios">studios</Link> if you'd rather have your own place.
      </p>

      <Cta kind="find" />

      <h2>Sources</h2>
      <ul>
        {Object.values(SRC).map(([name, url]) => (
          <li key={url}>
            <a href={url} target="_blank" rel="noopener">{name}</a>
          </li>
        ))}
      </ul>
      <p className="text-[13px] text-muted">This guide summarises news reporting on the law and is not legal advice. Occupancy and space numbers are set by Dubai Municipality and may change.</p>

      <Faq faq={FAQ} />
    </DocPage>
  );
}
