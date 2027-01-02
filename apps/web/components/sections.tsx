import Image from "next/image";
import Link from "next/link";
import { BRAND, PHOTOS } from "@stayshay/core/src/client.ts";
import { ArrowRight, BadgeCheck, BadgePercent, CalendarCheck, Flag, Home, KeyRound, Search, ShieldCheck, Sparkles, Users, Wallet, type LucideIcon } from "lucide-react";
import { Icon, Logo } from "./ui";
import { WHATSAPP_LINES, stayshayWhatsapp } from "@/lib/contact";
import { PickupBand } from "./area-rides";

const H2 = "font-display mt-2 text-[36px] leading-[1.02] md:text-[52px]";

const STEPS: { icon: LucideIcon; t: string }[] = [
  { icon: Search, t: "Search or ask Shay" },
  { icon: Sparkles, t: "Matches in seconds" },
  { icon: CalendarCheck, t: "Free viewing" },
  { icon: KeyRound, t: "Move in" },
];

/** How it works: the film plays the real flow; four icons carry the steps. */
export function HowItWorks() {
  return (
    <section className="relative overflow-hidden bg-brand-deep text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_85%_10%,rgb(110_231_183/0.16),transparent_60%),radial-gradient(50%_50%_at_0%_100%,rgb(43_154_106/0.22),transparent_60%)]" aria-hidden />
      <div className="relative mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-10 px-4 py-14 md:px-8 md:py-24 lg:grid-cols-[minmax(0,1fr)_420px]">
        <div>
          <h2 className="font-display text-[40px] leading-[1] md:text-[60px]">
            Ask. Match. <em className="text-[#6ee7b7]">Move in.</em>
          </h2>
          <ol className="relative isolate mt-10 grid grid-cols-2 gap-6 sm:grid-cols-4" data-stagger>
            {STEPS.map(({ icon: I, t }, i) => (
              <li key={t} className="relative">
                <span className="glow-icon grid size-14 place-items-center rounded-[18px] bg-[#174d3a] ring-1 ring-white/15" style={{ animationDelay: `${i * 0.8}s` }}>
                  <I className="size-6 text-[#6ee7b7]" />
                </span>
                <span className="font-figure mt-3 block text-[12px] font-bold text-white/45">0{i + 1}</span>
                <span className="mt-0.5 block text-[15px] font-semibold leading-snug">{t}</span>
              </li>
            ))}
            <span className="step-line pointer-events-none absolute left-7 right-7 top-7 -z-10 hidden h-px sm:block" aria-hidden />
          </ol>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/find" className="inline-flex h-12 items-center gap-2 rounded-full bg-brand px-6 text-[15px] font-bold text-white">
              Find me a room <ArrowRight className="size-4" />
            </Link>
            <Link href="/list" className="inline-flex h-12 items-center gap-2 rounded-full bg-white/10 px-6 text-[15px] font-bold text-white ring-1 ring-white/20 hover:bg-white/15">
              List your place
            </Link>
          </div>
        </div>
        <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] ring-1 ring-white/15">
          <Image src="/photos/furnished-living.jpg" alt="A furnished shared flat in Dubai" fill sizes="(min-width:1024px) 420px, 100vw" className="object-cover" />
        </div>
      </div>
    </section>
  );
}

export function Trust() {
  const items: { icon: LucideIcon; title: string }[] = [
    { icon: ShieldCheck, title: "Consent & permit checked" },
    { icon: BadgeCheck, title: "Lister ID verified" },
    { icon: Flag, title: "Reports reviewed in 24 h" },
    { icon: Wallet, title: "Never pay before viewing" },
  ];
  return (
    <section className="mx-auto max-w-[1240px] px-4 py-14 md:px-8 md:py-20">
      <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
        <h2 className="font-display text-[36px] leading-[1.02] md:text-[52px]">
          Safe <em>by design.</em>
        </h2>
        <p className="max-w-[360px] text-[12px] leading-relaxed text-muted">Badges show what Stayshay has checked, not a government approval.</p>
      </div>
      <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4" data-stagger>
        {items.map(({ icon: I, title }, i) => (
          <div key={title} className="group rounded-[22px] border border-line bg-white p-5 shadow-[0_12px_30px_-24px_rgb(18_61_46/0.5)] transition-transform hover:-translate-y-1">
            <span className="glow-icon grid size-12 place-items-center rounded-[16px] bg-brand text-[#6ee7b7]" style={{ animationDelay: `${i * 0.7}s` }}>
              <I className="size-5" />
            </span>
            <p className="mt-4 text-[15px] font-bold leading-snug">{title}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function ListerCta() {
  const perks: { icon: LucideIcon; t: string }[] = [
    { icon: BadgePercent, t: "Free, zero commission" },
    { icon: Users, t: "Ready-to-move renters" },
    { icon: BadgeCheck, t: "Verified badge" },
    { icon: KeyRound, t: "Rented in one tap" },
  ];
  return (
    <section id="list" className="mx-auto max-w-[1240px] px-4 py-14 md:px-8 md:py-24">
      <div className="relative grid grid-cols-1 items-center gap-10 overflow-hidden rounded-[32px] bg-[linear-gradient(135deg,#123d2e,#0b2a1f)] p-6 text-white md:p-12 lg:grid-cols-[420px_minmax(0,1fr)]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_100%_0%,rgb(110_231_183/0.16),transparent_60%)]" aria-hidden />
        <div className="relative aspect-[4/5] overflow-hidden rounded-[24px] ring-1 ring-white/15">
          <Image src="/photos/manager.jpg" alt="A landlord handing over keys" fill sizes="(min-width:1024px) 420px, 100vw" className="object-cover" />
        </div>
        <div className="relative">
          <h2 className="font-display text-[38px] leading-[1.02] md:text-[56px]">
            List it. <em className="text-[#6ee7b7]">Rent it.</em>
          </h2>
          <ul className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2" data-stagger>
            {perks.map(({ icon: I, t }) => (
              <li key={t} className="flex items-center gap-3 rounded-[18px] bg-white/[0.06] p-3.5 ring-1 ring-white/10">
                <span className="grid size-10 shrink-0 place-items-center rounded-[12px] bg-[#6ee7b7] text-brand-deep">
                  <I className="size-5" />
                </span>
                <span className="text-[14.5px] font-semibold">{t}</span>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/list" className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#6ee7b7] px-6 text-[15px] font-bold text-brand-deep transition-transform hover:-translate-y-0.5">
              List for free <ArrowRight className="size-4" />
            </Link>
            <Link href="/manager" className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white/10 px-6 text-[15px] font-bold ring-1 ring-white/20 hover:bg-white/15">
              <KeyRound className="size-4" /> Manage tenants &amp; rent
            </Link>
          </div>
          <p className="mt-4 text-[11.5px] text-white/50">Partitions and bed spaces need landlord consent and a permit.</p>
        </div>
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section id="request" className="mx-auto max-w-[1240px] px-4 py-14 md:px-8 md:py-20">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2" data-stagger>
        {[
          ["Find my place", "/find", PHOTOS.hero[2] ?? PHOTOS.hero[0], Search],
          ["List my place", "/list", PHOTOS.hero[0], Home],
        ].map(([t, href, img, I]) => {
          const Ico = I as LucideIcon;
          return (
            <Link key={href as string} href={href as string} className="group relative flex h-[240px] items-end overflow-hidden rounded-[28px] md:h-[300px]">
              {img && <Image src={img as string} alt="" fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover transition-transform duration-[1.2s] group-hover:scale-[1.06]" />}
              <span className="absolute inset-0 bg-[linear-gradient(180deg,transparent_30%,rgb(9_44_34/0.9))]" />
              <span className="relative flex w-full items-center justify-between p-6 text-white md:p-8">
                <span className="font-display text-[32px] leading-none md:text-[42px]">{t as string}</span>
                <span className="grid size-14 place-items-center rounded-full bg-[#6ee7b7] text-brand-deep transition-transform group-hover:rotate-[-12deg] group-hover:scale-110">
                  <Ico className="size-6" />
                </span>
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

const FAQ: [string, string][] = [
  [
    "Are partitions legal in Dubai?",
    "Only with the right approvals. Under Dubai’s shared-housing rules, partitioned rooms and bed spaces need a permit, and only owners or licensed operators may rent them out. A tenant needs the landlord’s written consent to sublet. On Stayshay, listings that declare consent and a permit get a Verified compliant badge once we’ve checked the documents. Stayshay is not a government body and doesn’t issue or confirm permits. For a definitive answer, check with Dubai Municipality.",
  ],
  ["Is Stayshay free?", "Yes, for renters. Listing is free for landlords too. Optional boosts will come later."],
  ["Can I earn by referring people?", "Yes. Share your link from Refer & earn. When someone you referred moves in, or an owner you referred gets a tenant, Stayshay pays you a reward. Brokers and agents also get a partner profile."],
  ["Does Stayshay charge commission?", "No. Some listers do, and their listings say so. Use the No commission filter to hide them."],
  ["What does “Verified lister” mean?", "We’ve confirmed the lister’s phone number and identity. It doesn’t mean we’ve inspected the property, so always view before you pay."],
  ["How do I contact a lister?", "Tap WhatsApp on any listing. Your message comes to the Stayshay team with the listing number, its photo link and location. We confirm with the owner and set up the viewing, so your number is never passed around."],
  ["Should I pay a deposit to hold a room?", "Not before you’ve viewed it in person. If someone pressures you to pay first, report the listing."],
  ["Can Stayshay find a place for me?", "Yes. Answer five questions in Find me a room and we’ll show what fits now, then WhatsApp you new matches and help book viewings."],
  ["Which cities do you cover?", "Homes are listed in Dubai, Sharjah, Abu Dhabi and Ajman. Rides cover all seven emirates. Rules differ by emirate, and badges follow Dubai rules unless the listing says otherwise."],
];

export function Faq() {
  return (
    <section id="faq" className="mx-auto max-w-[1240px] px-5 pt-11 md:px-8 md:pt-16">
      <h2 className="text-[20px] font-bold text-ink md:text-[26px]">Questions</h2>
      <div className="mt-4 divide-y divide-line border-y border-line">
        {FAQ.map(([q, a],i) => (
          <details key={i} className="group py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-[16px] font-medium">
              {q}
              <span aria-hidden className="shrink-0 text-[22px] font-light leading-none text-muted transition-transform group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-2">{a}</p>
          </details>
        ))}
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
          }),
        }}
      />
    </section>
  );
}

export function Footer() {
  return (
    <>
    <PickupBand />
    <footer className="border-t border-line">
      <div className="mx-auto grid max-w-[1240px] grid-cols-2 gap-10 px-4 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr_1fr] md:px-8">
        <div className="col-span-2 md:col-span-1">
          <Logo />
          <p className="mt-4 max-w-[300px] text-[14px] leading-relaxed text-muted">{BRAND.tagline}</p>
          <a
            href={stayshayWhatsapp("Hi Stayshay, I have a question.")}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex h-10 items-center gap-2 rounded-[12px] bg-whatsapp/10 px-4 text-[14px] font-semibold text-whatsapp"
          >
            Talk to us on WhatsApp
          </a>
          <div className="mt-4 flex flex-wrap gap-2">
            {(
              [
                ["Facebook", BRAND.social.facebook],
                ["Instagram", BRAND.social.instagram],
                ["TikTok", BRAND.social.tiktok],
              ] as [string, string][]
            )
              .filter(([, u]) => u)
              .map(([name, u]) => (
                <a key={name} href={u} target="_blank" rel="noopener noreferrer me" className="inline-flex h-9 items-center rounded-[10px] border border-line px-3.5 text-[13px] font-semibold text-ink-2 hover:border-brand hover:text-brand">
                  {name}
                </a>
              ))}
          </div>
        </div>
        {(
          [
            ["Near me", [["Bed space near me", "/near-me/bed-space"], ["Partition near me", "/near-me/partition"], ["Room near me", "/near-me/room-for-rent"], ["Rent a car near me", "/near-me/rent-a-car"], ["Spa near me", "/near-me/spa"], ["Salon near me", "/near-me/salon"], ["Massage near me", "/near-me/massage"], ["Everything near me", "/near-me"], ["How it works", "/how-it-works"]]],
            ["Renters", [["Bed spaces", "/rent/bed-space"], ["Partitions", "/rent/partitions"], ["Rooms", "/rent/rooms"], ["Studios", "/rent/studios"], ["Family 2BHK / 3BHK", "/family"], ["Family sharing", "/family/family-sharing-apartment-dubai"], ["Near metro (family)", "/family/family-apartment-near-metro-dubai"], ["Moving to Dubai", "/move"], ["New to Dubai bundle", "/newcomer"], ["New to Dubai guide", "/blog/new-to-dubai-guide"], ["UAE visa types", "/blog/uae-visa-types-explained"], ["School fees", "/blog/dubai-school-fees-guide"], ["Free legal help", "/blog/free-legal-advice-dubai-lawyer"], ["Shared housing law 2026", "/guides/shared-housing-law-dubai"], ["Best deals", "/deals"], ["Find me a room", "/find"]]],
            ["Buy & sell", [["Homes for sale", "/buy"], ["Own at the cost of rent", "/own-a-studio"], ["Mortgage calculator", "/mortgage-calculator"], ["What's my home worth?", "/sell"], ["Property news", "/news"]]],
            ["Community", [["Roommates", "/roommates"], ["List your place", "/list"], ["Renters looking now", "/wanted"], ["Landlords", "/landlords"], ["Owner manager", "/manager"], ["Advertise / Featured", "/advertise"], ["Free tools", "/tools"], ["Roommate Swipe", "/swipe"], ["Is my rent fair?", "/tools/fair-rent"], ["StayFit", "/stayfit"], ["Win AED 5,000", "/win"], ["Refer & earn", "/refer"], ["Partner brokers", "/partners"], ["Agencies", "/agencies"], ["All areas", "/areas"], ["Guides", "/blog"], ["News", "/news"], ["Map", "/search?view=map"]]],
            ["Home services", [["All services", "/services"], ["Hair salon at home", "/services/hair-salon-at-home"], ["Manicure", "/services/manicure-at-home"], ["Pedicure", "/services/pedicure-at-home"], ["Massage at home", "/services/massage-at-home"], ["Bridal makeup", "/services/bridal-makeup"], ["Spa at home", "/services/spa-at-home"], ["AC service & repair", "/services/ac-maintenance"], ["Plumbing", "/services/plumbing"], ["Electrical", "/services/electrical"], ["Painting", "/services/painting"], ["Home cleaning", "/services/home-cleaning"], ["Deep cleaning", "/services/deep-cleaning"], ["Sofa and mattress cleaning", "/services/sofa-mattress-cleaning"], ["Villa cleaning", "/services/villa-cleaning"], ["Pest control", "/services/pest-control"], ["Movers and packers", "/services/movers"], ["Pickup truck with driver", "/services/pickup-truck-dubai"], ["Movers to Abu Dhabi and Sharjah", "/services/movers-between-emirates"], ["Interior design", "/services/interior-design"], ["Renovation & fit-out", "/services/renovation"], ["Furnishing packages", "/services/furnishing"], ["Holiday home setup", "/services/holiday-home-setup"]]],
            ["Company", [["About", "/about"], ["Careers · we're hiring", "/careers"], ["Shay in ChatGPT & Claude", "/ai"], ["Terms", "/terms"], ["Privacy", "/privacy"], ...WHATSAPP_LINES.map((l) => [`${l.display} · ${l.label}`, `https://wa.me/${l.number}`]), [BRAND.supportEmail, `mailto:${BRAND.supportEmail}`]]],
          ] as [string, [string, string][]][]
        ).map(([title, links]) => (
          <div key={title}>
            <p className="text-[13px] font-bold text-ink">{title}</p>
            <ul className="mt-3 space-y-2">
              {links.map(([label, href]) => (
                <li key={label}>
                  <Link href={href} className="text-[14px] text-muted hover:text-brand">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <PopularSearches />
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-[1240px] flex-col gap-2 px-4 py-6 text-[12px] leading-relaxed text-muted md:flex-row md:justify-between md:px-8">
          <p>
            © {new Date().getFullYear()} {BRAND.name}. A listings marketplace. We are not a government body and do not issue permits. Badges reflect documents listers provide and the checks we run on them.
          </p>
          <p className="shrink-0">Made in the UAE</p>
        </div>
      </div>
    </footer>
    </>
  );
}

/** Crawlable links to the busiest landing pages: the internal-linking backbone for search engines. */
const POPULAR: [string, string][] = [
  ["Bed space in Bur Dubai", "/rent/bed-space/bur-dubai"],
  ["Bed space in Deira", "/rent/bed-space/deira"],
  ["Bed space in Al Barsha", "/rent/bed-space/al-barsha-1"],
  ["Bed space in Karama", "/rent/bed-space/al-karama"],
  ["Partition in Karama", "/rent/partitions/al-karama"],
  ["Partition in Al Barsha", "/rent/partitions/al-barsha-1"],
  ["Partition in Deira", "/rent/partitions/deira"],
  ["Partition in Discovery Gardens", "/rent/partitions/discovery-gardens"],
  ["Room in Al Mankhool", "/rent/rooms/al-mankhool"],
  ["Room in Al Nahda, Sharjah", "/rent/rooms/al-nahda-sharjah"],
  ["Room in JVC", "/rent/rooms/jumeirah-village-circle"],
  ["Studio in International City", "/rent/studios/international-city"],
  ["Studio in Business Bay", "/rent/studios/business-bay"],
  ["Ladies bed spaces", "/rent/bed-space/ladies"],
  ["Executive bed spaces", "/rent/bed-space/executive"],
  ["Bachelor bed spaces", "/rent/bed-space/bachelors"],
  ["All-inclusive partitions", "/rent/partitions/all-inclusive"],
  ["Couple partitions", "/rent/partitions/couples"],
  ["No deposit rooms", "/rent/rooms/no-deposit"],
  ["Bed space near Union metro", "/metro/union"],
  ["Bed space near ADCB metro", "/metro/adcb"],
  ["Rooms near Mall of the Emirates", "/metro/mall-of-the-emirates"],
  ["All metro stations", "/metro"],
  ["Cheapest areas", "/blog/cheapest-areas-to-rent-dubai"],
  ["Cheap bed spaces", "/blog/cheap-bed-space-dubai"],
  ["Dubizzle vs Bayut vs Stayshay", "/blog/dubizzle-vs-bayut-vs-stayshay-rooms"],
];

function PopularSearches() {
  return (
    <div className="border-t border-line">
      <div className="mx-auto max-w-[1240px] px-4 py-8 md:px-8">
        <p className="text-[13px] font-bold text-ink">Popular searches</p>
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
          {POPULAR.map(([label, href]) => (
            <li key={href}>
              <Link href={href} className="text-[13px] text-muted hover:text-brand">
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** Homepage entry to the free tools: quick, playful ways in. */
export function ToolsStrip() {
  const tiles: [string, string, string, string][] = [
    ["/swipe", "Roommate Swipe", "Like, match and message your future flatmate.", "/photos/roommates.jpg"],
    ["/tools/fair-rent", "Is that rent fair?", "Paste any ad. Get a verdict in a second.", "/photos/area-deira.jpg"],
    ["/tools/budget", "Salary to rent", "Slide your salary, see what it rents.", "/photos/studio.jpg"],
    ["/tools/move-in-cost", "Move-in cost", "Deposit, agency, Ejari, DEWA in one total.", "/photos/living.jpg"],
  ];
  return (
    <section className="mx-auto max-w-[1240px] px-4 py-10 md:px-8 md:py-16">
      <p className="eyebrow">Play</p>
      <h2 className="font-display mt-2 text-[30px] leading-[1.08] md:text-[40px]">Free tools</h2>
      <div className="roomie-scroll mt-6 flex gap-3 overflow-x-auto pb-2 md:grid md:grid-cols-4 md:overflow-visible">
        {tiles.map(([href, t, d, img]) => (
          <Link key={href} href={href} className="group relative h-[260px] w-[78%] shrink-0 overflow-hidden rounded-[24px] bg-brand-deep text-white md:w-auto">
            <Image src={img} alt="" fill sizes="(min-width:768px) 25vw, 80vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
            <span className="absolute inset-0 bg-[linear-gradient(180deg,rgb(0_0_0/0)_30%,rgb(9_29_21/0.9)_100%)]" />
            <span className="absolute inset-x-0 bottom-0 p-5">
              <span className="block text-[19px] font-bold">{t}</span>
              <span className="mt-1 block text-[13.5px] text-white/75">{d}</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
