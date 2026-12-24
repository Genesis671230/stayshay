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
    <div className={`group relative aspect-[4/3] overflow-hidden bg-surface ${rounded ? "rounded-[18px]" : ""}`}>
      <div
        ref={strip}
        className="snap-x-strip snap-photos flex h-full overflow-x-auto"
        onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
      >
        {photos.map((src, i) => (
          <div key={src + i} className="relative h-full w-full shrink-0">
            <Image
              src={src}
              alt={`${listing.title}, photo ${i + 1}`}
              fill
              sizes={sizes}
              className="fade-img object-cover transition-transform duration-700 group-hover/card:scale-[1.03]"
              onLoad={(e) => e.currentTarget.classList.add("loaded")}
              loading={i === 0 ? undefined : "lazy"}
            />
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
 * Photo first, then price, then where it is, then one quiet line. At most one badge on the photo: a video tour or a
 * verified listing. Everything else (deposit, commission, demand, freshness) lives on the listing page.
 */
export function ListingCard({ listing, onHover }: { listing: Listing; onHover?: (id: string | null) => void }) {
  const { saved, toggleSaved } = useMarketplace();
  const area = AREA_BY_SLUG.get(listing.areaSlug);
  const isSaved = saved.has(listing.id);
  const where = area?.name ?? listing.areaName ?? listing.areaSlug;
  const who = listing.fits !== undefined ? listing.fits : whoLabel(listing);
  const badge = listing.videos?.length ? "Video tour" : isVerifiedCompliant(listing) || listing.verifiedLister ? "Verified" : null;
  const station = (listing.metro ?? area?.nearMetro ?? "").replace(/\s*\(.*\)$/, "");
  const metro = listing.nearMetroMinutes != null && listing.nearMetroMinutes <= 15 ? `${listing.nearMetroMinutes} min to ${station ? `${station} ` : ""}metro` : null;
  const quiet = [placeKind(listing), who, metro].filter(Boolean).join(" · ");

  return (
    <div className="group/card relative flex h-full flex-col" onMouseEnter={() => onHover?.(listing.id)} onMouseLeave={() => onHover?.(null)}>
      <Link href={listingHref(listing)} className="press block flex-1" aria-label={`${placeKind(listing)} in ${where}, ${aed(listing.priceAed)} per month`}>
        <div className="relative">
          <Gallery listing={listing} sizes="(min-width:1280px) 24vw, (min-width:1024px) 30vw, (min-width:640px) 45vw, 92vw" />
          {badge && (
            <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[12px] font-semibold text-ink shadow-sm">
              <Icon name={badge === "Verified" ? "shield" : "video"} size={12} className="text-brand" /> {badge}
            </span>
          )}
        </div>
        <div className="pr-14 pt-3">
          <p className="whitespace-nowrap text-[17px] leading-tight text-ink">
            {listing.priceMaxAed ? <span className="text-[14px] text-ink-2">From </span> : null}
            <span className="font-figure font-extrabold tracking-[-0.02em]">{aed(listing.priceAed)}</span>
            <span className="text-[14px] text-ink-2"> /mo{listing.billsIncluded ? ", bills incl." : ""}</span>
          </p>
          <h3 className="mt-1 line-clamp-1 text-[15px] font-bold text-ink">{where}</h3>
          <p className="mt-0.5 line-clamp-2 text-[13.5px] leading-snug text-ink-2">{quiet}</p>
        </div>
      </Link>
      <button
        aria-label={isSaved ? "Remove from saved" : "Save"}
        aria-pressed={isSaved}
        onClick={() => toggleSaved(listing.id)}
        className="absolute right-1.5 top-1.5 grid size-11 place-items-center rounded-full transition active:scale-90"
      >
        <span className="grid size-9 place-items-center rounded-full bg-white/95 shadow-sm">
          <Icon key={isSaved ? "on" : "off"} name="heart" size={17} className={isSaved ? "heart-pop fill-[#ff385c] text-[#ff385c]" : "text-ink"} />
        </span>
      </button>
      <a
        href={stayshayWhatsapp(whatsappMessage(listing, {}), { listing: listing.id })}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Ask about this ${placeKind(listing)} on WhatsApp`}
        onClick={() => pingWa("listing", `${listing.id} · ${listing.title}`)}
        className="absolute bottom-1 right-0 grid size-11 place-items-center rounded-full bg-whatsapp/10 text-whatsapp transition hover:bg-whatsapp hover:text-white"
      >
        <Icon name="whatsapp" size={20} />
      </a>
    </div>
  );
}
