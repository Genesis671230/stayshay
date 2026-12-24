"use client";

import Image from "next/image";
import Link from "next/link";
import { AREA_BY_SLUG, PHOTOS, isFeatured, median, type Listing, type ListingType } from "@stayshay/core/src/client.ts";
import { Icon, aed } from "./ui";
import { ListingCard } from "./listing-card";
import { useMarketplace } from "./marketplace";

function Rail({ title, sub, href, items, all }: { title: string; sub: string; href: string; items: Listing[]; all: string }) {
  if (!items.length) return null;
  return (
    <section className="mt-10 first:mt-0 md:mt-14" data-track-section={`home_${href.replace(/\W+/g, "_")}`}>
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="text-[20px] font-bold leading-tight text-ink md:text-[26px]">{title}</h2>
          <p className="mt-0.5 text-[14px] text-ink-2">{sub}</p>
        </div>
        <Link href={href} className="hidden h-11 shrink-0 items-center gap-1.5 text-[14.5px] font-bold text-brand underline-offset-4 hover:underline md:flex">
          {all} <Icon name="arrow-right" size={14} />
        </Link>
      </div>
      <div className="snap-x-strip no-scrollbar -mx-4 mt-4 flex gap-4 overflow-x-auto px-4 pb-1 md:mx-0 md:grid md:grid-cols-4 md:gap-5 md:overflow-visible md:px-0">
        {items.map((l) => (
          <div key={l.id} className="w-[76vw] max-w-[320px] shrink-0 snap-start md:w-auto md:max-w-none">
            <ListingCard listing={l} />
          </div>
        ))}
      </div>
      <Link href={href} className="mt-5 flex h-12 items-center justify-center rounded-full border border-line-strong text-[15px] font-bold text-ink md:hidden">
        {all}
      </Link>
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

/** The homepage's three rows. Rows split by type, so no home can appear twice. */
export function Rails() {
  const { all } = useMarketplace();
  // A price under 40% of the usual one for its type is more often a typo than a bargain: it stays searchable, not featured.
  const usual = (t: ListingType) => median(all.filter((l) => l.type === t && l.priceAed > 0).map((l) => l.priceAed)) ?? 0;
  const floor = new Map((["studio", "room", "partition", "bed_space"] as ListingType[]).map((t) => [t, usual(t) * 0.4]));
  const rich = all.filter((l) => l.photos.length >= 3 && l.priceAed > 0 && l.priceAed >= (floor.get(l.type) ?? 0));
  const of = (...t: ListingType[]) => all.filter((l) => t.includes(l.type) && l.priceAed > 0);
  const sub = (...t: ListingType[]) => {
    const ls = of(...t);
    return ls.length ? `${ls.length} live, from ${aed(Math.min(...ls.map((l) => l.priceAed)))} a month` : "";
  };
  const shared = [...pick(rich.filter((l) => l.type === "room"), 4), ...pick(rich.filter((l) => l.type === "partition"), 4)];
  return (
    <div className="mx-auto max-w-[1240px] px-4 md:px-8">
      <Rail title="Studios and apartments" sub={sub("studio")} href="/rent/studios" items={pick(rich.filter((l) => l.type === "studio"), 8)} all="See all studios" />
      <Rail title="Private rooms and partitions" sub={sub("room", "partition")} href="/search?type=room,partition" items={shared} all="See all rooms and partitions" />
      <Rail title="Bed spaces" sub={sub("bed_space")} href="/rent/bed-space" items={pick(rich.filter((l) => l.type === "bed_space"), 4)} all="See all bed spaces" />
    </div>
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
    <section className="mx-auto mt-10 max-w-[1240px] px-4 md:mt-14 md:px-8" data-track-section="home_areas">
      <div className="flex items-end justify-between gap-4">
        <h2 className="text-[20px] font-bold leading-tight text-ink md:text-[26px]">Popular areas</h2>
        <Link href="/areas" className="inline-flex h-11 items-center gap-1.5 text-[14.5px] font-bold text-brand underline-offset-4 hover:underline">
          All areas <Icon name="arrow-right" size={14} />
        </Link>
      </div>
      <div className="snap-x-strip no-scrollbar -mx-4 mt-3 flex gap-3 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-4 md:gap-5 md:px-0">
        {top.map(([slug, ls]) => {
          const a = AREA_BY_SLUG.get(slug)!;
          const photo = PHOTOS.areas[slug] ?? ls.find((l) => l.photos.length)?.photos[0];
          return (
            <Link key={slug} href={`/areas/${slug}`} className="group w-[44vw] max-w-[200px] shrink-0 snap-start md:w-auto md:max-w-none">
              <span className="relative block aspect-[4/3] overflow-hidden rounded-[18px] bg-surface">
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
