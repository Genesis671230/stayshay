import { Clip } from "@/components/clip";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { CarLine } from "@/components/car-line";
import { Header } from "@/components/header";
import { Footer } from "@/components/sections";
import { MarketplaceProvider } from "@/components/marketplace";
import { JsonLd } from "@/components/json-ld";
import { Faq } from "@/components/seo-blocks";
import { RideBooking } from "@/components/ride-booking";
import { RideHero } from "@/components/rides-ui";
import { AIRPORT_HUB_GUIDE, CAR_LIFT_HUB_GUIDE } from "@/lib/market-facts";
import { FinalCta, GuideSections, Guarantee, MoveBundle, TrustStrip } from "@/components/ride-funnel";
import { StickyRideBar } from "@/components/ride-funnel-client";
import { LIFT_HUBS } from "@/lib/lift-hubs";
import { RP } from "@/lib/ride-photos";
import { PRICE_FLOOR, fromAed, routeFare, type Place } from "@/lib/rides";
import { airportPin } from "@/lib/trips";
import { SITE, breadcrumbLd, faqLd } from "@/lib/seo";
import { FAMILY_META, areaRidePlaces, commuteRows, pickupsTo, ridePath, tripRows, type RideFamily } from "@/lib/area-rides";

/**
 * Hub pages for the three area ride families (/airport-pickup, /car-lift, /car-service). Each lists every area page
 * with its starting price, grouped by emirate, so people, search engines and AI assistants land on one page per
 * intent instead of a 404, and every area page gets a parent that links to it.
 */

const wrap = "mx-auto max-w-[1180px] px-4 md:px-8";
const EMIRATE_ORDER = ["Dubai", "Sharjah", "Ajman", "Abu Dhabi", "Ras Al Khaimah", "Umm Al Quwain", "Fujairah"];

type Hub = { title: string; description: string; h1: string; eyebrow: string; answer: string; photo: string; points: string[]; faq: [string, string][]; wa: string; cardPhoto: (p: Place) => string };

function fromPrice(f: RideFamily, p: Place): number {
  if (f === "airport-pickup") {
    const ups = pickupsTo(p).filter((r) => !r.from.key.startsWith("dxb-t"));
    return ups.length ? Math.min(...ups.map((r) => routeFare(r))) : PRICE_FLOOR;
  }
  if (f === "car-lift") {
    const rows = commuteRows(p);
    return rows.length ? Math.min(...rows.map((r) => r.low)) : 450;
  }
  const t = tripRows(p);
  return t.length ? Math.min(...t.map((r) => r.sedan)) : PRICE_FLOOR;
}

const HUBS: Record<RideFamily, Hub> = {
  "airport-pickup": {
    title: `Airport pick-up in Dubai and the UAE from AED ${PRICE_FLOOR}`,
    description: "Private pick-up from DXB, DWC, SHJ or AUH to your building. The driver waits in arrivals with your name, tracks your flight, and tolls are included.",
    h1: "Airport pick-up to any area in the UAE",
    eyebrow: "Airport pick-up",
    answer: `Book a private car from Dubai (DXB), Al Maktoum (DWC), Sharjah (SHJ) or Abu Dhabi (AUH) airport straight to your building. Pick-ups start from AED ${PRICE_FLOOR}; we confirm the final price on WhatsApp before you land, with Salik, parking and 60 minutes of waiting included.`,
    photo: RP.terminal,
    points: ["Driver in arrivals with your name", "Flight tracking, 60 min free wait", "Any group size, just tell us", "Price before you fly"],
    faq: [
      ["How much is an airport pick-up in Dubai?", `Private pick-ups start from AED ${PRICE_FLOOR}. The starting price for your area is listed below; we confirm the final price on WhatsApp before you fly.`],
      ["Where does the driver meet me?", "In the arrivals hall after customs, holding a sign with your name. Send the flight number and the driver tracks delays."],
      ["Can I book for a late-night arrival?", "Yes. A booked car costs the same at 3am as at noon, and the driver waits if immigration is slow."],
    ],
    wa: "Hi Stayshay, I need an airport pick-up. Flight, date and area: ",
    cardPhoto: (p) => (p.emirate === "Abu Dhabi" ? RP.auhArrivals : p.emirate === "Sharjah" || p.emirate === "Ajman" ? RP.nightArrival : RP.terminal),
  },
  "car-lift": {
    title: "Monthly car lift in Dubai and Sharjah from AED 450",
    description: "Monthly pick and drop to work from every area in Dubai, Sharjah, Ajman and Abu Dhabi. Same driver, same time, licensed operators.",
    h1: "Monthly car lift to work, from any area",
    eyebrow: "Monthly car lift",
    answer: "A car lift is a seat in a licensed shared car or van that picks you up at the same time every working day and brings you home. The monthly quote depends on the distance and your hours, and follows once you book. Pick your area below for its roads, drive times and pick-up points.",
    photo: RP.commute,
    points: ["Same driver, same time", "Licensed transport operators", "Shared seat or private car", "One simple monthly payment"],
    faq: [
      ["How much is a monthly car lift in Dubai?", "Shared seats start from AED 450 a month for short routes inside Dubai, and from AED 550 a month for Sharjah to Dubai. Your exact monthly price depends on pick-up, office and hours."],
      ["Is a car lift legal in the UAE?", "Only with a licensed operator. Carrying paying passengers in a private car is illegal, so Stayshay works only with licensed transport companies."],
      ["Can I start next week?", "Usually yes. Send your building, office and hours; most routes start within a few working days."],
    ],
    wa: "Hi Stayshay, I need a monthly car lift. My area, office and hours: ",
    cardPhoto: (p) => (p.emirate === "Sharjah" || p.emirate === "Ajman" ? RP.sharjahCommute : p.metro ? RP.metroPickup : RP.commute),
  },
  "car-service": {
    title: `Car with driver in Dubai from AED ${PRICE_FLOOR}, hourly or full day`,
    description: "Hire a car with a driver in Dubai, Sharjah or Abu Dhabi by the hour, the day or the trip, for viewings, shopping, family days and office runs.",
    h1: "Car with driver, in every area",
    eyebrow: "Car with driver",
    answer: `Hire a private car with a professional driver by the hour (3-hour minimum), the full day or the trip. Prices start from AED ${PRICE_FLOOR}, with Salik included and the driver's details on WhatsApp before pick-up. Choose your area for trip prices and times.`,
    photo: RP.chauffeur,
    points: ["Hourly, full day or per trip", "Any group size, just tell us", "Driver details before pick-up", "Salik included"],
    faq: [
      ["How much is a car with driver in Dubai?", `From AED ${PRICE_FLOOR} an hour with a 3-hour minimum, or from AED 450 for a full day in a sedan. One-way trips are priced per route; each area page lists its starting prices.`],
      ["Can the driver wait while I view rooms?", "Yes. Many newcomers book an afternoon to view three or four rooms with the same driver."],
      ["Do you have child seats?", "Yes, on request at no extra charge."],
    ],
    wa: "Hi Stayshay, I need a car with driver. Area, date and hours: ",
    cardPhoto: (p) => (p.metro ? RP.metroPickup : RP.doorPickup),
  },
};

export function rideHubMetadata(f: RideFamily): Metadata {
  const h = HUBS[f];
  return { title: h.title, description: h.description, alternates: { canonical: `/${f}` }, openGraph: { title: h.title, description: h.description, images: [h.photo] } };
}

export function RideFamilyHub({ f }: { f: RideFamily }) {
  const h = HUBS[f];
  const m = FAMILY_META[f];
  const places = areaRidePlaces().map((p) => ({ p, from: fromPrice(f, p) }));
  const groups = EMIRATE_ORDER.map((e) => ({ e, list: places.filter((x) => x.p.emirate === e).sort((a, b) => a.from - b.from || a.p.short.localeCompare(b.p.short)) })).filter((g) => g.list.length);
  // Areas with the most demand on Stayshay first (search console + leads), then the cheapest.
  const POPULAR = ["deira", "al-karama", "international-city", "bur-dubai", "jvc", "al-nahda-sharjah", "business-bay", "dubai-marina", "al-qusais", "jlt"];
  const featured = [...places].sort((a, b) => (POPULAR.indexOf(a.p.area ?? "") + 1 || 99) - (POPULAR.indexOf(b.p.area ?? "") + 1 || 99) || a.from - b.from).slice(0, 6);
  const others = (["airport-pickup", "car-lift", "car-service"] as RideFamily[]).filter((x) => x !== f);

  return (
    <MarketplaceProvider>
      <JsonLd
        data={[
          faqLd(h.faq),
          breadcrumbLd([["Home", "/"], ["Rides", "/rides"], [m.label, `/${f}`]]),
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: h.h1,
            itemListElement: places.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: `${m.label}: ${x.p.name}`, url: `${SITE}${ridePath(f, x.p)}` })),
          },
        ]}
      />
      <Header tone="photo" />
      <main className="bg-[#f7faf8]">
        <RideHero eyebrow={h.eyebrow} h1={h.h1} answer={h.answer} photo={h.photo} points={h.points}>
          {f === "airport-pickup" ? (
            <RideBooking mode="transfer" from={airportPin("dxb")} />
          ) : f === "car-lift" ? (
            <RideBooking mode="monthly" what="Monthly car lift" city="UAE" />
          ) : (
            <RideBooking mode="rental" what="Car with driver" city="UAE" driver />
          )}
        </RideHero>
        {f === "car-lift" ? <Clip name="morning" wide="commute" title="Same driver. Same time." text="Tell us your home, your work and your hours. We look for a car on your route." /> : null}
        <CarLine />
        <TrustStrip />

        <section className={`${wrap} py-14`} data-track-section={`hub_${f}_featured`}>
          <p className="text-[12.5px] font-extrabold uppercase tracking-[0.14em] text-[#e0431f]">Most booked</p>
          <h2 className="font-display mt-2 text-[26px] leading-[1.1] md:text-[36px]">Popular areas</h2>
          <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-3">
            {featured.map(({ p, from }) => (
              <Link key={p.key} href={ridePath(f, p)} className="group flex flex-col overflow-hidden rounded-[18px] bg-white ring-1 ring-line transition hover:ring-brand/30 hover:shadow-[0_14px_30px_-18px_rgb(0_0_0/0.35)] active:scale-[.98]">
                <span className="relative block aspect-[16/10] overflow-hidden bg-[#eef2ef]">
                  <Image src={h.cardPhoto(p)} alt={`${m.label} in ${p.name}`} fill sizes="(min-width: 1024px) 360px, 50vw" className="object-cover transition duration-500 group-hover:scale-[1.04]" />
                </span>
                <span className="p-3 md:p-4">
                  <span className="block text-[14px] font-semibold text-ink group-hover:text-brand md:text-[15px]">{p.short}</span>
                  <span className="block text-[12px] text-muted md:text-[12.5px]">
                    {p.emirate}{f === "car-lift" ? "" : ` · ${fromAed(from)}`}
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className={`${wrap} pb-14`} data-track-section={`hub_${f}_areas`}>
          <h2 className="font-display text-[26px] leading-[1.1] md:text-[36px]">{f === "car-lift" ? `All ${places.length} areas` : `All ${places.length} areas, starting prices`}</h2>
          <p className="mt-2 text-[15px] text-muted">{f === "car-lift" ? "Tap an area for its roads, drive times and where the car meets you." : "Starting prices before your exact quote. Tap an area for routes, times and the full guide."}</p>
          <div className="mt-6 space-y-8">
            {groups.map((g) => (
              <div key={g.e}>
                <h3 className="text-[18px] font-bold">{g.e}</h3>
                <ul className="mt-2 grid grid-cols-1 gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
                  {g.list.map(({ p, from }) => (
                    <li key={p.key} className="border-b border-line/70">
                      <Link href={ridePath(f, p)} className="flex items-center justify-between gap-3 py-2.5 text-[14px] text-ink-2 hover:text-brand">
                        <span className="truncate">{p.short}</span>
                        {f !== "car-lift" && <span className="font-figure shrink-0 font-semibold tabular-nums text-ink">{fromAed(from)}</span>}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {f === "car-lift" && (
          <section className={`${wrap} pb-14`}>
            <h2 className="font-display text-[24px] md:text-[30px]">Where do you work?</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {LIFT_HUBS.map((x) => <Link key={x.slug} href={`/car-lift/to/${x.slug}`} className="inline-flex min-h-11 items-center rounded-[12px] border border-line bg-white px-4 text-[14px] font-semibold hover:border-brand">Car lift to {x.name}</Link>)}
            </div>
          </section>
        )}

        <section className={`${wrap} pb-14`}>
          <div className="grid gap-3 sm:grid-cols-2">
            {others.map((o) => (
              <Link key={o} href={`/${o}`} className="group relative flex h-[150px] items-end overflow-hidden rounded-[20px] p-5 text-white">
                <Image src={HUBS[o].photo} alt={HUBS[o].h1} fill sizes="(min-width: 640px) 50vw, 100vw" className="object-cover transition duration-500 group-hover:scale-[1.04]" />
                <span className="absolute inset-0 bg-gradient-to-t from-black/75 to-black/10" />
                <span className="relative">
                  <span className="block text-[12px] font-bold uppercase tracking-[0.12em] text-white/80">{FAMILY_META[o].label}</span>
                  <span className="block text-[18px] font-bold">{HUBS[o].h1}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>

        {f !== "car-service" && <GuideSections title={f === "car-lift" ? "Before you pay for a car lift" : "Landing here: what to know"} blocks={f === "car-lift" ? CAR_LIFT_HUB_GUIDE : AIRPORT_HUB_GUIDE} />}
        <Guarantee />
        <MoveBundle />
        <section className="mx-auto max-w-[860px] px-4 pb-16 md:px-8">
          <Faq faq={h.faq} />
        </section>
        <FinalCta title={`${h.h1}, sorted.`} sub="An estimate now, the final price on WhatsApp, a professional driver and a real person on WhatsApp." wa={h.wa} photo={h.photo} />
        <StickyRideBar label={m.label} price={f === "car-lift" ? "Your monthly quote follows once you book" : `from AED ${PRICE_FLOOR}`} wa={h.wa} />
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
