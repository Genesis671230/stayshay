"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo } from "react";
import { ArrowUpRight, Globe2, MapPin } from "lucide-react";
import { NEIGHBOURHOODS, neighbourhoodAsk } from "@/lib/neighbourhoods";
import AREA_PHOTOS from "@/lib/area-photos.json";
import { PerkIcon } from "./perk-icon";
import { WaButton } from "./wa-button";
import { useMarketplace } from "./marketplace";

const HOMES = ["Studio", "1BHK", "2BHK"] as const;
const CREDIT_KEY: Record<string, string> = { "city-walk-jumeirah": "city-walk", "dubai-hills": "dubai-hills", "palm-jumeirah": "palm-jumeirah" };

/**
 * Homepage: prime neighbourhoods for people moving to Dubai. Each card asks for a studio, 1BHK or 2BHK there on
 * WhatsApp (routed to that area's team) and links to the neighbourhood guide.
 */
export function NeighbourhoodShowcase() {
  const { all } = useMarketplace();
  const live = useMemo(() => all.filter((l) => (l.status ?? "live") === "live").reduce<Record<string, number>>((m, l) => ((m[l.areaSlug] = (m[l.areaSlug] ?? 0) + 1), m), {}), [all]);
  const credits = NEIGHBOURHOODS.map((n) => {
    const c = (AREA_PHOTOS as Record<string, { artist: string; license: string; page: string }>)[CREDIT_KEY[n.slug] ?? n.area ?? ""];
    return c && n.photo.startsWith("/photos/areas/") ? { name: n.name, ...c } : null;
  }).filter((c): c is NonNullable<typeof c> => !!c);

  return (
    <section className="mx-auto max-w-[1240px] px-4 py-14 md:px-8 md:py-20">
      <div className="flex flex-col items-start justify-between gap-5 md:flex-row md:items-end">
        <div className="max-w-[640px]">
          <span className="inline-flex items-center gap-2 rounded-full bg-mint px-3 py-1.5 text-[12.5px] font-bold text-brand">
            <Globe2 className="size-3.5" /> Moving to Dubai
          </span>
          <h2 className="font-display mt-4 text-[34px] leading-[1.04] md:text-[50px]">
            Live where newcomers <em className="text-fresh">love to live.</em>
          </h2>
          <p className="mt-3 text-[15.5px] leading-relaxed text-ink-2">
            Furnished or long-term studios, 1BHK and 2BHK in Dubai’s most wanted neighbourhoods. Tap a home size and our team sends real options on WhatsApp, free.
          </p>
        </div>
        <Link href="/neighbourhoods" className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full border border-line-strong bg-white px-5 text-[14px] font-bold text-ink transition hover:border-ink">
          Compare neighbourhoods <ArrowUpRight className="size-4" />
        </Link>
      </div>

      <div className="roomie-scroll -mx-4 mt-9 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:snap-none md:grid-cols-2 md:overflow-visible md:px-0 lg:grid-cols-4" data-stagger>
        {NEIGHBOURHOODS.map((n) => {
          const count = n.area ? live[n.area] ?? 0 : 0;
          return (
            <article key={n.slug} className="nb-card group relative aspect-[3/4] w-[80%] shrink-0 snap-start overflow-hidden rounded-[28px] bg-brand-deep text-white md:w-auto">
              <Image src={n.photo} alt={n.name} fill sizes="(min-width:1024px) 300px, (min-width:768px) 50vw, 80vw" className="object-cover transition-transform duration-[1.2s] group-hover:scale-[1.06]" />
              <span className="absolute inset-0 bg-[linear-gradient(180deg,rgb(4_20_13/0.15)_0%,rgb(4_20_13/0)_30%,rgb(4_20_13/0.55)_58%,rgb(4_20_13/0.95)_100%)]" aria-hidden />

              <div className="absolute inset-x-3 top-3 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[11.5px] font-semibold ring-1 ring-white/25 backdrop-blur-md">
                  <MapPin className="size-3" /> {count ? `${count} live now` : "Homes on request"}
                </span>
                <Link href={`/neighbourhoods/${n.slug}`} aria-label={`${n.name} guide`} className="relative z-10 grid size-9 place-items-center rounded-full bg-white/15 ring-1 ring-white/25 backdrop-blur-md transition hover:bg-white hover:text-brand-deep">
                  <ArrowUpRight className="size-4" />
                </Link>
              </div>

              <div className="absolute inset-x-0 bottom-0 p-4">
                <h3 className="font-display text-[25px] leading-tight">
                  <Link href={`/neighbourhoods/${n.slug}`} className="after:absolute after:inset-0">
                    {n.name}
                  </Link>
                </h3>
                <p className="mt-1 text-[13px] leading-snug text-white/80">{n.tagline}</p>
                <ul className="mt-3 space-y-1.5">
                  {n.perks.map((p) => (
                    <li key={p.text} className="flex items-center gap-2 text-[12.5px] text-white/90">
                      <span className="grid size-6 shrink-0 place-items-center rounded-full bg-white/15 ring-1 ring-white/20">
                        <PerkIcon icon={p.icon} className="size-3.5 text-[#bff5d9]" />
                      </span>
                      {p.text}
                    </li>
                  ))}
                </ul>
                <div className="relative z-10 mt-3.5 grid grid-cols-3 gap-1.5">
                  {HOMES.map((h) => (
                    <WaButton key={h} text={neighbourhoodAsk(n, h)} areaSlug={n.area ?? n.slug} kind="neighbourhood" label={`${n.name} ${h}`} className="inline-flex h-9 items-center justify-center rounded-full bg-white text-[12.5px] font-bold text-brand-deep transition hover:bg-[#d9f99d]">
                      {h}
                    </WaButton>
                  ))}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {!!credits.length && (
        <p className="mt-4 text-[11px] leading-relaxed text-muted">
          Photos via Wikimedia Commons:{" "}
          {credits.map((c, i) => (
            <span key={c.name}>
              {i ? ", " : ""}
              <a href={c.page} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:underline">
                {c.name}
              </a>{" "}
              by {c.artist} ({c.license})
            </span>
          ))}
          .
        </p>
      )}
    </section>
  );
}
