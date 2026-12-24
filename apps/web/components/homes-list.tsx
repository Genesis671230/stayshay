"use client";

import { useMemo, useState } from "react";
import { AREA_BY_SLUG, samePlace, type Listing } from "@stayshay/core/src/client.ts";
import { ListingCard } from "./listing-card";
import { trackClick } from "./track";
import { Icon } from "./ui";

export interface HomesGroup {
  title?: string;
  note?: string;
  homes: Listing[];
}

const BUDGETS = [1000, 1500, 2500, 3500, 5000, 7500];
const FIRST = 12;
const areaName = (l: Listing) => AREA_BY_SLUG.get(l.areaSlug)?.name ?? l.areaName ?? l.areaSlug;

/**
 * The homes a page is about, right under its title: one line of filters, then photos. Filters work on what is already
 * on the page, so they answer instantly, and an empty result always offers the way back.
 */
export function HomesList({ groups, showArea = true }: { groups: HomesGroup[]; showArea?: boolean }) {
  const [area, setArea] = useState("");
  const [max, setMax] = useState(0);
  const [bills, setBills] = useState(false);
  const [open, setOpen] = useState(false);
  const all = useMemo(() => groups.flatMap((g) => g.homes), [groups]);
  const areas = useMemo(() => {
    const n = new Map<string, { name: string; count: number }>();
    for (const l of all) n.set(l.areaSlug, { name: areaName(l), count: (n.get(l.areaSlug)?.count ?? 0) + 1 });
    return [...n].sort((a, b) => b[1].count - a[1].count || a[1].name.localeCompare(b[1].name));
  }, [all]);
  const budgets = BUDGETS.filter((b) => all.some((l) => l.priceAed <= b) && all.some((l) => l.priceAed > b));

  const on = !!area || !!max || bills;
  const keep = (l: Listing) => (!area || samePlace(l.areaSlug, area)) && (!max || l.priceAed <= max) && (!bills || l.billsIncluded);
  const found = groups.map((g) => ({ ...g, homes: g.homes.filter(keep) })).filter((g) => g.homes.length);
  const total = found.reduce((n, g) => n + g.homes.length, 0);
  const clear = () => {
    setArea("");
    setMax(0);
    setBills(false);
  };
  let room = open ? Infinity : FIRST;

  const pill = (active: boolean) => `h-11 shrink-0 rounded-full border px-4 text-[14px] font-semibold ${active ? "border-ink bg-ink text-white" : "border-line-strong bg-white text-ink"}`;
  return (
    <div data-track-section="homes">
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0" role="group" aria-label="Filter these homes">
        {showArea && areas.length > 1 && (
          <select aria-label="Area" value={area} onChange={(e) => { setArea(e.target.value); trackClick("homes_filter", "area"); }} className={`${pill(!!area)} max-w-[200px]`}>
            <option value="">All areas</option>
            {areas.map(([slug, a]) => (
              <option key={slug} value={slug}>
                {a.name} ({a.count})
              </option>
            ))}
          </select>
        )}
        {budgets.length > 0 && (
          <select aria-label="Monthly budget" value={max} onChange={(e) => { setMax(Number(e.target.value)); trackClick("homes_filter", "budget"); }} className={pill(!!max)}>
            <option value={0}>Any budget</option>
            {budgets.map((b) => (
              <option key={b} value={b}>
                Up to AED {b.toLocaleString("en-US")}
              </option>
            ))}
          </select>
        )}
        {all.some((l) => l.billsIncluded) && (
          <button type="button" aria-pressed={bills} onClick={() => { setBills(!bills); trackClick("homes_filter", "bills"); }} className={pill(bills)}>
            Bills included
          </button>
        )}
        {on && (
          <button type="button" onClick={clear} className="h-11 shrink-0 px-3 text-[14px] font-semibold text-ink underline underline-offset-4">
            Clear
          </button>
        )}
      </div>
      <p className="sr-only" aria-live="polite">{total} homes</p>

      {total === 0 && (
        <div className="mt-6 rounded-[20px] bg-surface p-6">
          <p className="text-[17px] font-bold text-ink">No homes match those filters</p>
          <button type="button" onClick={clear} className="mt-3 inline-flex h-11 items-center rounded-full bg-ink px-5 text-[14.5px] font-semibold text-white">
            Show all {all.length} homes
          </button>
        </div>
      )}

      {found.map((g, i) => {
        const homes = g.homes.slice(0, Math.max(0, room));
        room -= homes.length;
        if (!homes.length) return null;
        return (
          <section key={g.title ?? i} className={i ? "mt-10" : "mt-4"}>
            {/* The page title already names the first group, so its heading only shows once there is something to tell apart. */}
            {g.title && (i > 0 || found.length > 1) && (
              <h2 className="mb-3 text-[18px] font-bold leading-snug text-ink">
                {g.title} <span className="font-medium text-ink-2">{g.homes.length}</span>
                {g.note && <span className="block text-[14px] font-normal text-ink-2">{g.note}</span>}
              </h2>
            )}
            <div className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {homes.map((l) => (
                <ListingCard key={l.id} listing={l} />
              ))}
            </div>
          </section>
        );
      })}

      {!open && total > FIRST && (
        <button type="button" onClick={() => { setOpen(true); trackClick("homes_more", String(total)); }} className="mt-8 flex h-12 w-full items-center justify-center gap-2 rounded-full border border-line-strong text-[15px] font-bold text-ink hover:border-ink md:mx-auto md:w-auto md:px-8">
          Show all {total} homes <Icon name="chevron-down" size={16} />
        </button>
      )}
    </div>
  );
}
