"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AREA_BY_SLUG, PHOTOS, isFeatured, median, whoLabel, type Listing, type ListingType } from "@stayshay/core/src/client.ts";
import { trackClick } from "./track";
import { Icon, aed } from "./ui";
import { listingHref, placeKind } from "./listing-card";
import { useMarketplace } from "./marketplace";
import { useCity } from "./city";

/** The homes in the visitor's city. When there are none yet, all of them, and the page says so. */
function useCityHomes() {
  const { all } = useMarketplace();
  const { emirate, name } = useCity();
  const mine = emirate ? all.filter((l) => (AREA_BY_SLUG.get(l.areaSlug)?.emirate ?? l.city) === emirate) : all;
  const none = !!emirate && !mine.length;
  return { homes: none ? all : mine, emirate, name, none };
}

const arrow = "absolute top-1/2 z-[2] hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white text-ink shadow-[0_2px_10px_rgb(11_42_31/.25)] transition hover:scale-105 active:scale-95 md:group-hover:grid md:group-focus-within:grid";

/** The photo first: flip through the home's photos and save it without leaving the page. Everything else opens it. */
export function HomeCard({ l }: { l: Listing }) {
  const { saved, toggleSaved } = useMarketplace();
  const [at, setAt] = useState(0);
  const where = AREA_BY_SLUG.get(l.areaSlug)?.name ?? l.areaName ?? "";
  const name = `${placeKind(l)}, ${where}`;
  const facts = [l.billsIncluded && "Bills included", l.nearMetroMinutes != null && l.nearMetroMinutes <= 15 && `${l.nearMetroMinutes} min to the metro`, l.fits !== undefined ? l.fits : whoLabel(l)].filter(Boolean).slice(0, 2).join(", ");
  const under = l.usualAed ? Math.round((l.usualAed - l.priceAed) / 10) * 10 : 0;
  const n = l.photos.length;
  const isSaved = saved.has(l.id);
  const flip = (d: number) => setAt((at + d + n) % n);
  return (
    <article className="group relative">
      <Link href={listingHref(l)} prefetch={false} className="block">
        <span className="relative block aspect-[4/3] overflow-hidden rounded-[12px] bg-surface transition-shadow duration-300 md:group-hover:shadow-[0_8px_24px_rgb(11_42_31/.18)]">
          {l.photos[at] && <Image key={at} src={l.photos[at]} alt="" fill sizes="(min-width:768px) 24vw, 62vw" className={`object-cover ${at ? "photo-in" : ""}`} />}
          {under >= 50 && <span className="absolute left-3 top-3 rounded-[8px] bg-lime px-2.5 py-1 text-[14px] font-bold text-brand">{aed(under)} below usual</span>}
          {n > 1 && (
            <span className="absolute inset-x-0 bottom-3 hidden justify-center gap-1.5 opacity-0 transition md:flex md:group-hover:opacity-100" aria-hidden>
              {l.photos.map((_, i) => <span key={i} className={`h-1.5 rounded-full bg-white transition-all ${i === at ? "w-5" : "w-1.5 opacity-70"}`} />)}
            </span>
          )}
        </span>
        <span className="mt-2.5 line-clamp-1 text-[16px] font-bold text-ink">{name}</span>
        {facts && <span className="line-clamp-1 text-[14px] text-ink-2">{facts}</span>}
        <span className="mt-0.5 block text-[16px] text-ink">
          <b>{l.priceMaxAed ? "From " : ""}{aed(l.priceAed)}</b> <span className="text-[14px]">a month</span>
        </span>
      </Link>
      <span className="pointer-events-none absolute inset-x-0 top-0 aspect-[4/3] [&>button]:pointer-events-auto">
        {n > 1 && (
          <>
            <button type="button" aria-label={`Previous photo: ${name}`} onClick={() => flip(-1)} className={`${arrow} left-2`}><Icon name="chevron-left" size={18} /></button>
            <button type="button" aria-label={`Next photo: ${name}`} onClick={() => flip(1)} className={`${arrow} right-2`}><Icon name="chevron-right" size={18} /></button>
          </>
        )}
        <button type="button" aria-label={`${isSaved ? "Remove from saved" : "Save"}: ${name}`} aria-pressed={isSaved} onClick={() => toggleSaved(l.id)} className="absolute right-1 top-1 grid size-11 place-items-center transition active:scale-90">
          <span className="grid size-9 place-items-center rounded-full bg-white"><Icon key={isSaved ? "on" : "off"} name="heart" size={18} className={isSaved ? "heart-pop fill-[#e0314f] text-[#e0314f]" : "text-ink"} /></span>
        </button>
      </span>
    </article>
  );
}

function Rail({ title, href, items, filter, note, className = "" }: { note?: string; title: string; href: string; items: Listing[]; filter?: React.ReactNode; className?: string }) {
  if (!items.length) return null;
  return (
    <section className={`mx-auto max-w-[1240px] px-5 pt-11 md:px-8 md:pt-16 ${className}`} data-track-section={`home_${href.replace(/\W+/g, "_")}`}>
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-[20px] font-bold leading-tight text-ink md:text-[28px] md:tracking-[-0.02em]">{title}</h2>
        <Link href={href} aria-label={`See all: ${title}`} className="-my-3 shrink-0 py-3 text-[14px] font-semibold text-ink underline underline-offset-4 md:text-[16px]">See all</Link>
      </div>
      {note && <p className="mt-1.5 text-[16px] text-ink-2">{note}</p>}
      {filter}
      <div className="no-scrollbar -mx-5 mt-4 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-4 md:gap-x-6 md:gap-y-9 md:px-0">
        {items.map((l) => (
          <div key={l.id} className="hero-in w-[62vw] max-w-[260px] shrink-0 snap-start md:w-auto md:max-w-none">
            <HomeCard l={l} />
          </div>
        ))}
      </div>
    </section>
  );
}

const KINDS: { key: ListingType | ""; name: string; href: string }[] = [
  { key: "", name: "All", href: "/search" },
  { key: "studio", name: "Studios", href: "/rent/studios" },
  { key: "room", name: "Private rooms", href: "/rent/rooms" },
  { key: "partition", name: "Partitions", href: "/rent/partitions" },
  { key: "bed_space", name: "Bed spaces", href: "/rent/bed-space" },
];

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
  const { homes: all, emirate, name, none } = useCityHomes();
  const [kind, setKind] = useState<ListingType | "">("");
  // A price under 40% of the usual one for its type is more often a typo than a bargain: it stays searchable, not featured.
  const usual = (t: ListingType) => median(all.filter((l) => l.type === t && l.priceAed > 0).map((l) => l.priceAed)) ?? 0;
  const floor = new Map((["studio", "room", "partition", "bed_space"] as ListingType[]).map((t) => [t, usual(t) * 0.4]));
  const rich = all.filter((l) => l.photos.length >= 3 && l.priceAed > 0 && l.priceAed >= (floor.get(l.type) ?? 0));
  const of = (t: ListingType, n: number) => pick(rich.filter((l) => l.type === t), n);
  const top = [of("studio", 6), of("room", 8).slice(0, 2)].flat();
  if (first) {
    const now = KINDS.find((k) => k.key === kind)!;
    return (
      <Rail
        title={emirate && !none ? `Homes by the month in ${name}` : "Homes by the month"}
        note={none ? `No homes in ${name} yet. These are from the rest of the UAE.` : undefined}
        href={now.href}
        items={kind ? of(kind, 12) : [top[0], top[6], top[1], top[7], ...top.slice(2, 6)].filter(Boolean)}
        filter={
          <div role="group" aria-label="Kind of home" className="no-scrollbar -mx-5 mt-4 flex gap-2 overflow-x-auto px-5 md:mx-0 md:px-0">
            {KINDS.map((k) => (
              <button key={k.key} type="button" aria-pressed={kind === k.key} onClick={() => (setKind(k.key), trackClick("home_kind", k.key || "all"))} className={`h-11 shrink-0 !rounded-full border px-5 text-[14px] font-semibold transition active:scale-[.97] md:text-[16px] ${kind === k.key ? "border-brand bg-brand text-white" : "border-line-strong bg-white text-ink hover:border-ink"}`}>
                {k.name}
              </button>
            ))}
          </div>
        }
      />
    );
  }
  const used = new Set(top.map((l) => l.id));
  const rest = (t: ListingType, n: number) => of(t, n + 8).filter((l) => !used.has(l.id)).slice(0, n);
  return (
    <>
      <Rail className="lg:hidden" title="Private rooms and partitions" href="/search?type=room,partition" items={[...rest("room", 4), ...rest("partition", 4)]} />
      <Rail className="lg:hidden" title="Bed spaces" href="/rent/bed-space" items={rest("bed_space", 8)} />
      <Rail className="lg:hidden" title="More studios" href="/rent/studios" items={rest("studio", 8)} />
      <div className="px-5 pt-7 lg:hidden">
        <Link href="/search" onClick={() => trackClick("home_all_homes", "search")} className="flex h-14 items-center justify-center rounded-[14px] bg-brand text-[16px] font-bold text-white transition active:scale-[.98]">See all {all.length.toLocaleString("en-US")} homes</Link>
      </div>
    </>
  );
}

/** Where the homes are: the busiest areas, one swipe row on phones. */
export function Areas() {
  const { homes: all, emirate, name, none } = useCityHomes();
  const counts = new Map<string, Listing[]>();
  for (const l of all) if (AREA_BY_SLUG.has(l.areaSlug) && l.priceAed > 0) counts.set(l.areaSlug, [...(counts.get(l.areaSlug) ?? []), l]);
  const top = [...counts].sort((a, b) => b[1].length - a[1].length).slice(0, 8);
  // On a computer the photo is the card, so areas with a real street photo go first.
  top.sort((a, b) => Number(!!PHOTOS.areas[b[0]]) - Number(!!PHOTOS.areas[a[0]]));
  if (!top.length) return null;
  const short = top.some(([slug]) => !PHOTOS.areas[slug]);
  return (
    <section className="mx-auto max-w-[1240px] px-5 pt-11 md:px-8 md:pt-16" data-track-section="home_areas">
      <div className="flex items-end justify-between gap-4">
        <h2 className="text-[20px] font-bold leading-tight text-ink md:text-[28px]">{emirate && !none ? `Popular areas in ${name}` : "Popular areas"}</h2>
        <Link href="/areas" aria-label="See all areas" className="-my-3 shrink-0 py-3 text-[14px] font-semibold text-ink underline underline-offset-4 md:text-[16px]">See all</Link>
      </div>
      <div className="snap-x-strip no-scrollbar -mx-5 mt-4 flex gap-3 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-4 md:gap-6 md:px-0">
        {top.map(([slug, ls], i) => {
          const a = AREA_BY_SLUG.get(slug)!;
          const photo = PHOTOS.areas[slug] ?? ls.find((l) => l.photos.length)?.photos[0];
          return (
            <Link key={slug} href={`/areas/${slug}`} className={`group relative w-[44vw] max-w-[200px] shrink-0 snap-start md:w-auto md:max-w-none ${short && i > 3 ? "lg:hidden" : ""}`}>
              <span className="relative block aspect-[4/3] overflow-hidden rounded-[12px] bg-surface lg:aspect-[4/5] lg:rounded-[16px]">
                {photo && <Image src={photo} alt="" fill sizes="(min-width:768px) 25vw, 44vw" className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]" />}
                <span className="absolute inset-0 hidden bg-[linear-gradient(180deg,transparent_45%,rgb(11_42_31/.88))] lg:block" aria-hidden />
              </span>
              <span className="mt-2 block lg:absolute lg:inset-x-5 lg:bottom-5 lg:text-white">
                <span className="block text-[16px] font-bold leading-snug lg:text-[20px]">{a.name}</span>
                <span className="block text-[14px] text-ink-2 lg:text-[16px] lg:text-white">
                  {ls.length} homes, from {aed(Math.min(...ls.map((l) => l.priceAed)))}
                </span>
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
