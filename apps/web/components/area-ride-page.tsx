import { liftBrief } from "@/lib/car-lift-briefs";
import { LIFT_HUBS } from "@/lib/lift-hubs";
import Link from "next/link";
import type { Metadata } from "next";
import { LivingIn } from "@/components/area-data";
import { AskCard } from "@/components/ask-card";
import { Asked, Fact, PhotoHero, Section, WaLine } from "@/components/blocks";
import { CarLine } from "@/components/car-line";
import { Header } from "@/components/header";
import { Footer } from "@/components/sections";
import { MarketplaceProvider } from "@/components/marketplace";
import { JsonLd } from "@/components/json-ld";
import { Faq } from "@/components/seo-blocks";
import { RideBooking } from "@/components/ride-booking";
import { RideHero, RideSteps, RouteCard } from "@/components/rides-ui";
import { FinalCta, GuideSections, Guarantee, MoveBundle, TrustStrip } from "@/components/ride-funnel";
import { StickyRideBar } from "@/components/ride-funnel-client";
import { Icon } from "@/components/ui";
import { RP } from "@/lib/ride-photos";
import { drive } from "@/lib/geo";
import { PLACES, fromAed, fromOffer, pointOf, routeFare, spotFor, type Place } from "@/lib/rides";
import { airportPin } from "@/lib/trips";
import { SITE, breadcrumbLd, faqLd, clip } from "@/lib/seo";
import {
  FAMILY_META,
  HOURLY,
  RIDE_FAMILIES,
  commuteRows,
  dropoffsFrom,
  familyFaq,
  liftAnswer,
  liftGuide,
  nearbyPlaces,
  pickupAnswer,
  pickupGuide,
  pickupsTo,
  ridePath,
  serviceAnswer,
  serviceGuide,
  tripRows,
  type RideFamily,
} from "@/lib/area-rides";

const wrap = "mx-auto max-w-[1180px] px-4 md:px-8";
const aed = (n: number) => `AED ${n.toLocaleString("en")}`;

export function areaRideMetadata(f: RideFamily, p: Place): Metadata {
  const m = FAMILY_META[f];
  const brief = f === "car-lift" ? liftBrief(p.area) : undefined;
  const description = clip(brief?.lead ?? (f === "airport-pickup" ? pickupAnswer(p) : f === "car-lift" ? liftAnswer(p) : serviceAnswer(p)));
  return {
    title: m.title(p),
    description,
    alternates: { canonical: ridePath(f, p) },
    openGraph: { title: m.title(p), description, images: [photoFor(f, p)] },
  };
}

function photoFor(f: RideFamily, p: Place): string {
  if (f === "car-lift") return p.emirate === "Sharjah" || p.emirate === "Ajman" ? RP.sharjahCommute : RP.commute;
  if (f === "car-service") return p.metro ? RP.metroPickup : RP.doorPickup;
  return p.emirate === "Abu Dhabi" ? RP.auhArrivals : RP.terminal;
}

/** A clean, ruled table: the "spec sheet" look used across ride pages. */
function SpecTable({ head, rows }: { head: string[]; rows: (string | React.ReactNode)[][] }) {
  return (
    <div className="overflow-x-auto rounded-[18px] bg-white ring-1 ring-line">
      <table className="w-full min-w-[560px] text-left text-[14px]">
        <thead>
          <tr className="border-b border-line text-[11.5px] font-bold uppercase tracking-[0.1em] text-muted">
            {head.map((h, i) => (
              <th key={h} className={`px-4 py-3 ${i ? "text-right" : ""}`}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="font-figure">
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-line/70 last:border-0">
              {r.map((c, j) => (
                <td key={j} className={`px-4 py-3 ${j ? "text-right tabular-nums" : "font-semibold text-ink"}`}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function AreaRidePage({ f, p }: { f: RideFamily; p: Place }) {
  const m = FAMILY_META[f];
  const faq = familyFaq(f, p);
  if (f === "car-lift") return <AreaLift p={p} faq={faq} path={ridePath(f, p)} />;
  const ups = pickupsTo(p);
  const fromDxb = ups.find((r) => r.from.key === "dxb");
  const downs = dropoffsFrom(p);
  const trips = f === "car-service" ? tripRows(p) : [];
  const answer = f === "airport-pickup" ? pickupAnswer(p) : serviceAnswer(p);
  const guide = f === "airport-pickup" ? pickupGuide(p) : serviceGuide(p);
  const from = Math.min(...(f === "airport-pickup" ? ups.map((r) => routeFare(r)) : trips.map((r) => r.sedan)));
  const wa =
    f === "airport-pickup"
      ? `Hi Stayshay, I need an airport pick-up to ${p.short}. Flight and date: `
      : `Hi Stayshay, I need a car with driver in ${p.short}. Date and hours: `;
  const path = ridePath(f, p);
  const offers =
    f === "airport-pickup"
      ? ups.map((r) => fromOffer(`${r.from.short} to ${p.short}, sedan`, routeFare(r), { url: `${SITE}/transfers/${r.slug}` }))
      : trips.map((r) => fromOffer(`${p.short} to ${r.to.short}, sedan with driver`, r.sedan));

  return (
    <MarketplaceProvider>
      <JsonLd
        data={[
          faqLd(faq),
          breadcrumbLd([["Home", "/"], ["Rides", "/rides"], [m.label, `/${f}`], [p.short, path]]),
          {
            "@context": "https://schema.org",
            "@type": "TaxiService",
            serviceType: m.label,
            name: m.h1(p),
            url: `${SITE}${path}`,
            areaServed: { "@type": "Place", name: p.name, address: { "@type": "PostalAddress", addressLocality: p.short, addressRegion: p.emirate, addressCountry: "AE" } },
            provider: { "@type": "Organization", name: "Stayshay", url: SITE },
            offers,
          },
        ]}
      />
      <Header tone="photo" />
      <main className="bg-[#f7faf8]">
        <RideHero
          eyebrow={m.eyebrow}
          h1={m.h1(p)}
          answer={answer}
          photo={photoFor(f, p)}
          points={f === "car-service" ? ["Hourly or full day", "Driver waits for you", "Salik included", "Pay cash or card"] : undefined}
        >
          {f === "car-service" ? (
            <RideBooking mode="rental" what={`Car with driver in ${p.short}`} city={p.emirate} area={p.name} driver />
          ) : (
            <RideBooking mode="transfer" from={airportPin("dxb")} to={spotFor(p)} />
          )}
        </RideHero>
        <CarLine />
        <TrustStrip />

        <section className={`${wrap} pt-14`}>
          <p className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-muted">
            Prices · {p.short} · updated {new Date().toLocaleDateString("en-GB", { month: "long", year: "numeric" })}
          </p>
          <h2 className="font-display mt-2 text-[26px] md:text-[36px]">
            {f === "airport-pickup" ? `Every airport to ${p.short}` : `Trips from ${p.short}`}
          </h2>
          <p className="mt-2 text-[15px] text-muted">Starting from {aed(from)}. We confirm the final price before you book, tolls included.</p>
          <div className="mt-6">
            {f === "airport-pickup" && (
              <SpecTable
                head={["Airport", "Distance", "Time", "From", "Group of 7", ""]}
                rows={ups.map((r) => [r.from.short, `${r.km} km`, `${r.minutes} min`, fromAed(routeFare(r)), fromAed(routeFare(r, "van")), <Link key="l" href={`/transfers/${r.slug}`} className="font-sans font-semibold text-brand">Book →</Link>])}
              />
            )}
            {f === "car-service" && (
              <SpecTable
                head={["To", "Distance", "Time", "From", "Group of 7"]}
                rows={trips.map((r) => [r.href ? <Link key="l" href={r.href} className="text-brand">{r.to.short}</Link> : r.to.short, `${r.km} km`, `${r.minutes} min`, fromAed(r.sedan), fromAed(r.van)])}
              />
            )}
          </div>
          {f === "car-service" && (
            <div className="mt-6">
              <SpecTable head={["By the hour or day", "Price"]} rows={HOURLY} />
            </div>
          )}
          <p className="mt-3 text-[12.5px] text-muted">
            Distances are road estimates. We confirm the final price on WhatsApp before the ride.
          </p>
        </section>

        {f === "airport-pickup" && downs.length > 0 && (
          <section className={`${wrap} pt-12`}>
            <h2 className="font-display text-[24px] md:text-[30px]">Flying out? {p.short} to the airport</h2>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {downs.slice(0, 8).map((r) => (
                <RouteCard key={r.slug} r={r} />
              ))}
            </div>
          </section>
        )}

        <section className={`${wrap} pt-14`}>
          <h2 className="font-display text-[26px] md:text-[34px]">Booked in 30 seconds</h2>
          <div className="mt-6">
            <RideSteps />
          </div>
        </section>
        <Guarantee />
        <GuideSections title={`${m.label} in ${p.short}: the guide`} blocks={guide} />
        <MoveBundle areaSlug={p.area} areaName={p.short} />

        <section className={`${wrap} pb-12`}>
          <h2 className="font-display text-[22px] md:text-[28px]">More for {p.short}</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {RIDE_FAMILIES.filter((x) => x !== f).map((x) => (
              <Link key={x} href={ridePath(x, p)} className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white px-4 text-[14px] font-semibold text-ink ring-1 ring-line hover:text-brand">
                <Icon name="car" size={14} /> {FAMILY_META[x].label} in {p.short}
              </Link>
            ))}
            <Link href={`/areas/${p.area}`} className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white px-4 text-[14px] font-semibold text-ink ring-1 ring-line hover:text-brand">
              <Icon name="bed" size={14} /> Rooms in {p.short}
            </Link>
          </div>
          <h2 className="font-display mt-10 text-[22px] md:text-[28px]">
            {m.label} near {p.short}
          </h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {nearbyPlaces(p).map((x) => (
              <Link key={x.key} href={ridePath(f, x)} className="inline-flex h-9 items-center rounded-full bg-surface px-3.5 text-[13.5px] text-ink-2 hover:text-brand">
                {x.short}
              </Link>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-[860px] px-4 pb-16 md:px-8">
          <Faq faq={faq} />
        </section>
        <FinalCta title={`${m.h1(p)}, sorted.`} sub="An estimate now, the final price on WhatsApp, a professional driver and a real person on WhatsApp." wa={wa} photo={photoFor(f, p)} />
        <StickyRideBar label={m.h1(p)} price="Book in under a minute" wa={wa} />
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}

/** Al Mamzar North and South are charged once in the same direction, so they read as one gate here. */
const gateNames = (g: string[]) => [...new Set(g.map((x) => x.replace(/\s+(North|South)$/i, "")))];

/** /car-lift/<area>, the picked design: the booking first, then what is true only for this area. No prices before a booking. */
function AreaLift({ p, faq, path }: { p: Place; faq: [string, string][]; path: string }) {
  const at = pointOf(p);
  const brief = liftBrief(p.area);
  const name = p.short.replace(/\s*\((Dubai|Sharjah|Ajman|Abu Dhabi)\)$/, "");
  const goals: { name: string; at: { lat: number; lng: number } | null }[] = [
    ...commuteRows(p).map((r) => ({ name: r.to.short, at: pointOf(r.to) })),
    ...["dxb", "shj", "auh"].map((k) => ({ name: PLACES[k].short, at: pointOf(PLACES[k]) })),
  ];
  const roads = at
    ? goals
        .flatMap((g) => {
          const t = g.at && drive(at, g.at);
          return t && t.km >= 2 ? [{ name: g.name, km: t.km, min: t.minutes, gates: gateNames(t.gates) }] : [];
        })
        .sort((a, b) => a.km - b.km)
        .slice(0, 7)
    : [];
  const guide = liftGuide(p).filter((g) => !/^(When to leave|Where the car picks|Metro and bus)/.test(g.h));
  const asked: [string, string][] = [...(brief ? [brief.faq, [`What about the metro or the bus from ${name}?`, brief.transit] as [string, string]] : []), ...faq.filter(([q]) => q !== brief?.faq[0])];
  return (
    <MarketplaceProvider>
      <JsonLd
        data={[
          faqLd(asked),
          breadcrumbLd([["Home", "/"], ["Rides", "/rides"], ["Monthly car lift", "/car-lift"], [p.short, path]]),
          {
            "@context": "https://schema.org",
            "@type": "Service",
            serviceType: "Monthly car lift",
            name: FAMILY_META["car-lift"].h1(p),
            url: `${SITE}${path}`,
            areaServed: { "@type": "Place", name: p.name, address: { "@type": "PostalAddress", addressLocality: p.short, addressRegion: p.emirate, addressCountry: "AE" } },
            provider: { "@type": "Organization", name: "Stayshay", url: SITE },
          },
        ]}
      />
      <Header tone="photo" />
      <main className="pb-14">
        <PhotoHero photo={photoFor("car-lift", p)} title={`${name} to work, every day`} sub={`A monthly car lift from ${name}${p.emirate === name ? "" : `, ${p.emirate}`}.`}>
          <RideBooking mode="monthly" what={`Monthly transport from ${p.short}`} city={p.emirate} home={spotFor(p)} />
        </PhotoHero>
        <div className="mx-auto max-w-[1240px] md:grid md:grid-cols-2 md:gap-x-6 md:px-8">
          {roads.length > 0 && (
            <Section title={`From ${name} by road`} className="md:!mx-0 md:!px-0">
              <dl className="mt-4">{roads.map((r) => <Fact key={r.name} name={r.name} value={`${r.km} km`} note={`${r.min} min`} />)}</dl>
              <p className="border-t border-line pt-3 text-[14px] leading-snug text-ink-2">Without traffic. {brief?.leave}</p>
            </Section>
          )}
          {roads.length > 0 && (
            <Section title="Tolls on the way" className="md:!mx-0 md:!px-0">
              <dl className="mt-4 border-b border-line">
                {roads.map((r) => <Fact key={r.name} name={`To ${r.name}`} value={r.gates.length ? `${r.gates.length} ${r.gates.length === 1 ? "gate" : "gates"}` : "None"} note={r.gates.length ? r.gates.join(", ") : undefined} />)}
              </dl>
              <p className="pt-3 text-[14px] leading-snug text-ink-2">Salik gates on the quickest road. Tolls are part of your monthly quote.</p>
            </Section>
          )}
          {brief && (
            <Section title="Where the car meets you" className="md:!mx-0 md:!px-0">
              <p className="mt-3 text-[16px] leading-relaxed text-ink-2">{brief.pickup}</p>
            </Section>
          )}
          {at && <div className="px-5 pt-11 md:px-0 md:pt-16"><LivingIn at={at} name={name} title={`Living in ${name}`} /></div>}
        </div>
        <Section title={`Asked in ${name}`}>
          <Asked faq={asked} />
        </Section>
        <div className="pt-11 md:pt-16"><GuideSections title={`Car lift from ${name}: the guide`} blocks={guide} /></div>
        <AskCard title="Different hours each week?" ask={`I need a car lift from ${p.short}, but my hours change every week.`} />
        <Section title={`More for ${name}`}>
          <div className="mt-4 flex flex-wrap gap-2">
            {[...RIDE_FAMILIES.filter((x) => x !== "car-lift").map((x) => [`${FAMILY_META[x].label} in ${name}`, ridePath(x, p)]), [`Rooms in ${name}`, `/areas/${p.area}`], ...LIFT_HUBS.filter((h) => h.from.includes(p.key)).map((h) => [`Car lift to ${h.name}`, `/car-lift/to/${h.slug}`]), ...nearbyPlaces(p).map((x) => [`Car lift from ${x.short}`, ridePath("car-lift", x)])].map(([t, h]) => (
              <Link key={h} href={h} className="inline-flex h-11 items-center rounded-[12px] border border-line px-4 text-[14px] font-semibold hover:border-brand">{t}</Link>
            ))}
          </div>
        </Section>
        <WaLine text={`Hi Stayshay, about a monthly car lift from ${p.short}: `} />
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
