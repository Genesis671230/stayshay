"use client";

import type { PublicSupplier } from "@/lib/supplier-data";
import { Section } from "./blocks";

/** Approved cars and professionals. Nothing is shown until there is a real one with a photo. */
export function SupplierRail({ items, title }: { items: PublicSupplier[]; title: string }) {
  const shown = items.filter((x) => x.photo);
  if (!shown.length) return null;
  return (
    <Section title={title} track="suppliers">
      <div className="no-scrollbar -mx-5 mt-4 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 md:-mx-8 md:px-8 lg:mx-0 lg:grid lg:grid-cols-4 lg:gap-6 lg:px-0">
        {shown.map((x) => (
          <div key={x.id} className="w-[240px] shrink-0 snap-start lg:w-auto">
            {/* eslint-disable-next-line @next/next/no-img-element -- uploaded photo, already sized */}
            <img src={x.photo!} alt={x.title} loading="lazy" className="aspect-[4/3] w-full rounded-[12px] bg-surface object-cover" />
            <p className="mt-2.5 text-[16px] font-bold leading-snug text-ink">{x.title}</p>
            <p className="text-[14px] leading-snug text-ink-2">{x.line}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}
