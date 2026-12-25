"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { trackClick } from "./track";
import { Icon } from "./ui";

/** Every treatment in one row that slides, four at a time. The arrows rest at each end. */
export function CareSlider({ items }: { items: { slug: string; name: string; line: string; photo: string }[] }) {
  const row = useRef<HTMLDivElement>(null);
  const [end, setEnd] = useState({ start: true, stop: false });
  const look = () => {
    const r = row.current;
    if (r) setEnd({ start: r.scrollLeft < 8, stop: r.scrollLeft + r.clientWidth > r.scrollWidth - 8 });
  };
  useEffect(look, []);
  const go = (d: 1 | -1) => row.current?.scrollBy({ left: d * (row.current.clientWidth + 24), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  const b = "absolute top-[150px] z-[2] grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white text-ink shadow-[0_4px_16px_rgb(11_42_31/.25)] transition hover:scale-105 active:scale-95 disabled:pointer-events-none disabled:opacity-0";
  return (
    <div className="relative mt-6">
      <div ref={row} onScroll={look} className="no-scrollbar flex snap-x snap-mandatory gap-6 overflow-x-auto">
        {items.map((x) => (
          <Link key={x.slug} href={`/services/${x.slug}`} onClick={() => trackClick("home_care", x.slug)} className="group w-[calc((100%-72px)/4)] shrink-0 snap-start">
            <span className="relative block h-[300px] overflow-hidden rounded-[16px] bg-surface">
              <Image src={x.photo} alt="" fill sizes="300px" className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]" />
              <span className="absolute bottom-4 left-4 translate-y-2 rounded-[12px] bg-white px-4 py-2.5 text-[14px] font-bold text-ink opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">Choose a time</span>
            </span>
            <span className="mt-3 block text-[16px] font-bold leading-snug text-ink">{x.name}</span>
            <span className="block text-[14px] leading-snug text-ink-2">{x.line}</span>
          </Link>
        ))}
      </div>
      <button type="button" aria-label="Back in care" disabled={end.start} onClick={() => go(-1)} className={`${b} -left-6`}><Icon name="chevron-left" size={20} /></button>
      <button type="button" aria-label="More care" disabled={end.stop} onClick={() => go(1)} className={`${b} -right-6`}><Icon name="chevron-right" size={20} /></button>
    </div>
  );
}
