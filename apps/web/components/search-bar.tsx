"use client";

import { useCity } from "@/components/city";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AREAS, AREA_BY_SLUG, TYPE_LABEL, parseSearchQuery, searchAreas, type Area, type ListingType } from "@stayshay/core/src/client.ts";
import { Icon } from "./ui";
import { searchHref, useMarketplace } from "./marketplace";
import { openShay } from "@/lib/shay-bus";
import { track } from "./analytics";

const TYPE_OPTIONS: ListingType[] = ["bed_space", "partition", "room", "studio"];
const BUDGETS = [1000, 1500, 2500, 3500, 5000, 7500];


export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function AreaCombobox({ value, onChange }: { value: Area | null; onChange: (a: Area | null) => void }) {
  const id = useId();
  const { all } = useMarketplace();
  const countByArea = useMemo(() => all.reduce<Record<string, number>>((acc, l) => ((acc[l.areaSlug] = (acc[l.areaSlug] ?? 0) + 1), acc), {}), [all]);
  const { emirate } = useCity();
  const POPULAR = useMemo(() => [...AREAS].sort((a, b) => Number(b.emirate === emirate) - Number(a.emirate === emirate) || (countByArea[b.slug] ?? 0) - (countByArea[a.slug] ?? 0)).slice(0, 7), [countByArea, emirate]);
  const [query, setQuery] = useState(value?.name ?? "");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [locating, setLocating] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setQuery(value?.name ?? "");
  }, [value]);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const typed = query.trim() !== "" && query !== value?.name;
  const options = useMemo(() => (typed ? searchAreas(AREAS, query).map((m) => m.area).sort((a, b) => Number(b.emirate === emirate) - Number(a.emirate === emirate)) : POPULAR), [query, typed, POPULAR, emirate]);

  const pick = (a: Area) => {
    onChange(a);
    setQuery(a.name);
    setOpen(false);
  };

  const nearMe = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const me = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        const nearest = [...AREAS].sort((a, b) => distanceKm(me, a) - distanceKm(me, b))[0];
        if (nearest) pick(nearest);
        setLocating(false);
      },
      () => setLocating(false),
      { timeout: 8000 },
    );
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, options.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && open && options[active]) {
      e.preventDefault();
      pick(options[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div ref={wrap} className="relative">
      <label htmlFor={id} className="block text-[12px] font-medium text-ink">
        Where
      </label>
      <div className="flex items-center gap-2">
        <input
          id={id}
          role="combobox"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={open && options[active] ? `${id}-${options[active].slug}` : undefined}
          autoComplete="off"
          placeholder="Area or metro"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
            setOpen(true);
            if (!e.target.value) onChange(null);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKey}
          className="w-full bg-transparent py-0.5 text-[15px] text-ink placeholder:text-muted focus:outline-none"
        />
        {value && (
          <button type="button" aria-label="Clear area" onClick={() => { onChange(null); setQuery(""); }} className="text-muted hover:text-ink">
            <Icon name="close" size={15} />
          </button>
        )}
      </div>

      {open && (
        <div className="absolute left-0 top-[calc(100%+14px)] z-30 w-full sm:w-[380px] overflow-hidden rounded-[16px] border border-line bg-white shadow-[0_12px_32px_rgb(0_0_0/0.10)]">
          <button type="button" onClick={nearMe} className="flex w-full items-center gap-3 border-b border-line px-4 py-3 text-left text-[14px] hover:bg-surface">
            <Icon name="pin" size={16} className="text-brass" />
            {locating ? "Finding the nearest area…" : "Near me"}
          </button>
          {!typed && <p className="px-4 pb-1 pt-3 text-[11px] font-medium uppercase tracking-[0.12em] text-muted">Popular</p>}
          <ul id={`${id}-list`} role="listbox" className="max-h-[300px] overflow-y-auto py-1">
            {options.length === 0 && <li className="px-4 py-3 text-[14px] text-muted">No area matches “{query}”. Try a metro station or community.</li>}
            {options.map((a, i) => (
              <li
                key={a.slug}
                id={`${id}-${a.slug}`}
                role="option"
                aria-selected={i === active}
                onMouseEnter={() => setActive(i)}
                onMouseDown={(e) => {
                  e.preventDefault();
                  pick(a);
                }}
                className={`flex cursor-pointer items-center justify-between gap-3 px-4 py-2.5 ${i === active ? "bg-surface" : ""}`}
              >
                <span className="min-w-0">
                  <span className="block truncate text-[14px] text-ink">{a.name}</span>
                  <span className="block truncate text-[12px] text-muted">
                    {a.emirate}
                    {a.nearMetro ? ` · ${a.nearMetro} metro` : ""}
                  </span>
                </span>
                <span className="shrink-0 text-[12px] text-muted">
                  {countByArea[a.slug] ? `${countByArea[a.slug]} places` : ""}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export function SearchBar() {
  const router = useRouter();
  const { filters } = useMarketplace();
  const area = filters.areaSlugs?.length === 1 ? AREA_BY_SLUG.get(filters.areaSlugs[0]) ?? null : null;
  const [draftArea, setDraftArea] = useState<Area | null>(area);
  const [type, setType] = useState<ListingType | "">(filters.types?.length === 1 ? filters.types[0] : "");
  const [budget, setBudget] = useState<string>(filters.maxPrice ? String(filters.maxPrice) : "");
  const [moveIn, setMoveIn] = useState(filters.moveInBy ?? "");

  // URL-loaded filters arrive after mount; mirror them into the bar once.
  useEffect(() => {
    setDraftArea(area);
    setType(filters.types?.length === 1 ? filters.types[0] : "");
    setBudget(filters.maxPrice ? String(filters.maxPrice) : "");
    setMoveIn(filters.moveInBy ?? "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.areaSlugs?.join(), filters.types?.join(), filters.maxPrice, filters.moveInBy]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(
      searchHref({
        areaSlugs: draftArea ? [draftArea.slug] : undefined,
        types: type ? [type] : undefined,
        maxPrice: budget ? Number(budget) : undefined,
        moveInBy: moveIn || undefined,
      }),
    );
  };

  const field = "px-5 py-3 md:px-4 md:py-2.5";

  return (
    <form
      onSubmit={submit}
      role="search"
      className="grid grid-cols-[minmax(0,1fr)_auto] items-center rounded-[18px] border border-line-strong bg-white shadow-[0_8px_28px_rgb(0_0_0/0.07)] md:grid-cols-[1.35fr_1fr_1.15fr_1.15fr_auto]"
    >
      <div className={`${field} md:border-r md:border-line`}>
        <AreaCombobox value={draftArea} onChange={setDraftArea} />
      </div>
      <label className={`${field} hidden md:block md:border-r md:border-line`}>
        <span className="block text-[12px] font-medium">Type</span>
        <select value={type} onChange={(e) => setType(e.target.value as ListingType | "")} className="w-full appearance-none bg-transparent py-0.5 text-[15px] focus:outline-none">
          <option value="">Any type</option>
          {TYPE_OPTIONS.map((t) => (
            <option key={t} value={t}>
              {TYPE_LABEL[t]}
            </option>
          ))}
        </select>
      </label>
      <label className={`${field} hidden md:block md:border-r md:border-line`}>
        <span className="block text-[12px] font-medium">Budget</span>
        <select value={budget} onChange={(e) => setBudget(e.target.value)} className="w-full appearance-none bg-transparent py-0.5 text-[15px] focus:outline-none">
          <option value="">Any budget</option>
          {BUDGETS.map((b) => (
            <option key={b} value={b}>
              Up to AED {b.toLocaleString("en-US")}
            </option>
          ))}
        </select>
      </label>
      <label className={`${field} hidden md:block`}>
        <span className="block text-[12px] font-medium">Move in by</span>
        <input
          type="date"
          value={moveIn}
          min={new Date().toISOString().slice(0, 10)}
          onChange={(e) => setMoveIn(e.target.value)}
          className="w-full bg-transparent py-0.5 text-[15px] focus:outline-none"
        />
      </label>
      <div className="p-2 md:p-2.5">
        <button type="submit" aria-label="Search" className="flex h-12 w-12 items-center justify-center gap-2 rounded-[14px] bg-brand text-[15px] font-medium text-white hover:bg-brand-deep md:w-auto md:rounded-[12px] md:px-6">
          <Icon name="search" size={17} />
          <span className="hidden md:inline">Search</span>
        </button>
      </div>
    </form>
  );
}

const ASK_EXAMPLES = [
  "Ladies partition near BurJuman under 1,500, bills included",
  "Bed space in Karama under 700",
  "Furnished studio in JLT up to 5,000",
  "Room for a couple in Al Barsha around 3,000",
  "Buy a 1 bedroom off-plan in JVC under 900k",
];

/**
 * Plain-words search ("AI search"): understood instantly in the browser and shown as chips while typing,
 * then opens the matching results. Anything it can't read goes to Shay as the first chat message.
 */
export function AskBar({ dark = true }: { dark?: boolean }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [ex, setEx] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setEx((i) => (i + 1) % ASK_EXAMPLES.length), 3200);
    return () => clearInterval(t);
  }, []);
  const q = useMemo(() => (text.trim().length > 2 ? parseSearchQuery(text, AREAS) : null), [text]);
  const chips = !q
    ? []
    : [
        q.intent === "buy" ? "Buy" : null,
        q.type ? TYPE_LABEL[q.type] : null,
        q.beds != null && q.intent === "buy" ? (q.beds ? `${q.beds} bed` : "Studio") : null,
        q.areaSlug ? AREA_BY_SLUG.get(q.areaSlug)?.name : null,
        q.maxPrice ? `≤ AED ${q.maxPrice.toLocaleString("en-US")}` : null,
        q.gender ? (q.gender === "female" ? "Ladies" : "Gents") : null,
        q.billsIncluded ? "Bills incl." : null,
      ].filter(Boolean);

  const go = (e: React.FormEvent) => {
    e.preventDefault();
    const t = text.trim();
    if (!t) return;
    const p = parseSearchQuery(t, AREAS);
    track("ask_search", { intent: p.intent, understood: p.understood });
    if (!p.understood) return openShay(t);
    if (p.intent === "buy") {
      const u = new URLSearchParams();
      if (/off[\s-]?plan/i.test(t)) u.set("status", "offplan");
      else if (/\bready\b/i.test(t)) u.set("status", "ready");
      if (p.beds != null) u.set("beds", String(p.beds));
      if (p.maxPrice) u.set("max", String(p.maxPrice));
      return router.push(`/buy${u.size ? `?${u}` : ""}`);
    }
    router.push(searchHref({ areaSlugs: p.areaSlug ? [p.areaSlug] : undefined, types: p.type ? [p.type] : undefined, maxPrice: p.maxPrice, gender: p.gender }));
  };

  return (
    <form onSubmit={go} role="search" className={`mt-2.5 rounded-[16px] p-1.5 ${dark ? "bg-white/10 ring-1 ring-white/20 backdrop-blur" : "bg-white ring-1 ring-line"}`}>
      <div className="flex items-center gap-2">
        <span className="grid size-9 shrink-0 place-items-center rounded-[11px] bg-[linear-gradient(135deg,#1f9e6c,#6ee7b7)] text-white" aria-hidden>
          <svg viewBox="0 0 24 24" className="size-4" fill="currentColor"><path d="M12 0C12.9 6.6 17.4 11.1 24 12C17.4 12.9 12.9 17.4 12 24C11.1 17.4 6.6 12.9 0 12C6.6 11.1 11.1 6.6 12 0Z" /></svg>
        </span>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-label="Describe what you need in your own words"
          placeholder={`Try: “${ASK_EXAMPLES[ex]}”`}
          className={`min-w-0 flex-1 bg-transparent text-[14.5px] focus:outline-none ${dark ? "text-white placeholder:text-white/60" : "text-ink placeholder:text-muted"}`}
        />
        <button type="submit" className="h-9 shrink-0 rounded-[11px] bg-white px-3.5 text-[13.5px] font-bold text-brand hover:bg-mint disabled:opacity-50" disabled={!text.trim()}>
          {q && !q.understood ? "Ask Shay" : "Find"}
        </button>
      </div>
      {chips.length > 0 && (
        <div className="flex flex-wrap gap-1.5 px-1 pb-1 pt-2" aria-live="polite">
          {chips.map((c) => (
            <span key={c} className={`rounded-full px-2.5 py-0.5 text-[12px] font-semibold ${dark ? "bg-[#6ee7b7]/20 text-[#b7f5d6]" : "bg-mint text-brand"}`}>
              {c}
            </span>
          ))}
        </div>
      )}
    </form>
  );
}
