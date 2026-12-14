import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/ui";
import { JsonLd } from "@/components/json-ld";
import { RP } from "@/lib/ride-photos";
import { ROUTES, ROUTE_BY_SLUG, routeFare, routeTitle } from "@/lib/rides";
import { pickupsTo, placeForSlug, ridePath } from "@/lib/area-rides";
import { SITE } from "@/lib/seo";

const POPULAR = ["dxb-airport-to-deira", "dxb-airport-to-al-barsha", "dxb-airport-to-jvc", "dxb-airport-to-marina", "dxb-terminal-3-to-business-bay", "auh-airport-to-dubai", "shj-airport-to-al-nahda", "dubai-to-abu-dhabi"];

/**
 * Sitewide: every page carries an airport pick-up / car offer (in the footer), so a newcomer who lands on any
 * page sees the first cheap yes, and every ride page gets internal links from the whole site.
 */
export function PickupBand() {
  const routes = POPULAR.map((s) => ROUTE_BY_SLUG.get(s)).filter((r) => !!r);
  return (
    <section aria-label="Airport pick-up and car service" className="border-t border-line bg-[#f7faf8]">
      <div className="mx-auto grid max-w-[1240px] gap-6 px-4 py-10 md:grid-cols-[1fr_1.6fr] md:items-center md:px-8">
        <div>
          <p className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-muted">Airport pick-up · car service</p>
          <p className="font-display mt-2 text-[24px] leading-tight md:text-[30px]">Land in the UAE. Your driver is already waiting.</p>
          <p className="mt-2 text-[14.5px] text-muted">Fixed price from AED 120, tolls and parking included, flight tracking, 60 minutes free waiting. {ROUTES.length} routes across DXB, DWC, AUH and SHJ.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/transfers" className="inline-flex h-10 items-center gap-1.5 rounded-full bg-brand px-4 text-[14px] font-semibold text-white">
              <Icon name="car" size={15} /> Book a pick-up
            </Link>
            <Link href="/car-rental/monthly-transport-dubai" className="inline-flex h-10 items-center rounded-full bg-white px-4 text-[14px] font-semibold text-ink ring-1 ring-line hover:text-brand">
              Monthly car lift
            </Link>
            <Link href="/car-rental" className="inline-flex h-10 items-center rounded-full bg-white px-4 text-[14px] font-semibold text-ink ring-1 ring-line hover:text-brand">
              Car rental
            </Link>
          </div>
        </div>
        <ul className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
          {routes.map((r) => (
            <li key={r.slug} className="border-b border-line/70">
              <Link href={`/transfers/${r.slug}`} className="flex items-center justify-between gap-3 py-2.5 text-[14px] text-ink-2 hover:text-brand">
                <span className="truncate">{routeTitle(r)}</span>
                <span className="font-figure shrink-0 tabular-nums font-semibold text-ink">AED {routeFare(r)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** On area, rent, metro and listing pages: the fares from every airport to this area, with the Service schema. */
export function AreaRides({ areaSlug, areaName }: { areaSlug?: string; areaName?: string }) {
  const p = areaSlug ? placeForSlug(areaSlug) : undefined;
  if (!p) return null;
  const ups = pickupsTo(p).filter((r) => !r.from.key.startsWith("dxb-t"));
  if (!ups.length) return null;
  const name = areaName ?? p.short;
  const from = Math.min(...ups.map((r) => routeFare(r)));
  return (
    <section className="mx-auto max-w-[1180px] px-4 py-12 md:px-8">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "TaxiService",
          name: `Airport pick-up to ${name}`,
          url: `${SITE}${ridePath("airport-pickup", p)}`,
          areaServed: { "@type": "Place", name: p.name },
          provider: { "@type": "Organization", name: "Stayshay", url: SITE },
          offers: ups.map((r) => ({ "@type": "Offer", name: `${r.from.short} to ${name}`, price: routeFare(r), priceCurrency: "AED" })),
        }}
      />
      <div className="grid overflow-hidden rounded-[24px] bg-white ring-1 ring-line md:grid-cols-[0.9fr_1.1fr]">
        <div className="relative min-h-[200px]">
          <Image src={RP.doorPickup} alt={`Driver waiting to take a newcomer to ${name}`} fill sizes="(min-width: 768px) 45vw, 100vw" className="object-cover" />
        </div>
        <div className="p-6 md:p-8">
          <p className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-muted">Moving to {name}?</p>
          <h2 className="font-display mt-2 text-[24px] leading-tight md:text-[30px]">Airport pick-up to {name} from AED {from}</h2>
          <p className="mt-2 text-[14.5px] text-muted">Book the car before you fly. The driver meets you at arrivals and drops you at your room or your first viewing.</p>
          <ul className="mt-4">
            {ups.map((r) => (
              <li key={r.slug} className="border-b border-line/70 last:border-0">
                <Link href={`/transfers/${r.slug}`} className="flex items-center justify-between gap-3 py-2.5 text-[14px] hover:text-brand">
                  <span>
                    {r.from.short} <span className="text-muted">· {r.minutes} min</span>
                  </span>
                  <span className="font-figure tabular-nums font-semibold">AED {routeFare(r)}</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link href={ridePath("airport-pickup", p)} className="inline-flex h-10 items-center gap-1.5 rounded-full bg-brand px-4 text-[14px] font-semibold text-white">
              <Icon name="car" size={15} /> Book a pick-up
            </Link>
            <Link href={ridePath("car-lift", p)} className="inline-flex h-10 items-center rounded-full bg-surface px-4 text-[14px] font-semibold text-ink hover:text-brand">
              Monthly car lift
            </Link>
            <Link href={ridePath("car-service", p)} className="inline-flex h-10 items-center rounded-full bg-surface px-4 text-[14px] font-semibold text-ink hover:text-brand">
              Car with driver
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
