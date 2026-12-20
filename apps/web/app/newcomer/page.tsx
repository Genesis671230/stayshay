import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { fromPriceByType } from "@stayshay/core/src/client.ts";
import { Header } from "@/components/header";
import { Footer } from "@/components/sections";
import { MarketplaceProvider } from "@/components/marketplace";
import { JsonLd } from "@/components/json-ld";
import { Faq } from "@/components/seo-blocks";
import { WaButton } from "@/components/wa-button";
import { QuickStart } from "@/components/quick-start";
import { getAllListings } from "@/lib/store";
import { ROUTE_BY_SLUG, routeFare } from "@/lib/rides";
import { SITE, breadcrumbLd, faqLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

const PATH = "/newcomer";
export const metadata: Metadata = {
  title: "Moving to Dubai? Room + airport pick-up + ride to work, sorted on one WhatsApp",
  description: "New to Dubai: get a bed space, room or studio, a fixed-price airport pick-up and a monthly ride to work in one go. No commission, free bed space reservation, a real person on WhatsApp.",
  alternates: { canonical: PATH },
  openGraph: { images: ["/visuals/gen/chauffeur-arrivals.webp"] },
};

const aed = (n: number) => `AED ${n.toLocaleString("en-US")}`;
const ic = (k: string) => `/visuals/icons/${k}.webp`;

const WEEK: [string, string][] = [
  ["Day 1: land and sleep", "Your driver meets you in arrivals with your name and drives you to the room you reserved. No taxi queue, no haggling, no fare surprises at midnight."],
  ["Day 1–2: a UAE SIM", "Buy a prepaid SIM (du, e& or Virgin) at the airport or any mall with your passport. You need a UAE number for WhatsApp, banking and deliveries."],
  ["Day 2–3: a Nol card", "Get a Nol card at any metro station for the metro, buses and trams. Red Line and Green Line stations are where the best-value rooms are."],
  ["Week 1: view in person", "Use your first week to view the next place in person if you booked short. Never pay a deposit for a place you haven't seen."],
  ["Week 1–2: the commute", "If your office is far from where rooms are cheap, a monthly pick & drop seat usually costs less than daily taxis and frees you from parking and Salik."],
  ["Week 2+: settle", "Once your visa and Emirates ID are done, open a bank account and move to a longer stay or your own studio when you're ready."],
];

const FAQ: [string, string][] = [
  ["What is the cheapest way to arrive and live in Dubai?", "Book a bed space before you land (reservation is free on Stayshay), take a fixed-price airport pick-up straight to it, and use the metro or a shared monthly ride to work. Bed spaces are the cheapest monthly option in Dubai."],
  ["Can I book a room in Dubai before I arrive?", "Yes. Reserve on Stayshay before you fly: bed spaces are free to reserve, partitions and rooms cost AED 200 and studios 10% of one month's rent, all refunded if the place isn't as described. Do a video viewing on WhatsApp first."],
  ["How much is an airport pick-up from DXB to my room?", "You get one fixed price before you fly, set by area and car, with flight tracking and the driver waiting in arrivals. The price depends on the area; each route page shows the starting price."],
  ["Do you charge commission?", "No. Stayshay charges renters AED 0 commission. The only payment before moving in is the small reservation fee where it applies, which counts toward your stay."],
  ["Is shared housing legal in Dubai?", "Yes, with a Dubai Municipality permit, under Law No. 4 of 2026. Read our guide to the six things to check before paying for a bed space or shared room."],
];

export default async function Page() {
  const all = await getAllListings().catch(() => []);
  const from = fromPriceByType(all);
  const dxb = ROUTE_BY_SLUG.get("dxb-airport-to-deira") ?? ROUTE_BY_SLUG.get("dxb-airport-to-marina");
  const pick = dxb ? routeFare(dxb) : 120;
  const pickLux = dxb ? routeFare(dxb, "luxury") : 320;

  const tiers = [
    {
      name: "Starter",
      tag: "Most popular",
      icon: "bed",
      who: "Arriving on a budget, job-hunting or starting a new job",
      price: from.bed_space ? `${aed(from.bed_space)}/mo` : "Lowest rents",
      items: [`Bed space${from.bed_space ? ` from ${aed(from.bed_space)}/month` : ""}, reservation free`, `DXB pick-up in a sedan from ${aed(pick)}`, "Metro and Nol card guide for your area", "Patricia on WhatsApp for your first week"],
      wa: "Hi Patricia, I'm moving to Dubai. I'd like the Starter bundle: a bed space + airport pick-up. Arrival date: ",
      dark: false,
    },
    {
      name: "Private",
      tag: "Your own door",
      icon: "sofa",
      who: "Working professionals who want privacy without studio rent",
      price: from.partition || from.room ? `${aed(Math.min(from.partition ?? Infinity, from.room ?? Infinity))}/mo` : "Private space",
      items: ["Partition or private room, reservation AED 200 (refundable)", `DXB pick-up from ${aed(pick)}`, "Monthly pick & drop to your office, same driver", "Viewing by video before you fly"],
      wa: "Hi Patricia, I'm moving to Dubai. I'd like the Private bundle: a room or partition + airport pick-up + monthly ride to work. Office area: ",
      dark: false,
    },
    {
      name: "Land-ready",
      tag: "Premium",
      icon: "key",
      who: "Executives, families and relocations who want it done",
      price: from.studio ? `${aed(from.studio)}/mo` : "Furnished studios",
      items: ["Furnished studio or 1BR, all bills shown upfront", `Luxury car pick-up (S-Class or similar) from ${aed(pickLux)}`, "Chauffeur or monthly car rental on request", "One person handling it all, one invoice"],
      wa: "Hi Patricia, I'm relocating to Dubai and want the Land-ready bundle: furnished studio + luxury airport pick-up. Dates and budget: ",
      dark: true,
    },
  ];

  const service = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Stayshay new-to-Dubai bundle",
    serviceType: "Relocation: monthly room, airport transfer and commute",
    areaServed: ["Dubai", "Sharjah", "Abu Dhabi", "Ajman"],
    provider: { "@type": "Organization", name: "Stayshay", url: SITE },
    url: `${SITE}${PATH}`,
    offers: tiers.map((t) => ({ "@type": "Offer", name: `${t.name} bundle`, description: t.items.join("; "), priceCurrency: "AED" })),
  };

  return (
    <MarketplaceProvider>
      <JsonLd data={[service, faqLd(FAQ), breadcrumbLd([["Home", "/"], ["New to Dubai", PATH]])]} />
      <Header />
      <main className="bg-[#f7faf8]">
        <section className="px-2 pt-2 md:px-4 md:pt-3">
          <div className="relative overflow-hidden rounded-[28px] bg-[#06190f] text-white">
            <Image src="/visuals/gen/chauffeur-arrivals.webp" alt="A driver waiting in the arrivals hall with a name board" fill priority sizes="100vw" className="object-cover object-[70%_30%] opacity-55" />
            <div className="absolute inset-0 bg-[linear-gradient(90deg,#06190f_35%,rgb(6_25_15/0.35))]" />
            <div className="relative mx-auto max-w-[1180px] px-5 py-16 md:px-10 md:py-24">
              <p className="inline-flex items-center gap-2 rounded-full bg-[#ff5a36] px-3 py-1 text-[11.5px] font-extrabold uppercase tracking-[0.12em]">New to Dubai</p>
              <h1 className="font-display mt-4 max-w-[640px] text-[38px] leading-[1.04] md:text-[60px]">Land with a bed, a driver and a person who answers.</h1>
              <p className="mt-4 max-w-[560px] text-[17px] leading-relaxed text-white/85">
                Your room reserved before you fly, a fixed-price pick-up waiting in arrivals, and a monthly ride to work if you need one. One WhatsApp, AED 0 commission, bed spaces free to reserve.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <WaButton text="Hi Patricia, I'm moving to Dubai. Arrival date, budget and office area: " kind="help" label="newcomer_hero" className="inline-flex h-13 items-center rounded-full bg-[#25d366] px-7 py-3.5 text-[16px] font-bold text-white shadow-lg">
                  Plan my move on WhatsApp
                </WaButton>
                <Link href="/move-in" className="inline-flex items-center rounded-full bg-[#ff5a36] px-6 py-3.5 text-[15px] font-bold text-white hover:brightness-105">
                  Have us find it in 24h
                </Link>
                <a href="#bundles" className="inline-flex items-center rounded-full bg-white/10 px-6 py-3.5 text-[15px] font-semibold ring-1 ring-white/30 hover:bg-white/20">
                  See the 3 bundles
                </a>
              </div>
              <p className="mt-5 text-[13px] text-white/60">Pick-ups from {aed(pick)} · bed spaces from {from.bed_space ? aed(from.bed_space) : "the lowest rents"} a month · no commission</p>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1180px] px-4 py-14 md:px-8">
          <p className="text-[12.5px] font-extrabold uppercase tracking-[0.14em] text-[#e0431f]">The problem</p>
          <h2 className="font-display mt-2 text-[30px] leading-[1.08] md:text-[42px]">Your first week in Dubai is where people lose money.</h2>
          <div className="mt-6 grid gap-3 md:grid-cols-3">
            {[
              ["Fake or bait listings", "Deposits paid on WhatsApp to people who don't own the room. We review every listing and you view before paying."],
              ["Airport taxi surprises", "Long queues and meters at midnight. Ours is a fixed price agreed before you fly."],
              ["Rooms far from work", "Cheap rent, then AED 50 a day in taxis. We match the room to your commute, or add a monthly ride."],
            ].map(([t, d]) => (
              <div key={t} className="rounded-[22px] bg-white p-5 ring-1 ring-line">
                <p className="text-[17px] font-bold text-ink">{t}</p>
                <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink-2">{d}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="bundles" className="scroll-mt-24 mx-auto max-w-[1180px] px-4 pb-14 md:px-8">
          <p className="text-[12.5px] font-extrabold uppercase tracking-[0.14em] text-[#e0431f]">Pick your bundle</p>
          <h2 className="font-display mt-2 text-[30px] leading-[1.08] md:text-[42px]">From the cheapest bed to a furnished studio.</h2>
          <div className="mt-7 grid gap-4 lg:grid-cols-3">
            {tiers.map((t) => (
              <div key={t.name} className={`flex flex-col rounded-[26px] p-6 ring-1 ${t.dark ? "bg-[#0b0b0c] text-white ring-[#e9cf98]/30" : "bg-white ring-line"}`}>
                <div className="flex items-start justify-between gap-3">
                  <Image src={ic(t.icon)} alt="" width={88} height={88} className={`size-20 rounded-2xl object-contain ${t.dark ? "bg-white" : ""}`} />
                  <span className={`rounded-full px-3 py-1 text-[11.5px] font-extrabold uppercase tracking-[0.1em] ${t.dark ? "bg-[#e9cf98] text-[#0b0b0c]" : "bg-mint text-brand"}`}>{t.tag}</span>
                </div>
                <p className="font-display mt-4 text-[28px]">{t.name}</p>
                <p className={`mt-1 text-[14px] ${t.dark ? "text-white/70" : "text-muted"}`}>{t.who}</p>
                <p className={`mt-4 text-[13px] font-semibold ${t.dark ? "text-[#e9cf98]" : "text-brand"}`}>Rooms from</p>
                <p className="text-[30px] font-extrabold tracking-[-0.02em]">{t.price}</p>
                <ul className="mt-4 flex-1 space-y-2.5">
                  {t.items.map((i) => (
                    <li key={i} className={`flex gap-2.5 text-[14.5px] leading-snug ${t.dark ? "text-white/85" : "text-ink-2"}`}>
                      <span className={t.dark ? "text-[#e9cf98]" : "text-brand"}>✓</span>
                      {i}
                    </li>
                  ))}
                </ul>
                <WaButton text={t.wa} kind="help" label={`newcomer_${t.name.toLowerCase()}`} className={`mt-6 inline-flex h-12 items-center justify-center rounded-full text-[15px] font-bold ${t.dark ? "bg-[#e9cf98] text-[#0b0b0c]" : "bg-brand text-white"}`}>
                  Get the {t.name} bundle
                </WaButton>
              </div>
            ))}
          </div>
          <div className="mt-5 flex flex-col gap-3 rounded-[22px] bg-[#fff1ec] p-5 ring-1 ring-[#ffd9cf] md:flex-row md:items-center">
            <p className="flex-1 text-[15px] text-ink-2"><b className="text-ink">Don&apos;t want to search at all?</b> Move-in Match: a person shortlists checked places in 24 hours, books viewings and checks the contract. No place, no fee.</p>
            <Link href="/move-in" className="inline-flex h-11 shrink-0 items-center justify-center rounded-full bg-[#ff5a36] px-5 text-[14.5px] font-bold text-white">Start my search</Link>
          </div>
          <p className="mt-4 text-[13px] text-muted">Rents are live &quot;from&quot; prices on Stayshay today. Rides are fixed per route and car; see <Link href="/transfers" className="underline">all routes</Link>.</p>
        </section>

        <section className="mx-auto grid max-w-[1180px] gap-8 px-4 pb-14 md:px-8 lg:grid-cols-2 lg:items-center">
          <div className="relative aspect-[16/10] overflow-hidden rounded-[26px]">
            <Image src="/visuals/gen/office-commute.webp" alt="Commuters getting into a car for their morning ride to work" fill sizes="(min-width:1024px) 560px, 100vw" className="object-cover" />
          </div>
          <div>
            <p className="text-[12.5px] font-extrabold uppercase tracking-[0.14em] text-[#e0431f]">The trick most people miss</p>
            <h2 className="font-display mt-2 text-[30px] leading-[1.08] md:text-[40px]">Cheap room + monthly ride beats a pricey room near the office.</h2>
            <p className="mt-4 text-[15.5px] leading-relaxed text-ink-2">
              A bed space or partition in Deira, Karama or Sharjah plus a shared monthly pick &amp; drop seat (starting from AED 450) often costs less than a room next to a Business Bay or Media City office. Tell us both addresses and we&apos;ll price both options.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/car-rental/monthly-transport-dubai" className="inline-flex h-12 items-center rounded-full bg-brand px-6 text-[15px] font-bold text-white">Monthly pick &amp; drop</Link>
              <Link href="/car-rental/sharjah-to-dubai-monthly-transport" className="inline-flex h-12 items-center rounded-full bg-white px-6 text-[15px] font-semibold text-ink ring-1 ring-line">Sharjah to Dubai</Link>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1180px] px-4 pb-14 md:px-8">
          <p className="text-[12.5px] font-extrabold uppercase tracking-[0.14em] text-[#e0431f]">Your first two weeks</p>
          <h2 className="font-display mt-2 text-[30px] leading-[1.08] md:text-[42px]">What to do, in order.</h2>
          <ol className="mt-6 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {WEEK.map(([t, d], i) => (
              <li key={t} className="rounded-[22px] bg-white p-5 ring-1 ring-line">
                <p className="text-[13px] font-extrabold text-[#e0431f]">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-1 text-[17px] font-bold text-ink">{t}</h3>
                <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink-2">{d}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mx-auto max-w-[1180px] px-4 pb-6 md:px-8">
          <div className="flex flex-col gap-5 rounded-[26px] bg-brand p-6 text-white md:flex-row md:items-center md:p-8">
            <Image src={ic("verified")} alt="" width={96} height={96} className="size-20 shrink-0 rounded-2xl bg-white p-1" />
            <div className="flex-1">
              <p className="font-display text-[26px] leading-tight">Bed spaces need a permit since the 2026 law.</p>
              <p className="mt-1 text-[14.5px] text-white/80">Six things to check before you pay for a bed space or shared room in Dubai.</p>
            </div>
            <Link href="/guides/shared-housing-law-dubai" className="inline-flex h-12 shrink-0 items-center rounded-full bg-white px-6 text-[15px] font-bold text-brand">Read the guide</Link>
          </div>
        </section>

        <QuickStart eyebrow="Or go straight to" title="Everything else for your move" />

        <section className="mx-auto max-w-[820px] px-4 py-14 md:px-8">
          <Faq faq={FAQ} />
        </section>
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
