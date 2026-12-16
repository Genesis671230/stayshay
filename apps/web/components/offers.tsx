"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo } from "react";
import { PHOTOS, TYPE_SLUG, rankDeals, type Listing } from "@stayshay/core/src/client.ts";
import { COLLECTION_BY_SLUG } from "@/lib/collections";
import { useMarketplace } from "./marketplace";
import { aed, Icon, Mark, type IconName } from "./ui";
import { trackClick, useSeen } from "./track";

/**
 * Offers and featured place types. Every number is live from the catalogue and every offer is real
 * (fee rules, filters, services that exist). Red badges are the one loud colour on the site: offers only.
 */

const RED = "bg-[#ff5a36]";
const live = (all: Listing[]) => all.filter((l) => (l.status ?? "live") === "live" && l.type !== "roommate");
const ladies = COLLECTION_BY_SLUG.get("ladies")!.match;
const minP = (ls: Listing[]) => (ls.length ? Math.min(...ls.map((l) => l.priceAed)) : null);

export interface Offer {
  key: string;
  tag: string;
  title: string;
  line: string;
  href: string;
  icon: IconName;
  photo: string;
  count?: number;
}

export function useOffers(): Offer[] {
  const { all } = useMarketplace();
  return useMemo(() => {
    const L = live(all);
    const bed = L.filter((l) => l.type === "bed_space");
    const noDep = L.filter((l) => !l.deposit);
    const bills = L.filter((l) => l.billsIncluded);
    const deals = rankDeals(L, 60);
    const lady = L.filter(ladies);
    const list: Offer[] = [
      { key: "free-reserve", tag: "FREE", title: "Reserve a bed space free", line: bed.length ? `${bed.length} bed spaces from ${aed(minP(bed)!)}` : "Hold it online, pay at move-in", href: `/rent/${TYPE_SLUG.bed_space}`, icon: "bed", photo: PHOTOS.categories.bed_space, count: bed.length },
      { key: "move-in-match", tag: "24H MATCH", title: "We find your room in 24h", line: "No place, no fee · from AED 99", href: "/move-in", icon: "sparkle", photo: "/photos/executive.jpg" },
      { key: "no-deposit", tag: "0 DEPOSIT", title: "Move in with no deposit", line: "Just the first month, nothing held back", href: "/search?nodeposit=1", icon: "wallet", photo: "/photos/room.jpg", count: noDep.length },
      { key: "below-market", tag: "BELOW MARKET", title: "Cheaper than the area", line: "Ranked against live prices nearby", href: "/deals", icon: "tag", photo: "/photos/partition.jpg", count: deals.length },
      { key: "bills-in", tag: "BILLS IN", title: "Bills & Wi-Fi included", line: "DEWA, Wi-Fi and gas in one rent", href: "/search?bills=1", icon: "sparkle", photo: "/photos/furnished-studio.jpg", count: bills.length },
      { key: "ladies", tag: "LADIES ONLY", title: "Ladies partitions & rooms", line: "Female-only flats, safe areas", href: `/rent/${TYPE_SLUG.partition}/ladies`, icon: "heart", photo: "/photos/ladies.jpg", count: lady.length },
      { key: "monthly-transport", tag: "MONTHLY", title: "Transport to work, monthly", line: "Daily pick & drop from about AED 450/month", href: "/car-rental/monthly-transport-dubai", icon: "car", photo: "/visuals/ride-car.webp" },
      { key: "pickup", tag: "FIXED PRICE", title: "Airport pick-up from AED 90", line: "DXB, AUH, DWC, SHJ to your door", href: "/transfers", icon: "car", photo: "/visuals/pickdrop.webp" },
    ];
    return list.filter((o) => o.count === undefined || o.count > 0);
  }, [all]);
}

/** The red offer tag, signed with the Stayshay mark so every deal reads as ours. */
export function OfferTag({ tag, small = false, className = "" }: { tag: string; small?: boolean; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full ${RED} font-extrabold tracking-wide text-white shadow-[0_6px_16px_-6px_rgb(255_90_54/0.9)] ${small ? "py-px pl-0.5 pr-1.5 text-[9.5px]" : "py-[3px] pl-[3px] pr-2.5 text-[10.5px]"} ${className}`}>
      <Mark size={small ? 12 : 16} light />
      {tag}
    </span>
  );
}

function OfferCard({ o, slot }: { o: Offer; slot: string }) {
  const ref = useSeen<HTMLAnchorElement>(slot, o.key);
  return (
    <Link
      ref={ref}
      href={o.href}
      onClick={() => trackClick(slot, o.key)}
      className="group relative flex w-[236px] shrink-0 snap-start flex-col overflow-hidden rounded-[20px] bg-white ring-1 ring-[#ffd9cf] transition hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-22px_rgb(255_90_54/0.55)] hover:ring-[#ff5a36]/50 md:w-auto"
    >
      <span className="relative h-[112px] bg-surface">
        <Image src={o.photo} alt="" fill sizes="(min-width:1024px) 17vw, 236px" className="no-reveal object-cover transition-transform duration-700 group-hover:scale-[1.06]" />
        <OfferTag tag={o.tag} className="absolute left-2.5 top-2.5" />
        {o.count ? <span className="font-figure absolute bottom-2 right-2.5 rounded-full bg-white/95 px-2 py-0.5 text-[11px] font-bold text-ink">{o.count} places</span> : null}
      </span>
      <span className="flex flex-1 flex-col p-3.5">
        <span className="text-[14.5px] font-bold leading-snug text-ink">{o.title}</span>
        <span className="mt-0.5 text-[12.5px] leading-snug text-muted">{o.line}</span>
        <span className="mt-auto flex items-center gap-1 pt-2.5 text-[13px] font-bold text-[#e0431f]">
          See offer <Icon name="arrow-right" size={14} className="transition-transform group-hover:translate-x-0.5" />
        </span>
      </span>
    </Link>
  );
}

/** Homepage, right under the search: the week's real offers. Swipe on phones, a row on desktop. */
export function OffersStrip() {
  const offers = useOffers();
  if (!offers.length) return null;
  return (
    <section id="offers" className="mx-auto max-w-[1240px] px-4 pt-10 md:px-8 md:pt-14">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-[12px] font-extrabold uppercase tracking-[0.16em] text-[#e0431f]">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#ff5a36] opacity-60 motion-reduce:hidden" />
              <span className="relative inline-flex size-2 rounded-full bg-[#ff5a36]" />
            </span>
            Offers this week
          </p>
          <h2 className="font-display mt-2 text-[28px] leading-[1.08] md:text-[38px]">Exclusive on Stayshay</h2>
        </div>
        <Link href="/deals" onClick={() => trackClick("home_offers", "all-deals")} className={`hidden h-10 items-center gap-1.5 rounded-full ${RED} px-4 text-[14px] font-bold text-white hover:brightness-105 md:inline-flex`}>
          <Icon name="tag" size={15} /> All deals
        </Link>
      </div>
      <div className="snap-x-strip -mx-4 mt-6 flex gap-3 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-3 md:gap-4 md:overflow-visible md:px-0 lg:grid-cols-6 md:[&>*:nth-child(n+7)]:hidden">
        {offers.map((o) => (
          <OfferCard key={o.key} o={o} slot="home_offers" />
        ))}
      </div>
    </section>
  );
}

/** Desktop rail: the same offers as a compact red list. */
export function RailOffers({ max = 4 }: { max?: number }) {
  const offers = useOffers().slice(0, max);
  if (!offers.length) return null;
  return (
    <div className="rounded-[22px] bg-white p-5 ring-1 ring-[#ffd9cf]">
      <p className="flex items-center justify-between text-[14.5px] font-bold">
        <span className="flex items-center gap-2">
          <span className={`grid size-8 place-items-center rounded-full ${RED} text-white`}>
            <Icon name="tag" size={15} />
          </span>
          Offers this week
        </span>
        <Link href="/deals" onClick={() => trackClick("rail_offers", "all-deals")} className="text-[12.5px] font-semibold text-[#e0431f] hover:underline">
          All
        </Link>
      </p>
      <ul className="mt-3 grid gap-1.5">
        {offers.map((o) => (
          <RailOffer key={o.key} o={o} />
        ))}
      </ul>
    </div>
  );
}

function RailOffer({ o }: { o: Offer }) {
  const ref = useSeen<HTMLLIElement>("rail_offers", o.key);
  return (
    <li ref={ref}>
      <Link href={o.href} onClick={() => trackClick("rail_offers", o.key)} className="group flex items-center gap-3 rounded-[14px] p-1.5 transition hover:bg-[#fff3ef]">
        <span className="grid size-10 shrink-0 place-items-center rounded-[12px] bg-[#fff0eb] text-[#e0431f]">
          <Icon name={o.icon} size={17} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5">
            <OfferTag tag={o.tag} small />
            {o.count ? <span className="font-figure text-[11.5px] font-semibold text-muted">{o.count}</span> : null}
          </span>
          <span className="mt-0.5 block truncate text-[13.5px] font-semibold text-ink group-hover:text-[#e0431f]">{o.title}</span>
        </span>
        <Icon name="chevron-right" size={14} className="shrink-0 text-muted group-hover:text-[#e0431f]" />
      </Link>
    </li>
  );
}

/* ---------------- Featured place types (homepage) ---------------- */

interface TypeTile {
  key: string;
  title: string;
  line: string;
  href: string;
  photo: string;
  badge?: string;
  pick: (l: Listing) => boolean;
}

const TILES: TypeTile[] = [
  { key: "partition", title: "Partitions", line: "Your own private space with a door, at a shared price. Our most booked.", href: `/rent/${TYPE_SLUG.partition}`, photo: PHOTOS.categories.partition, badge: "MOST BOOKED", pick: (l) => l.type === "partition" },
  { key: "ladies-partition", title: "Ladies partitions", line: "Female-only flats and rooms", href: `/rent/${TYPE_SLUG.partition}/ladies`, photo: "/photos/ladies.jpg", badge: "LADIES ONLY", pick: (l) => l.type === "partition" && ladies(l) },
  { key: "studio", title: "Studios", line: "The whole place to yourself", href: `/rent/${TYPE_SLUG.studio}`, photo: PHOTOS.categories.studio, pick: (l) => l.type === "studio" },
  { key: "room", title: "Private rooms", line: "Your own room in a shared flat", href: `/rent/${TYPE_SLUG.room}`, photo: PHOTOS.categories.room, pick: (l) => l.type === "room" },
  { key: "furnished", title: "Furnished apartments", line: "Monthly, bring a suitcase", href: `/rent/${TYPE_SLUG.studio}/furnished`, photo: "/photos/furnished-living.jpg", badge: "MONTHLY", pick: (l) => (l.type === "studio" || l.type === "room") && !!l.furnished },
];

function Tile({ t, ls, big }: { t: TypeTile; ls: Listing[]; big?: boolean }) {
  const ref = useSeen<HTMLAnchorElement>("home_types", t.key);
  const p = minP(ls);
  return (
    <Link
      ref={ref}
      href={t.href}
      onClick={() => trackClick("home_types", t.key)}
      className={`group relative isolate flex overflow-hidden rounded-[24px] bg-brand-deep ${big ? "col-span-2 min-h-[300px] lg:row-span-2 lg:min-h-[520px]" : "min-h-[200px] lg:min-h-0"}`}
    >
      <Image src={t.photo} alt="" fill sizes={big ? "(min-width:1024px) 50vw, 100vw" : "(min-width:1024px) 25vw, 50vw"} className="no-reveal -z-10 object-cover transition-transform duration-700 group-hover:scale-[1.05]" />
      <span className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(6_30_22/0.05)_30%,rgb(6_30_22/0.85))]" />
      {t.badge && <span className={`absolute left-3 top-3 rounded-full ${RED} px-2.5 py-1 text-[10.5px] font-extrabold tracking-wide text-white shadow-[0_6px_16px_-6px_rgb(255_90_54/0.9)]`}>{t.badge}</span>}
      {ls.length > 0 && <span className="font-figure absolute right-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11.5px] font-bold text-brand">{ls.length} live</span>}
      <span className={`mt-auto w-full text-white ${big ? "p-5 md:p-7" : "p-4"}`}>
        <span className={`block font-bold tracking-[-0.01em] ${big ? "font-display text-[30px] leading-tight md:text-[42px]" : "text-[17px]"}`}>{t.title}</span>
        <span className={`mt-1 block text-white/80 ${big ? "max-w-[420px] text-[15px]" : "line-clamp-1 text-[12.5px]"}`}>{t.line}</span>
        <span className="mt-3 flex items-center justify-between gap-2">
          <span className="font-figure text-[14px] font-bold text-[#bfeed6]">{p ? `from ${aed(p)}/mo` : "Ask Patricia"}</span>
          <span className={`inline-flex items-center gap-1.5 rounded-full bg-white font-bold text-brand-deep transition group-hover:bg-[#ff5a36] group-hover:text-white ${big ? "h-11 px-5 text-[14px]" : "size-8 justify-center"}`}>
            {big && "See partitions"} <Icon name="arrow-right" size={big ? 16 : 14} />
          </span>
        </span>
      </span>
    </Link>
  );
}

export function FeaturedTypes() {
  const { all } = useMarketplace();
  const L = useMemo(() => live(all), [all]);
  return (
    <section className="mx-auto max-w-[1240px] px-4 pt-14 md:px-8 md:pt-20">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Find your kind of place</p>
          <h2 className="font-display mt-2 text-[30px] leading-[1.08] md:text-[44px]">Partitions, studios, rooms</h2>
        </div>
        <Link href="/search" className="hidden h-10 items-center gap-1.5 rounded-full border border-line px-4 text-[14px] font-semibold text-brand hover:border-brand md:inline-flex">
          <Icon name="grid" size={15} /> All places
        </Link>
      </div>
      <div className="mt-7 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4 lg:grid-rows-2">
        {TILES.map((t, i) => (
          <Tile key={t.key} t={t} ls={L.filter(t.pick)} big={i === 0} />
        ))}
      </div>
    </section>
  );
}
