import { liftBrief } from "@/lib/car-lift-briefs";
import Link from "next/link";
import type { Metadata } from "next";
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
import { routeFare, type Place } from "@/lib/rides";
import { SITE, breadcrumbLd, faqLd } from "@/lib/seo";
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
  const description = (brief?.lead ?? (f === "airport-pickup" ? pickupAnswer(p) : f === "car-lift" ? liftAnswer(p) : serviceAnswer(p))).slice(0, 158);
  return {
    title: m.title(p),
    description,
    alternates: { canonical: ridePath(f, p) },
    // Car-lift areas without a hand-written commute brief stay bookable but out of the index.
    ...(f === "car-lift" && !brief ? { robots: { index: false, follow: true } } : {}),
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
  const ups = pickupsTo(p);
  const downs = dropoffsFrom(p);
  const lift = f === "car-lift" ? commuteRows(p) : [];
  const trips = f === "car-service" ? tripRows(p) : [];
  const answer = f === "airport-pickup" ? pickupAnswer(p) : f === "car-lift" ? liftAnswer(p) : serviceAnswer(p);
  const guide = f === "airport-pickup" ? pickupGuide(p) : f === "car-lift" ? liftGuide(p) : serviceGuide(p);
  const from = Math.min(...(f === "airport-pickup" ? ups.map((r) => routeFare(r)) : f === "car-lift" ? lift.map((r) => r.low) : trips.map((r) => r.sedan)));
  const wa =
    f === "airport-pickup"
      ? `Hi Patricia, I need an airport pick-up to ${p.short}. Flight and date: `
      : f === "car-lift"
        ? `Hi Patricia, I need monthly transport from ${p.short} to `
        : `Hi Patricia, I need a car with driver in ${p.short}. Date and hours: `;
  const path = ridePath(f, p);
  const offers =
    f === "airport-pickup"
      ? ups.map((r) => ({ "@type": "Offer", name: `${r.from.short} to ${p.short}, sedan`, price: routeFare(r), priceCurrency: "AED", url: `${SITE}/transfers/${r.slug}` }))
      : f === "car-lift"
        ? lift.map((r) => ({ "@type": "Offer", name: `Shared seat ${p.short} to ${r.to.short}`, priceSpecification: { "@type": "UnitPriceSpecification", minPrice: r.low, maxPrice: r.high, priceCurrency: "AED", unitText: "MONTH" } }))
        : trips.map((r) => ({ "@type": "Offer", name: `${p.short} to ${r.to.short}, sedan with driver`, price: r.sedan, priceCurrency: "AED" }));

  return (
    <MarketplaceProvider>
      <JsonLd
        data={[
          faqLd(faq),
          breadcrumbLd([["Home", "/"], ["Rides", "/transfers"], [m.label, path], [p.short, path]]),
          {
            "@context": "https://schema.org",
            "@type": f === "car-lift" ? "Service" : "TaxiService",
            serviceType: m.label,
            name: m.h1(p),
            url: `${SITE}${path}`,
            areaServed: { "@type": "Place", name: p.name, address: { "@type": "PostalAddress", addressLocality: p.short, addressRegion: p.emirate, addressCountry: "AE" } },
            provider: { "@type": "Organization", name: "Stayshay", url: SITE },
            offers,
          },
        ]}
      />
      <Header />
      <main className="bg-[#f7faf8]">
        <RideHero
          eyebrow={m.eyebrow}
          h1={m.h1(p)}
          answer={answer}
          photo={photoFor(f, p)}
          points={f === "car-lift" ? ["Same driver every day", "One monthly price", "Shared or private", "Ladies-only on request"] : f === "car-service" ? ["Hourly or full day", "Driver waits for you", "Salik included", "Pay cash or card"] : undefined}
        >
          {f === "car-lift" ? (
            <RideBooking mode="rental" what={`Monthly transport from ${p.short}`} city={p.emirate} driver />
          ) : f === "car-service" ? (
            <RideBooking mode="rental" what={`Car with driver in ${p.short}`} city={p.emirate} driver />
          ) : (
            <RideBooking mode="transfer" from="Dubai International Airport (DXB)" to={p.name} km={ups.find((r) => r.from.key === "dxb")?.km} fareKey={`dxb>${p.key}`} airport />
          )}
        </RideHero>
        <TrustStrip />

        <section className={`${wrap} pt-14`}>
          <p className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-muted">
            Prices · {p.short} · updated {new Date().toLocaleDateString("en-GB", { month: "long", year: "numeric" })}
          </p>
          <h2 className="font-display mt-2 text-[26px] md:text-[36px]">
            {f === "airport-pickup" ? `Every airport to ${p.short}` : f === "car-lift" ? `Monthly prices from ${p.short}` : `Trips from ${p.short}`}
          </h2>
          <p className="mt-2 text-[15px] text-muted">From {aed(from)}. Fixed before you travel, tolls included.</p>
          <div className="mt-6">
            {f === "airport-pickup" && (
              <SpecTable
                head={["From", "Distance", "Time", "Sedan", "Van (7)", ""]}
                rows={ups.map((r) => [r.from.short, `${r.km} km`, `${r.minutes} min`, aed(routeFare(r)), aed(routeFare(r, "van")), <Link key="l" href={`/transfers/${r.slug}`} className="font-sans font-semibold text-brand">Book →</Link>])}
              />
            )}
            {f === "car-lift" && (
              <SpecTable
                head={["To work in", "Distance", "Drive", "Shared seat / month", "Booked car both ways"]}
                rows={lift.map((r) => [r.to.short, `${r.km} km`, `${r.minutes} min`, `${aed(r.low)}–${r.high.toLocaleString("en")}`, `≈ ${aed(r.taxiMonth)}`])}
              />
            )}
            {f === "car-service" && (
              <SpecTable
                head={["To", "Distance", "Time", "Sedan", "Van (7)"]}
                rows={trips.map((r) => [r.href ? <Link key="l" href={r.href} className="text-brand">{r.to.short}</Link> : r.to.short, `${r.km} km`, `${r.minutes} min`, aed(r.sedan), aed(r.van)])}
              />
            )}
          </div>
          {f === "car-service" && (
            <div className="mt-6">
              <SpecTable head={["By the hour or day", "Price"]} rows={HOURLY} />
            </div>
          )}
          <p className="mt-3 text-[12.5px] text-muted">
            {f === "car-lift"
              ? "Shared-seat prices are typical market ranges for 22 working days; the booked-car column is our one-way fare × 2 × 22. Your quote gives the exact monthly price."
              : "Distances are road estimates. The fixed price is confirmed on WhatsApp before the ride and does not change with traffic."}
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
        <FinalCta title={`${m.h1(p)}, sorted.`} sub="One fixed price agreed up front, a professional driver and a real person on WhatsApp." wa={wa} photo={photoFor(f, p)} />
        <StickyRideBar label={m.h1(p)} price="Fixed price" wa={wa} />
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
