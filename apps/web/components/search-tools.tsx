"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { AREAS, AREA_BY_SLUG, TYPE_LABEL_PLURAL, parseSearchText, type ListingFilters } from "@stayshay/core/src/client.ts";
import { Icon } from "./ui";
import { useMarketplace } from "./marketplace";
import { stayshayWhatsapp } from "@/lib/contact";
import { pingWa } from "./wa-button";
import { track } from "./analytics";

/** Live listing count per area, most stocked first. Areas with nothing live are hidden: an empty pick is a dead end. */
function useAreaCounts() {
  const { all } = useMarketplace();
  return useMemo(() => {
    const n = new Map<string, number>();
    for (const l of all) n.set(l.areaSlug, (n.get(l.areaSlug) ?? 0) + 1);
    return [...n.entries()]
      .map(([slug, count]) => ({ slug, count, name: AREA_BY_SLUG.get(slug)?.name ?? slug }))
      .filter((a) => AREA_BY_SLUG.has(a.slug))
      .sort((a, b) => b.count - a.count);
  }, [all]);
}

/** Plain-words box ("bed space karama under 800") + Area button. The words replace what they name, nothing else. */
export function SearchBox() {
  const { filters, setFilters } = useMarketplace();
  const [text, setText] = useState("");
  const [areas, setAreas] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = text.trim();
    if (!q) return;
    const parsed = parseSearchText(AREAS, q);
    const patch: Partial<ListingFilters> = {};
    for (const [k, v] of Object.entries(parsed)) if (v !== undefined) (patch as Record<string, unknown>)[k] = v;
    track("search", { search_term: q });
    setFilters(patch);
    setText("");
    (document.activeElement as HTMLElement | null)?.blur();
  };

  const areaLabel = filters.areaSlugs?.length
    ? filters.areaSlugs.length === 1
      ? (AREA_BY_SLUG.get(filters.areaSlugs[0])?.name ?? "1 area")
      : `${filters.areaSlugs.length} areas`
    : "All areas";

  return (
    <>
      <div className="flex gap-2">
        <form onSubmit={submit} role="search" className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-full border border-line-strong bg-white pl-4 pr-1 focus-within:border-brand">
          <Icon name="search" size={17} className="shrink-0 text-muted" />
          <label htmlFor="q" className="sr-only">
            Search by area, budget or type
          </label>
          <input
            id="q"
            value={text}
            onChange={(e) => setText(e.target.value)}
            enterKeyHint="search"
            placeholder="Try: bed space Karama under 800"
            className="min-w-0 flex-1 bg-transparent text-[15px] placeholder:text-muted focus:outline-none"
          />
          {text && (
            <button type="submit" className="h-9 shrink-0 rounded-full bg-brand px-4 text-[13.5px] font-semibold text-white">
              Search
            </button>
          )}
        </form>
        <button
          onClick={() => setAreas(true)}
          className={`flex h-11 max-w-[44%] shrink-0 items-center gap-1.5 rounded-full border px-4 text-[14px] font-semibold ${filters.areaSlugs?.length ? "border-brand bg-mint text-brand" : "border-line-strong bg-white text-ink"}`}
        >
          <Icon name="pin" size={16} className="shrink-0" />
          <span className="truncate">{areaLabel}</span>
          <Icon name="chevron-down" size={14} className="shrink-0" />
        </button>
      </div>
      {areas && <AreaSheet onClose={() => setAreas(false)} />}
    </>
  );
}

function AreaSheet({ onClose }: { onClose: () => void }) {
  const { filters, setFilters, results } = useMarketplace();
  const counts = useAreaCounts();
  const [q, setQ] = useState("");
  const picked = new Set(filters.areaSlugs ?? []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const needle = q.trim().toLowerCase();
  const list = needle
    ? counts.filter((a) => {
        const area = AREA_BY_SLUG.get(a.slug);
        return a.name.toLowerCase().includes(needle) || area?.aliases.some((x) => x.toLowerCase().includes(needle)) || area?.nearMetro?.toLowerCase().includes(needle);
      })
    : counts;

  const toggle = (slug: string) => {
    const next = new Set(picked);
    if (next.has(slug)) next.delete(slug);
    else next.add(slug);
    setFilters({ areaSlugs: [...next] });
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 md:items-center" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label="Choose areas" onClick={(e) => e.stopPropagation()} className="flex max-h-[88vh] w-full max-w-[560px] flex-col rounded-t-[18px] bg-white md:rounded-[22px]">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="text-[16px] font-semibold">Where do you want to live?</h2>
          <button onClick={onClose} aria-label="Close" className="text-muted hover:text-ink">
            <Icon name="close" />
          </button>
        </div>
        <div className="px-5 pt-4">
          <label className="flex h-11 items-center gap-2 rounded-full border border-line-strong px-4 focus-within:border-brand">
            <Icon name="search" size={16} className="text-muted" />
            <span className="sr-only">Find an area or metro station</span>
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Area or metro station" className="min-w-0 flex-1 text-[15px] focus:outline-none focus-visible:outline-none" />
          </label>
        </div>
        <ul className="mt-2 flex-1 overflow-y-auto px-2 pb-2">
          {list.map((a) => (
            <li key={a.slug}>
              <button onClick={() => toggle(a.slug)} aria-pressed={picked.has(a.slug)} className="flex w-full items-center gap-3 rounded-[12px] px-3 py-3 text-left hover:bg-surface">
                <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-[6px] border ${picked.has(a.slug) ? "border-brand bg-brand text-white" : "border-line-strong"}`}>
                  {picked.has(a.slug) && <Icon name="check" size={13} />}
                </span>
                <span className="flex-1 text-[15px] text-ink">{a.name}</span>
                <span className="text-[13px] text-muted">{a.count} live</span>
              </button>
            </li>
          ))}
          {!list.length && <li className="px-3 py-8 text-center text-[14px] text-muted">No live places there yet. Tell us on WhatsApp and we’ll look for you.</li>}
        </ul>
        <div className="flex items-center justify-between border-t border-line px-5 py-4">
          <button onClick={() => setFilters({ areaSlugs: undefined })} className="text-[14px] font-medium underline underline-offset-4">
            Any area
          </button>
          <button onClick={onClose} className="h-11 rounded-[12px] bg-brand px-5 text-[14.5px] font-medium text-white">
            Show {results.length} {results.length === 1 ? "place" : "places"}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

/** Removable chips for what's applied, so people see why the list looks the way it does. */
export function ActiveChips() {
  const { filters, setFilters, resetFilters } = useMarketplace();
  const chips: { label: string; clear: () => void }[] = [];
  for (const s of filters.areaSlugs ?? [])
    chips.push({ label: AREA_BY_SLUG.get(s)?.name ?? s, clear: () => setFilters({ areaSlugs: filters.areaSlugs?.filter((x) => x !== s) }) });
  if (filters.types?.length && filters.types.length > 1) for (const t of filters.types) chips.push({ label: TYPE_LABEL_PLURAL[t], clear: () => setFilters({ types: filters.types?.filter((x) => x !== t) }) });
  if (filters.minPrice != null) chips.push({ label: `From AED ${filters.minPrice.toLocaleString("en-US")}`, clear: () => setFilters({ minPrice: undefined }) });
  if (!chips.length) return null;
  return (
    <div className="snap-x-strip -mx-4 flex items-center gap-2 overflow-x-auto px-4 md:mx-0 md:px-0">
      {chips.map((c) => (
        <button key={c.label} onClick={c.clear} className="flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-ink px-3 text-[13px] font-medium text-white">
          {c.label} <Icon name="close" size={12} />
        </button>
      ))}
      <button onClick={resetFilters} className="h-8 shrink-0 px-2 text-[13px] font-medium text-muted underline underline-offset-4">
        Clear all
      </button>
    </div>
  );
}

function whatTheyWant(f: ListingFilters): string {
  const parts = [
    f.types?.length ? f.types.map((t) => TYPE_LABEL_PLURAL[t].toLowerCase()).join(" or ") : "a place",
    f.areaSlugs?.length ? `in ${f.areaSlugs.map((s) => AREA_BY_SLUG.get(s)?.name ?? s).join(" / ")}` : "",
    f.maxPrice ? `under AED ${f.maxPrice}` : "",
    f.gender && f.gender !== "any" ? `(${f.gender})` : "",
  ];
  return parts.filter(Boolean).join(" ");
}

/** Sits inside the results: the people who scroll past six cards without opening one get a human instead. */
export function LeadNudge() {
  const { filters } = useMarketplace();
  const want = whatTheyWant(filters);
  const area = filters.areaSlugs?.[0];
  const msg = `Hi Stayshay, I'm looking for ${want}. Can you send me what's available?`;
  return (
    <div className="flex flex-col justify-between rounded-[24px] bg-[linear-gradient(160deg,#0d1f17,#145c46)] p-6 text-white">
      <div>
        <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#b7f5d6]">Not seeing the one?</p>
        <p className="font-display mt-3 text-[24px] leading-[1.15]">Tell us your budget. We’ll WhatsApp you places that fit, usually within the hour.</p>
        <p className="mt-3 text-[13.5px] text-white/75">Many rooms are taken before they’re ever listed. Our team knows what’s opening up this week.</p>
      </div>
      <div className="mt-6 flex flex-col gap-2.5">
        <a
          href={stayshayWhatsapp(msg, area)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => pingWa("search_nudge", want)}
          className="flex h-11 items-center justify-center gap-2 rounded-full bg-whatsapp text-[14.5px] font-semibold text-white"
        >
          <Icon name="whatsapp" size={17} /> WhatsApp what I need
        </a>
        <Link href="/find" onClick={() => track("select_content", { content_type: "search_nudge_find" })} className="flex h-11 items-center justify-center rounded-full border border-white/40 text-[14px] font-medium text-white">
          Get alerts for new places
        </Link>
      </div>
    </div>
  );
}
