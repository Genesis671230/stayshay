"use client";

import Image from "next/image";
import Link from "next/link";
import { AREA_BY_SLUG, PHOTOS, isFeatured, median, whoLabel, type Listing, type ListingType } from "@stayshay/core/src/client.ts";
import { aed } from "./ui";
import { listingHref, placeKind } from "./listing-card";
import { useMarketplace } from "./marketplace";

/** A quiet card for the homepage: the photo, what and where, one fact, the price. The whole card opens the home. */
function HomeCard({ l }: { l: Listing }) {
  const where = AREA_BY_SLUG.get(l.areaSlug)?.name ?? l.areaName ?? "";
  const fact = l.billsIncluded ? "Bills included" : l.nearMetroMinutes != null && l.nearMetroMinutes <= 15 ? `${l.nearMetroMinutes} min to the metro` : whoLabel(l);
  return (
    <Link href={listingHref(l)} prefetch={false} className="group block">
      <span className="relative block aspect-[4/3] overflow-hidden rounded-[12px] bg-surface">
        {l.photos[0] && <Image src={l.photos[0]} alt="" fill sizes="(min-width:768px) 24vw, 62vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" />}
      </span>
      <span className="mt-2.5 line-clamp-1 text-[16px] font-bold text-ink">{placeKind(l)}, {where}</span>
      {fact && <span className="line-clamp-1 text-[14px] text-ink-2">{fact}</span>}
      <span className="mt-0.5 block text-[16px] text-ink">
        <b>{l.priceMaxAed ? "From " : ""}{aed(l.priceAed)}</b> <span className="text-[14px]">a month</span>
      </span>
    </Link>
  );
}

function Rail({ title, href, items }: { title: string; href: string; items: Listing[] }) {
  if (!items.length) return null;
  return (
    <section className="mx-auto max-w-[1240px] px-5 pt-11 md:px-8 md:pt-16" data-track-section={`home_${href.replace(/\W+/g, "_")}`}>
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-[20px] font-bold leading-tight text-ink md:text-[28px] md:tracking-[-0.02em]">{title}</h2>
        <Link href={href} aria-label={`See all: ${title}`} className="-my-3 shrink-0 py-3 text-[14px] font-semibold text-ink underline underline-offset-4 md:text-[16px]">See all</Link>
      </div>
      <div className="no-scrollbar -mx-5 mt-4 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-4 md:gap-6 md:px-0">
        {items.map((l) => (
          <div key={l.id} className="w-[62vw] max-w-[260px] shrink-0 snap-start md:w-auto md:max-w-none">
            <HomeCard l={l} />
          </div>
        ))}
      </div>
    </section>
  );
}

const newest = (a: Listing, b: Listing) => (b.postedAt ?? "").localeCompare(a.postedAt ?? "");

/** Featured first, then different areas before a second home from the same one, so a row never looks like one building. */
function pick(ls: Listing[], n: number) {
  const seen = new Map<string, number>();
  return [...ls]
    .sort((a, b) => Number(isFeatured(b)) - Number(isFeatured(a)) || newest(a, b))
    .map((l) => {
      const k = seen.get(l.areaSlug) ?? 0;
      seen.set(l.areaSlug, k + 1);
      return { l, k };
    })
    .sort((a, b) => a.k - b.k)
    .slice(0, n)
    .map((x) => x.l);
}

/** The homepage's rows of homes. `first` is the mixed row at the top; the others follow lower down, without repeating a home. */
export function Rails({ first = false }: { first?: boolean }) {
  const { all } = useMarketplace();
  // A price under 40% of the usual one for its type is more often a typo than a bargain: it stays searchable, not featured.
  const usual = (t: ListingType) => median(all.filter((l) => l.type === t && l.priceAed > 0).map((l) => l.priceAed)) ?? 0;
  const floor = new Map((["studio", "room", "partition", "bed_space"] as ListingType[]).map((t) => [t, usual(t) * 0.4]));
  const rich = all.filter((l) => l.photos.length >= 3 && l.priceAed > 0 && l.priceAed >= (floor.get(l.type) ?? 0));
  const of = (t: ListingType, n: number) => pick(rich.filter((l) => l.type === t), n);
  const top = [of("studio", 6), of("room", 8).slice(0, 2)].flat();
  if (first) return <Rail title="Homes by the month" href="/search" items={[top[0], top[6], top[1], top[7], ...top.slice(2, 6)].filter(Boolean)} />;
  const used = new Set(top.map((l) => l.id));
  const rest = (t: ListingType, n: number) => of(t, n + 8).filter((l) => !used.has(l.id)).slice(0, n);
  return (
    <>
      <Rail title="Private rooms and partitions" href="/search?type=room,partition" items={[...rest("room", 4), ...rest("partition", 4)]} />
      <Rail title="Bed spaces" href="/rent/bed-space" items={rest("bed_space", 8)} />
    </>
  );
}

/** Where the homes are: the busiest areas, one swipe row on phones. */
export function Areas() {
  const { all } = useMarketplace();
  const counts = new Map<string, Listing[]>();
  for (const l of all) if (AREA_BY_SLUG.has(l.areaSlug) && l.priceAed > 0) counts.set(l.areaSlug, [...(counts.get(l.areaSlug) ?? []), l]);
  const top = [...counts].sort((a, b) => b[1].length - a[1].length).slice(0, 8);
  if (!top.length) return null;
  return (
    <section className="mx-auto max-w-[1240px] px-5 pt-11 md:px-8 md:pt-16" data-track-section="home_areas">
      <div className="flex items-end justify-between gap-4">
        <h2 className="text-[20px] font-bold leading-tight text-ink md:text-[28px]">Popular areas</h2>
        <Link href="/areas" aria-label="See all areas" className="-my-3 shrink-0 py-3 text-[14px] font-semibold text-ink underline underline-offset-4 md:text-[16px]">See all</Link>
      </div>
      <div className="snap-x-strip no-scrollbar -mx-5 mt-4 flex gap-3 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-4 md:gap-5 md:px-0">
        {top.map(([slug, ls]) => {
          const a = AREA_BY_SLUG.get(slug)!;
          const photo = PHOTOS.areas[slug] ?? ls.find((l) => l.photos.length)?.photos[0];
          return (
            <Link key={slug} href={`/areas/${slug}`} className="group w-[44vw] max-w-[200px] shrink-0 snap-start md:w-auto md:max-w-none">
              <span className="relative block aspect-[4/3] overflow-hidden rounded-[12px] bg-surface">
                {photo && <Image src={photo} alt="" fill sizes="(min-width:768px) 25vw, 44vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" />}
              </span>
              <span className="mt-2 block text-[15px] font-bold leading-snug text-ink">{a.name}</span>
              <span className="block text-[13.5px] text-ink-2">
                {ls.length} homes, from {aed(Math.min(...ls.map((l) => l.priceAed)))}
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
