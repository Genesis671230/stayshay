import Link from "next/link";
import { Icon } from "@/components/ui";
import { JsonLd } from "@/components/json-ld";
import { ROUTES, ROUTE_BY_SLUG, fromAed, fromOffer, routeFare, routeTitle } from "@/lib/rides";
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
      <details className="group mx-auto max-w-[1240px] px-4 md:px-8">
        <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 py-3 text-[15px] font-bold text-ink">
          <span className="flex items-center gap-2.5">
            <Icon name="car" size={18} className="text-brand" /> Airport pick-up and car lift prices
          </span>
          <Icon name="chevron-down" size={18} className="shrink-0 transition group-open:rotate-180" />
        </summary>
        <ul className="grid grid-cols-1 gap-x-8 pb-3 sm:grid-cols-2">
          {routes.map((r) => (
            <li key={r.slug} className="border-t border-line/70">
              <Link href={`/transfers/${r.slug}`} className="flex min-h-11 items-center justify-between gap-3 py-2 text-[14.5px] text-ink-2 hover:text-brand">
                <span className="truncate">{routeTitle(r)}</span>
                <span className="font-figure shrink-0 tabular-nums font-semibold text-ink">{fromAed(routeFare(r))}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="flex flex-wrap gap-x-5 pb-5 text-[14.5px] font-semibold text-brand">
          <Link href="/transfers" className="py-2 underline-offset-4 hover:underline">All {ROUTES.length} routes</Link>
          <Link href="/car-rental/monthly-transport-dubai" className="py-2 underline-offset-4 hover:underline">Monthly car lift</Link>
          <Link href="/car-rental" className="py-2 underline-offset-4 hover:underline">Car rental</Link>
        </p>
      </details>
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
  return (
    <section className="mx-auto max-w-[1240px] px-4 py-10 md:px-8">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "TaxiService",
          name: `Airport pick-up to ${name}`,
          url: `${SITE}${ridePath("airport-pickup", p)}`,
          areaServed: { "@type": "Place", name: p.name },
          provider: { "@type": "Organization", name: "Stayshay", url: SITE },
          offers: ups.map((r) => fromOffer(`${r.from.short} to ${name}`, routeFare(r))),
        }}
      />
      <div>
        <div>
          <h2 className="text-[20px] font-bold leading-tight text-ink md:text-[26px]">Airport pick-up to {name}</h2>
          <p className="mt-1 text-[15px] text-ink-2">See your price before you fly. The driver meets you at arrivals.</p>
          <ul className="mt-3 grid gap-x-8 md:grid-cols-2">
            {ups.map((r) => (
              <li key={r.slug} className="border-b border-line/70 last:border-0">
                <Link href={`/transfers/${r.slug}`} className="flex items-center justify-between gap-3 py-2.5 text-[14px] hover:text-brand">
                  <span>
                    {r.from.short} <span className="text-muted">· {r.minutes} min</span>
                  </span>
                  <span className="font-figure tabular-nums font-semibold">{fromAed(routeFare(r))}</span>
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
