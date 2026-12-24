"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { AREA_BY_SLUG, TYPE_LABEL, bedroomsIn, isVerifiedCompliant, whatsappMessage, whoLabel, type Listing } from "@stayshay/core/src/client.ts";
import { Icon, aed } from "./ui";
import { useMarketplace } from "./marketplace";
import { stayshayWhatsapp } from "@/lib/contact";
import { pingWa } from "./wa-button";

export function Gallery({ listing, sizes, rounded = true }: { listing: Listing; sizes: string; rounded?: boolean }) {
  const strip = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  // The other photos load when someone reaches for the card, not for every card on the page.
  const [near, setNear] = useState(false);
  const photos = listing.photos.length ? listing.photos : [];

  const go = (dir: 1 | -1, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const el = strip.current;
    if (!el) return;
    const next = Math.max(0, Math.min(photos.length - 1, index + dir));
    el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
  };

  return (
    <div onPointerEnter={() => setNear(true)} onTouchStart={() => setNear(true)} className={`group relative aspect-[4/3] overflow-hidden bg-surface ${rounded ? "rounded-[18px]" : ""}`}>
      <div
        ref={strip}
        className="snap-x-strip snap-photos flex h-full overflow-x-auto"
        onScroll={(e) => {
          setNear(true);
          setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth));
        }}
      >
        {photos.map((src, i) => (
          <div key={src + i} className="relative h-full w-full shrink-0">
            {(i === 0 || near) && <Image
              src={src}
              alt={`${listing.title}, photo ${i + 1}`}
              fill
              sizes={sizes}
              className="fade-img object-cover transition-transform duration-700 group-hover/card:scale-[1.03]"
              onLoad={(e) => e.currentTarget.classList.add("loaded")}
              />}
          </div>
        ))}
      </div>
      {photos.length > 1 && (
        <>
          <button
            aria-label="Previous photo"
            onClick={(e) => go(-1, e)}
            className={`absolute left-2 top-1/2 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-ink shadow md:group-hover:flex ${index === 0 ? "md:!hidden" : ""}`}
          >
            <Icon name="chevron-left" size={16} />
          </button>
          <button
            aria-label="Next photo"
            onClick={(e) => go(1, e)}
            className={`absolute right-2 top-1/2 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-ink shadow md:group-hover:flex ${index === photos.length - 1 ? "md:!hidden" : ""}`}
          >
            <Icon name="chevron-right" size={16} />
          </button>
          <div className="pointer-events-none absolute bottom-2.5 left-1/2 flex -translate-x-1/2 gap-1">
            {photos.map((_, i) => (
              <span key={i} className={`h-1.5 w-1.5 rounded-full ${i === index ? "bg-white" : "bg-white/55"}`} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export function listingHref(l: Listing) {
  return `/listing/${l.id.toLowerCase()}`;
}

/** Short name for what you get, used on cards: "Studio", "2BHK", "Private room", "Partition", "Bed · 4 in room". */
export function placeKind(l: Listing): string {
  const beds = l.type === "studio" ? bedroomsIn(l) : null;
  if (beds) return `${beds}BHK`;
  if (l.type === "bed_space" && l.bedsInRoom > 1) return `Bed space, ${l.bedsInRoom} in the room`;
  return TYPE_LABEL[l.type];
}

/**
 * One card, read top to bottom in a second: photo, price, place, three facts, then what to do next. A price clearly
 * under the usual one for that area says so, with the real difference.
 */
export function ListingCard({ listing, onHover }: { listing: Listing; onHover?: (id: string | null) => void }) {
  const { saved, toggleSaved } = useMarketplace();
  const area = AREA_BY_SLUG.get(listing.areaSlug);
  const isSaved = saved.has(listing.id);
  const where = area?.name ?? listing.areaName ?? listing.areaSlug;
  const who = listing.fits !== undefined ? listing.fits : whoLabel(listing);
  const badge = listing.videos?.length ? "Video tour" : isVerifiedCompliant(listing) || listing.verifiedLister ? "Verified" : null;
  const station = (listing.metro ?? area?.nearMetro ?? "").replace(/\s*\(.*\)$/, "");
  const metro = listing.nearMetroMinutes != null && listing.nearMetroMinutes <= 15 ? `${listing.nearMetroMinutes} min to ${station || "the"} metro` : null;
  const under = listing.usualAed ? Math.round((listing.usualAed - listing.priceAed) / 10) * 10 : 0;
  const facts = [[metro, "train"], [listing.billsIncluded ? "Bills included" : null, "wallet"], [who, "users"]].filter(([t]) => t).slice(0, 2) as [string, "train" | "wallet" | "users"][];

  return (
    <article className="home-card group/card relative flex h-full flex-col overflow-hidden rounded-[22px] bg-white ring-1 ring-line" onMouseEnter={() => onHover?.(listing.id)} onMouseLeave={() => onHover?.(null)}>
      <Link href={listingHref(listing)} prefetch={false} className="block flex-1" aria-label={`${placeKind(listing)} in ${where}, ${aed(listing.priceAed)} per month`}>
        <div className="relative">
          <Gallery listing={listing} rounded={false} sizes="(min-width:1280px) 24vw, (min-width:1024px) 30vw, (min-width:640px) 45vw, 80vw" />
          {badge && (
            <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[12.5px] font-semibold text-ink">
              <Icon name={badge === "Verified" ? "shield" : "video"} size={12} className="text-brand" /> {badge}
            </span>
          )}
        </div>
        <div className="px-3.5 pb-3 pt-3">
          <p className="flex flex-wrap items-baseline gap-x-1.5 leading-tight text-ink">
            {listing.priceMaxAed ? <span className="text-[14px] text-ink-2">From</span> : null}
            <span className="font-figure text-[20px] font-extrabold tracking-[-0.02em]">{aed(listing.priceAed)}</span>
            <span className="text-[14px] text-ink-2">a month</span>
          </p>
          {under >= 50 && <p className="mt-1.5 w-fit rounded-[8px] bg-lime px-2 py-0.5 text-[13px] font-bold text-brand">{aed(under)} below usual here</p>}
          <h3 className="mt-1.5 line-clamp-1 text-[15.5px] font-bold text-ink">
            {placeKind(listing)}, {where}
          </h3>
          <ul className="mt-1.5 space-y-1">
            {facts.map(([t, i]) => (
              <li key={i} className="flex items-center gap-1.5 text-[14px] leading-snug text-ink-2">
                <Icon name={i} size={14} className="shrink-0 text-brand" /> <span className="line-clamp-1">{t}</span>
              </li>
            ))}
          </ul>
        </div>
      </Link>
      <div className="flex gap-2 px-3.5 pb-3.5">
        <Link href={listingHref(listing)} prefetch={false} tabIndex={-1} aria-hidden className="flex h-11 flex-1 items-center justify-center rounded-full bg-brand text-[14.5px] font-bold text-white transition hover:brightness-125 active:scale-[.97]">
          See home
        </Link>
        <a
          href={stayshayWhatsapp(whatsappMessage(listing, {}), { listing: listing.id })}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Ask about this ${placeKind(listing)} on WhatsApp`}
          onClick={() => pingWa("listing", `${listing.id} · ${listing.title}`)}
          className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-full bg-[#e8f8ee] text-[14.5px] font-bold text-[#0f6b39] transition hover:bg-[#d5f2e0] active:scale-[.97]"
        >
          <Icon name="whatsapp" size={17} /> Ask
        </a>
      </div>
      <button aria-label={isSaved ? "Remove from saved" : "Save"} aria-pressed={isSaved} onClick={() => toggleSaved(listing.id)} className="absolute right-1.5 top-1.5 grid size-11 place-items-center rounded-full transition active:scale-90">
        <span className="grid size-9 place-items-center rounded-full bg-white/95">
          <Icon key={isSaved ? "on" : "off"} name="heart" size={17} className={isSaved ? "heart-pop fill-[#ff385c] text-[#ff385c]" : "text-ink"} />
        </span>
      </button>
    </article>
  );
}
