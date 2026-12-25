"use client";

import { useRef } from "react";
import { Icon } from "./ui";

/** One row that slides: swipe on phones, arrows on desktop. The next card always peeks in, so it reads as a row. */
export function Rail({ title, sub, more, filter, children, id, className = "" }: { title: string; filter?: React.ReactNode; sub?: React.ReactNode; more?: React.ReactNode; children: React.ReactNode; id?: string; className?: string }) {
  const row = useRef<HTMLDivElement>(null);
  const go = (d: 1 | -1) => row.current?.scrollBy({ left: d * row.current.clientWidth * 0.8, behavior: "smooth" });
  const b = "grid size-11 place-items-center rounded-full border border-line-strong bg-white text-ink transition hover:border-ink active:scale-95";
  return (
    <section id={id} data-track-section={id} className={`mx-auto max-w-[1240px] scroll-mt-28 px-5 md:px-8 ${className}`}>
      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-[20px] font-bold leading-tight text-ink md:text-[28px] md:tracking-[-0.02em]">{title}</h2>
          {sub && <p className="mt-1 text-[14.5px] text-ink-2 md:text-[15.5px]">{sub}</p>}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {more}
          <span className="hidden gap-2 md:flex">
            <button type="button" aria-label={`Back in ${title}`} onClick={() => go(-1)} className={b}><Icon name="chevron-left" size={18} /></button>
            <button type="button" aria-label={`More in ${title}`} onClick={() => go(1)} className={b}><Icon name="chevron-right" size={18} /></button>
          </span>
        </div>
      </div>
      {filter && <div className="mt-4">{filter}</div>}
      <div ref={row} className="rail -mx-5 mt-4 px-5 md:-mx-8 md:scroll-px-8 md:px-8 scroll-px-5">{children}</div>
    </section>
  );
}
