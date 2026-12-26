"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { Tag } from "@/lib/getaways";
import { Choice } from "./ride-form-parts";
import { trackClick } from "./track";

export interface TourCard { slug: string; name: string; line: string; photo: string; drive: string; length: string; tags: Tag[] }

/** Tap what you feel like, see the tours that fit. Every tour is in the page's HTML, so search engines and AI read them all. */
export function TourFinder({ tours, tags }: { tours: TourCard[]; tags: readonly Tag[] }) {
  const [tag, setTag] = useState<Tag | "">("");
  const [half, setHalf] = useState(false);
  const fits = (t: TourCard) => (!tag || t.tags.includes(tag)) && (!half || t.length === "Half day");
  const n = tours.filter(fits).length;
  return (
    <>
      <div className="no-scrollbar -mx-5 mt-4 flex gap-1.5 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0" role="group" aria-label="Filter tours">
        <Choice on={!tag && !half} onClick={() => (setTag(""), setHalf(false))}>All</Choice>
        <Choice on={half} onClick={() => (setHalf(!half), trackClick("tour_filter", "Half day"))}>Half day</Choice>
        {tags.map((t) => <Choice key={t} on={tag === t} onClick={() => (setTag(tag === t ? "" : t), trackClick("tour_filter", t))}>{t}</Choice>)}
      </div>
      <p className="mt-4 text-[14px] text-ink-2" aria-live="polite">{n === 1 ? "1 tour" : `${n} tours`}</p>
      {n === 0 && <p className="mt-2 text-[16px]">Nothing matches both. Tap All to start again.</p>}
      <ul className="mt-3 grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
        {tours.map((t, i) => (
          <li key={t.slug} hidden={!fits(t)}>
            <Link href={`/trips/${t.slug}`} data-track="tour_card" className="group block">
              <span className="relative block aspect-[4/3] overflow-hidden rounded-[16px] bg-surface">
                <Image src={t.photo} alt="" fill priority={i === 0} sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw" className="object-cover transition duration-300 group-hover:scale-[1.03] motion-reduce:transition-none" />
              </span>
              <span className="mt-3 block text-[18px] font-bold leading-snug text-ink">{t.name}</span>
              <span className="block text-[15px] leading-snug text-ink-2">{t.line}</span>
              <span className="mt-1 block text-[14px] font-semibold text-ink">{t.length} · {t.drive}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
