import { cityText } from "@/lib/city-data";
import { AreaData } from "@/components/area-data";
import { AreaRides } from "@/components/area-rides";
import Link from "next/link";
import { AREAS, TYPE_LABEL, TYPE_LABEL_PLURAL, type Area, type Listing, type ListingType } from "@stayshay/core/src/client.ts";
import { Header } from "./header";
import { Footer } from "./sections";
import { MarketplaceProvider } from "./marketplace";
import { slim } from "@/lib/store";
import { JsonLd } from "./json-ld";
import { Faq, PriceTable } from "./seo-blocks";
import { Icon, aed } from "./ui";
import { MatchRequest } from "./match-request";
import { AskDrawer } from "./ask-drawer";
import { HomesList } from "./homes-list";
import { RoomFunnel } from "./room-funnel";
import { COLLECTIONS } from "@/lib/collections";
import { nearMeForType, nearMePath } from "@/lib/near-me";
import { RENT_TYPES, breadcrumbLd, faqLd, itemListLd, liveAreas, priceStats, rentPath } from "@/lib/seo";

function km(a: Area, b: Area) {
  const r = (x: number) => (x * Math.PI) / 180;
  const h = Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lng - a.lng) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

export function nearbyAreas(area: Area, n = 8): Area[] {
  return AREAS.filter((a) => a.slug !== area.slug)
    .sort((a, b) => km(area, a) - km(area, b))
    .slice(0, n);
}

/** Programmatic landing page: /rent/[type], /rent/[type]/[area], /areas/[area]. */
export function SeoLanding({
  all,
  listings,
  type,
  area,
  eyebrow,
  h1,
  intro,
  crumbs,
  faq,
  photo,
  asked = 0,
  dubai = false,
}: {
  all: Listing[];
  listings: Listing[];
  type?: ListingType;
  area?: Area;
  eyebrow: string;
  h1: string;
  intro: string;
  crumbs: [string, string][];
  faq: [string, string][];
  /** Hero photo override (metro and collection pages). */
  photo?: string;
  /** Renters who asked for this kind of home here and are still looking. Shown to owners from 3 up. */
  asked?: number;
  /** The list holds only Dubai homes: keep the city in the headline. */
  dubai?: boolean;
}) {
  const stats = priceStats(listings);
  const busiest = liveAreas(all.filter((l) => !type || l.type === type)).slice(0, 16);
  const near = area ? nearbyAreas(area).filter((a) => all.some((l) => l.areaSlug === a.slug && (!type || l.type === type))) : [];
  const fallback = !listings.length ? all.filter((l) => (!type || l.type === type) && near.some((a) => a.slug === l.areaSlug)).slice(0, 6) : [];

  const lead = intro.split(/(?<=[.!?])\s+/)[0];
  const own = type === "studio";
  const needs = type ? COLLECTIONS.filter((c) => c.types.includes(type) && all.some((l) => l.type === type && c.match(l))) : [];
  const label = type ? TYPE_LABEL_PLURAL[type] : "Homes";
  const searchHref = `/search?${new URLSearchParams({ ...(type && { type }), ...(area && { area: area.slug }), view: "map" })}`;
  const matchProps = { type: type && type !== "roommate" ? type : undefined, area: area?.slug, areaName: area?.name };
  // Every place of this page's type/area (not just the first 48), so card badges ("x% below area") use the right medians.
  const shown = slim([...listings, ...fallback.filter((f) => !listings.some((l) => l.id === f.id))]);
  const shownById = new Map(shown.map((l) => [l.id, l]));
  const homes = (listings.length ? listings : fallback).map((l) => shownById.get(l.id) ?? l);
  return (
    // Only the places this page shows go to the browser (was every live listing: ~235 KB of data on each /rent page).
    <MarketplaceProvider listings={shown}>
      <JsonLd data={[breadcrumbLd(crumbs), itemListLd(h1, listings), ...(faq.length ? [faqLd(faq)] : [])]} />
      <Header />
      <main>
        <div className="mx-auto max-w-[1240px] px-4 pb-12 md:px-8">
          <nav className="hidden flex-wrap items-center gap-1.5 pt-6 text-[13px] text-ink-2 md:flex" aria-label="Breadcrumb">
            {crumbs.map(([name, href], i) => (
              <span key={href} className="flex items-center gap-1.5">
                {i > 0 && <Icon name="chevron-right" size={11} />}
                {i < crumbs.length - 1 ? <Link href={href} className="hover:text-ink">{name}</Link> : <span className="text-ink">{name}</span>}
              </span>
            ))}
          </nav>
          <h1 className="font-display pt-4 text-[26px] leading-[1.12] text-ink md:pt-3 md:text-[40px]">{area || dubai ? h1 : cityText(h1, "")}</h1>
          <p className="mb-3 mt-1 text-[15px] text-ink-2 md:mb-5">
            {stats ? `${stats.count} live now, from ${aed(stats.min)} a month` : homes.length ? "None live here today. These are close by." : "None live here today. Tell us what you need and we’ll look."}
          </p>
          {homes.length > 0 && <HomesList groups={[{ homes }]} showArea={!area} />}

          <div className="mt-10">
            <AskDrawer hash="match" title={own ? "Want us to pick 3 studios for you?" : "Didn’t find the right home?"} line="Tell us your budget and move-in date. We’ll send homes that fit on WhatsApp.">
              <MatchRequest {...matchProps} formId="match-form" />
            </AskDrawer>
          </div>
          <Link href={searchHref} className="mt-4 inline-flex h-11 items-center gap-2 text-[15px] font-bold text-brand underline-offset-4 hover:underline">
            <Icon name="map" size={17} /> See these on the map
          </Link>
          {type && nearMeForType(type) && (
            <Link href={nearMePath(nearMeForType(type)!.slug)} className="ml-0 mt-1 flex h-11 w-fit items-center gap-2 text-[15px] font-bold text-brand underline-offset-4 hover:underline">
              <Icon name="pin" size={17} /> Show the closest to me
            </Link>
          )}
          <p className="mt-8 max-w-[760px] text-[16px] leading-relaxed text-ink">{lead}</p>

          {type && !area && (
            <details className="group mt-6 rounded-[22px] border border-line px-5 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between text-[16px] font-semibold">
                Prices by area <Icon name="chevron-down" size={18} className="transition group-open:rotate-180" />
              </summary>
              <PriceTable listings={all} type={type} limit={20} />
            </details>
          )}

          <section className="mt-10">
            <h2 className="text-[18px] font-bold">{area ? `Near ${area.name}` : "Popular areas"}</h2>
            <div className="roomie-scroll -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0">
              {(area && near.length ? near.map((a) => ({ area: a, count: 0 })) : busiest).map(({ area: a, count }) => (
                <Link key={a.slug} href={type ? rentPath(type, a.slug) : `/areas/${a.slug}`} className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-line px-4 text-[14px] hover:border-ink">
                  {a.name} {count > 0 && <span className="text-muted">{count}</span>}
                </Link>
              ))}
              {area &&
                RENT_TYPES.filter((t) => t !== type).map((t) => (
                  <Link key={t} href={rentPath(t, area.slug)} className="inline-flex h-10 shrink-0 items-center rounded-full bg-surface px-4 text-[14px] text-ink-2 hover:text-ink">
                    {TYPE_LABEL_PLURAL[t]} here
                  </Link>
                ))}
            </div>
          </section>

          {needs.length > 0 && (
            <section className="mt-10" data-track-section="rent_needs">
              <h2 className="text-[18px] font-bold">{label} by budget and need</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {needs.map((c) => (
                  <Link key={c.slug} href={`${rentPath(type!)}/${c.slug}`} className="inline-flex h-11 items-center rounded-full border border-line px-4 text-[14px] hover:border-ink">
                    {c.slug.startsWith("under-") ? `Under ${aed(Number(c.slug.slice(6)))}` : c.slug.replace(/-/g, " ").replace(/^\w/, (x) => x.toUpperCase())}
                  </Link>
                ))}
              </div>
            </section>
          )}

          {area && asked >= 3 && (
            <section className="mt-10 rounded-[16px] bg-surface p-5" data-track-section="rent_owner_ask">
              <h2 className="text-[18px] font-bold">Do you have {type ? `a ${TYPE_LABEL[type].toLowerCase()}` : "a home"} in {area.name}?</h2>
              <p className="mt-1 text-[16px] leading-relaxed text-ink-2">{asked} renters asked us for one here and are still looking. Listing is free.</p>
              <Link href="/wanted" className="mt-3 inline-flex h-11 items-center text-[16px] font-semibold underline underline-offset-4">See what they need</Link>
            </section>
          )}

          {area && !type && <AreaData area={area} />}

          <RoomFunnel all={all} listings={listings} type={type} area={area} />

          <div className="max-w-[820px]">
            <Faq faq={faq} />
            <section className="mt-10" data-track-section="rent_move_help">
              <h2 className="text-[18px] font-bold">Moving in or out?</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {([["Move one room", "/services/room-moving"], ["Movers and packers", "/services/movers"], ["Pickup with a driver", "/services/pickup-truck-dubai"], ["Clean before you move in", "/services/deep-cleaning"], ["Move-out cleaning and paint", "/services/move-out-package"], ["Weekly cleaning for shared flats", "/services/shared-flat-cleaning"]] as const).map(([t, u]) => (
                  <Link key={u} href={u} className="inline-flex h-11 items-center rounded-full border border-line px-4 text-[14px] hover:border-ink">{t}</Link>
                ))}
              </div>
            </section>
            <p className="mt-10 text-[13.5px] leading-relaxed text-muted">{intro}</p>
          </div>
        </div>
      </main>
      <AreaRides areaSlug={area?.slug} areaName={area?.name} />
      <Footer />
    </MarketplaceProvider>
  );
}
