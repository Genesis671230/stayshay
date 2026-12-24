"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AREAS, AREA_BY_SLUG, searchAreas, type Area } from "@stayshay/core/src/client.ts";
import { Icon } from "./ui";
import { searchHref } from "./marketplace";
import { trackClick } from "./track";
import { openShay } from "@/lib/shay-bus";

/** What people ask for most (beacon + leads, Dec 2026): studio/1BHK and family areas first. */
const POPULAR = ["al-nahda-dubai", "al-barsha-1", "jvc", "international-city", "bur-dubai", "deira", "al-karama", "business-bay"]
  .map((s) => AREA_BY_SLUG.get(s))
  .filter((a): a is Area => !!a);

const HOMES = [
  ["", "Any home"],
  ["studio", "Studio or 1BHK"],
  ["family", "Family 2–3BHK"],
  ["room", "Private room"],
  ["partition", "Partition"],
  ["bed_space", "Bed space"],
] as const;
const WHO = [
  ["", "Anyone"],
  ["me", "Just me"],
  ["couple", "A couple"],
  ["family", "A family"],
  ["ladies", "Ladies only"],
] as const;
const BUDGETS = [1500, 2500, 3500, 5000, 7500, 10000];

type Home = (typeof HOMES)[number][0];
type Who = (typeof WHO)[number][0];

function AreaField({ value, onChange, autoFocus, inline }: { value: Area | null; onChange: (a: Area | null) => void; autoFocus?: boolean; inline?: boolean }) {
  const [q, setQ] = useState(value?.name ?? "");
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const off = (e: MouseEvent) => !wrap.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", off);
    return () => document.removeEventListener("mousedown", off);
  }, []);
  const typed = q.trim() !== "" && q !== value?.name;
  const options = useMemo(() => (typed ? searchAreas(AREAS, q).map((m) => m.area).slice(0, 7) : POPULAR), [q, typed]);
  return (
    <div ref={wrap} className="relative">
      <span className="block text-[12px] font-bold text-ink">Where</span>
      <input
        value={q}
        autoFocus={autoFocus}
        onFocus={() => setOpen(true)}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
          if (!e.target.value) onChange(null);
        }}
        placeholder="Area, metro or building"
        aria-label="Where"
        className="w-full truncate bg-transparent text-[14.5px] text-ink placeholder:text-muted nav-field focus:outline-none"
      />
      {open && options.length > 0 && (
        <ul className={inline ? "-mx-2 mt-2 border-t border-line pt-1" : "absolute left-[-20px] top-[calc(100%+18px)] z-50 w-[340px] animate-[menuIn_.18s_ease] overflow-hidden rounded-[24px] bg-white p-2 shadow-[0_24px_60px_rgb(9_44_34/0.22)] ring-1 ring-black/5"}>
          {!typed && <li className="px-3 pb-1 pt-2 text-[11px] font-bold uppercase tracking-[0.14em] text-muted">Popular with families and couples</li>}
          {options.map((a) => (
            <li key={a.slug}>
              <button
                type="button"
                onClick={() => {
                  onChange(a);
                  setQ(a.name);
                  setOpen(false);
                }}
                className="flex w-full items-center gap-3 rounded-[14px] px-3 py-2 text-left hover:bg-surface"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-[12px] bg-surface text-ink-2">
                  <Icon name="pin" size={17} />
                </span>
                <span className="text-[14.5px] text-ink">{a.name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function SelectField<T extends string>({ label, value, onChange, options }: { label: string; value: T; onChange: (v: T) => void; options: readonly (readonly [T, string])[] }) {
  return (
    <label className="block cursor-pointer">
      <span className="block text-[12px] font-bold text-ink">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value as T)} className="w-full cursor-pointer appearance-none truncate bg-transparent text-[14.5px] text-ink-2 nav-field focus:outline-none">
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Where a search should land: family 2–3BHK goes to the family desk, everything else to live results. */
function destination(area: Area | null, home: Home, who: Who, budget: string) {
  if (home === "family") return "/family";
  return searchHref({
    areaSlugs: area ? [area.slug] : undefined,
    types: home ? [home] : undefined,
    maxPrice: budget ? Number(budget) : undefined,
    gender: who === "ladies" ? "female" : undefined,
  });
}

/**
 * The Airbnb-style search in the navbar. `layout="bar"` is the wide pill on desktop; `layout="stack"` is the
 * same four fields stacked for the phone sheet.
 */
export function NavSearch({ layout = "bar", autoFocus, onDone }: { layout?: "bar" | "stack"; autoFocus?: boolean; onDone?: () => void }) {
  const router = useRouter();
  const [area, setArea] = useState<Area | null>(null);
  const [home, setHome] = useState<Home>("");
  const [who, setWho] = useState<Who>("");
  const [budget, setBudget] = useState("");
  const budgets = [["", "Any budget"], ...BUDGETS.map((b) => [String(b), `Up to AED ${b.toLocaleString("en-US")}`] as const)] as const;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    trackClick("nav_search", home || "any");
    onDone?.();
    router.push(destination(area, home, who, budget));
  };

  if (layout === "stack") {
    return (
      <form onSubmit={submit} role="search" className="space-y-2.5">
        {[
          <AreaField key="a" value={area} onChange={setArea} autoFocus={autoFocus} inline />,
          <SelectField key="h" label="Home" value={home} onChange={setHome} options={HOMES} />,
          <SelectField key="w" label="Who's moving" value={who} onChange={setWho} options={WHO} />,
          <SelectField key="b" label="Monthly budget" value={budget} onChange={setBudget} options={budgets} />,
        ].map((f, i) => (
          <div key={i} className="rounded-[18px] bg-white px-4 py-3 shadow-[0_2px_12px_rgb(0_0_0/0.06)] ring-1 ring-line">
            {f}
          </div>
        ))}
        <button type="submit" className="flex h-[52px] w-full items-center justify-center gap-2 rounded-[16px] bg-brand text-[16px] font-bold text-white">
          <Icon name="search" size={18} /> Search homes
        </button>
        <button
          type="button"
          onClick={() => {
            trackClick("nav_search", "ask_shay");
            onDone?.();
            openShay();
          }}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-[16px] text-[15px] font-semibold text-brand"
        >
          <Icon name="sparkle" size={17} /> Or describe it to Shay, our AI helper
        </button>
      </form>
    );
  }

  const seg = "min-w-0 rounded-full px-6 py-2.5 transition hover:bg-surface focus-within:bg-white focus-within:shadow-[0_6px_24px_rgb(0_0_0/0.12)]";
  return (
    <form
      onSubmit={submit}
      role="search"
      className="mx-auto grid w-full max-w-[860px] grid-cols-[1.4fr_1fr_1fr_1fr_auto] items-center rounded-full border border-line bg-white p-1.5 shadow-[0_6px_24px_rgb(9_44_34/0.10)] focus-within:bg-surface"
    >
      <div className={seg}>
        <AreaField value={area} onChange={setArea} autoFocus={autoFocus} />
      </div>
      <div className={seg}>
        <SelectField label="Home" value={home} onChange={setHome} options={HOMES} />
      </div>
      <div className={seg}>
        <SelectField label="Who's moving" value={who} onChange={setWho} options={WHO} />
      </div>
      <div className={seg}>
        <SelectField label="Budget" value={budget} onChange={setBudget} options={budgets} />
      </div>
      <button type="submit" aria-label="Search" className="ml-1 flex h-12 items-center gap-2 rounded-full bg-brand px-5 text-[15px] font-bold text-white transition hover:bg-brand-deep">
        <Icon name="search" size={18} />
        <span>Search</span>
      </button>
    </form>
  );
}

/** The small pill shown once the big search is folded away (scrolled, or any page but the homepage). */
export function NavSearchPill({ onOpen, wide = false, compact = false }: { onOpen: () => void; wide?: boolean; compact?: boolean }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className={`flex h-12 items-center gap-0 rounded-full border border-line bg-white pl-5 pr-1.5 text-left shadow-[0_3px_14px_rgb(9_44_34/0.09)] transition hover:shadow-[0_6px_22px_rgb(9_44_34/0.14)] ${wide ? "w-full" : ""}`}
    >
      {wide ? (
        <span className="min-w-0 flex-1">
          <span className="block text-[14px] font-bold leading-tight text-ink">Where are you moving?</span>
          <span className="block truncate text-[12px] text-muted">Area, home type, budget</span>
        </span>
      ) : (
        <>
          <span className="text-[14px] font-semibold text-ink">Anywhere in Dubai</span>
          <span className="mx-3 h-6 w-px bg-line" />
          <span className="text-[14px] font-semibold text-ink">Studio · 1BHK · Family</span>
          <span className={`mx-3 h-6 w-px bg-line ${compact ? "hidden 2xl:block" : ""}`} />
          <span className={`text-[14px] text-muted ${compact ? "hidden 2xl:inline" : ""}`}>Any budget</span>
        </>
      )}
      <span className="ml-3 grid size-9 shrink-0 place-items-center rounded-full bg-brand text-white">
        <Icon name="search" size={16} />
      </span>
    </button>
  );
}
