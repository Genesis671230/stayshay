"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { GeoKind, GeoPlace } from "@/lib/geo";
import { Icon, type IconName } from "./ui";

/** One end of a trip. `lat` is set once a real place was chosen; plain typed text still books, it just has no price. */
export type Spot = { name: string; lat?: number; lng?: number; ok?: boolean };

const ICON: Record<GeoKind, IconName> = { airport: "arrow-right", area: "map", mall: "tag", hotel: "bed", metro: "train", hospital: "plus", school: "book", landmark: "star", building: "home", place: "pin" };
const RECENT = "ss_places";
const recents = (): GeoPlace[] => {
  try {
    return (JSON.parse(localStorage.getItem(RECENT) ?? "[]") as GeoPlace[]).slice(0, 4);
  } catch {
    return [];
  }
};
const START: GeoPlace[] = [
  { name: "DXB Terminal 3", where: "Dubai Airport, Emirates", kind: "airport", lat: 25.2457, lng: 55.3587 },
  { name: "DXB Terminal 1", where: "Dubai Airport", kind: "airport", lat: 25.2487, lng: 55.3528 },
  { name: "DXB Terminal 2", where: "Dubai Airport, Al Qusais side", kind: "airport", lat: 25.2636, lng: 55.3489 },
  { name: "Zayed International Airport, Abu Dhabi (AUH)", where: "Abu Dhabi", kind: "airport", lat: 24.4431, lng: 54.6511 },
  { name: "Sharjah International Airport (SHJ)", where: "Sharjah", kind: "airport", lat: 25.3214, lng: 55.5203 },
];

const post = (body: unknown, signal?: AbortSignal) => fetch("/api/places", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), signal }).then((r) => r.json());

/** The name of a point: "my location". */
const nameOf = async (lat: number, lng: number): Promise<Spot> => {
  const j = (await post({ lat, lng }).catch(() => null)) as { place?: GeoPlace | null } | null;
  return { name: j?.place?.name ?? "Pinned location", lat, lng, ok: true };
};

/** Type two letters, tap the exact building. Arrow keys and Enter work too. */
export function PlaceInput({ label, value, onChange, near, placeholder, locate = false, autoFocus = false }: { label: string; value: Spot; onChange: (s: Spot) => void; near?: Spot; placeholder: string; locate?: boolean; autoFocus?: boolean }) {
  const id = useId();
  const box = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [list, setList] = useState<GeoPlace[]>([]);
  const [at, setAt] = useState(0);
  const [none, setNone] = useState(false);
  const [gps, setGps] = useState<"" | "busy" | "no">("");
  const typed = value.ok ? "" : value.name.trim();

  useEffect(() => {
    if (!open) return;
    if (typed.length < 2) {
      const r = recents();
      setList([...r, ...START.filter((s) => !r.some((x) => x.name === s.name))].slice(0, 5));
      setAt(0);
      return setNone(false);
    }
    const stop = new AbortController();
    const t = setTimeout(() => {
      post({ q: typed, near: near?.lat != null ? { lat: near.lat, lng: near.lng } : undefined }, stop.signal)
        .then((j: { places: GeoPlace[] }) => {
          setList(j.places);
          setNone(!j.places.length);
          setAt(0);
        })
        .catch(() => {});
    }, 110);
    return () => {
      clearTimeout(t);
      stop.abort();
    };
  }, [open, typed, near?.lat, near?.lng]);

  const pick = (p: GeoPlace) => {
    onChange({ name: p.name, lat: p.lat, lng: p.lng, ok: true });
    setOpen(false);
    box.current?.blur();
    try {
      localStorage.setItem(RECENT, JSON.stringify([p, ...recents().filter((x) => x.name !== p.name)].slice(0, 4)));
    } catch {}
  };
  const here = () => {
    setGps("busy");
    navigator.geolocation?.getCurrentPosition(
      async (g) => {
        onChange(await nameOf(+g.coords.latitude.toFixed(5), +g.coords.longitude.toFixed(5)));
        setGps("");
        setOpen(false);
      },
      () => setGps("no"),
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 60_000 },
    );
  };

  return (
    <div className="relative min-w-0" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}>
      <label htmlFor={id} className="block px-3.5 pt-2.5 text-[12.5px] font-semibold text-muted">{label}</label>
      <div className="flex items-center">
        <input
          ref={box}
          id={id}
          role="combobox"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-activedescendant={open && list[at] ? `${id}-${at}` : undefined}
          aria-autocomplete="list"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="done"
          autoFocus={autoFocus}
          placeholder={placeholder}
          value={value.name}
          onFocus={(e) => {
            setOpen(true);
            e.currentTarget.select();
          }}
          onChange={(e) => {
            const q = e.target.value.trim().toLowerCase();
            onChange({ name: e.target.value });
            // Until the new results land, keep only what still matches: an old suggestion under the thumb is a wrong address.
            setList((l) => l.filter((p) => p.name.toLowerCase().includes(q)));
            setAt(0);
            setNone(false);
            setOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape" && open) {
              e.stopPropagation();
              return setOpen(false);
            }
            if (!open || !list.length) return;
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              setAt((x) => (x + (e.key === "ArrowDown" ? 1 : list.length - 1)) % list.length);
            } else if (e.key === "Enter") {
              e.preventDefault();
              pick(list[at]);
            }
          }}
          className="place-field h-9 w-full min-w-0 truncate bg-transparent px-3.5 pb-1.5 text-[16px] font-semibold text-ink outline-none placeholder:font-normal placeholder:text-muted"
        />
        {value.name && (
          <button type="button" aria-label={`Clear ${label.toLowerCase()}`} onClick={() => (onChange({ name: "" }), box.current?.focus())} className="-mt-5 mr-1 grid size-10 shrink-0 place-items-center rounded-full text-muted hover:text-ink">
            <Icon name="close" size={14} />
          </button>
        )}
      </div>
      {open && (
        <div className="place-list absolute inset-x-0 top-[calc(100%+6px)] z-30 overflow-hidden rounded-[18px] bg-white shadow-[0_24px_60px_-18px_rgb(9_44_34/0.45)] ring-1 ring-line" onMouseDown={(e) => e.preventDefault()}>
          {locate && (
            <button type="button" onClick={here} className="flex min-h-12 w-full items-center gap-3 border-b border-line px-3.5 text-left text-[15px] font-semibold text-brand hover:bg-surface">
              <span className="grid size-8 place-items-center rounded-full bg-brand text-white"><Icon name="pin" size={15} /></span>
              {gps === "busy" ? "Finding you…" : gps === "no" ? "Location is off. Type it instead" : "Use my current location"}
            </button>
          )}
          <ul id={`${id}-list`} role="listbox" aria-label={label} className="max-h-[300px] overflow-y-auto overscroll-contain">
            {list.map((p, i) => (
              <li key={`${p.name}${p.lat}`} id={`${id}-${i}`} role="option" aria-selected={i === at} onMouseEnter={() => setAt(i)} onClick={() => pick(p)} className={`flex min-h-[52px] cursor-pointer items-center gap-3 px-3.5 py-1.5 ${i === at ? "bg-surface" : ""}`}>
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-mint text-brand"><Icon name={p.kind === "airport" ? "flag" : ICON[p.kind]} size={15} /></span>
                <span className="min-w-0">
                  <span className="block truncate text-[15px] font-semibold text-ink">{p.name}</span>
                  {p.where && <span className="block truncate text-[13px] text-muted">{p.where}</span>}
                </span>
              </li>
            ))}
          </ul>
          {none && <p className="px-3.5 py-3 text-[14px] text-ink-2">No exact match. Try the building, street or area, or keep what you typed and we&rsquo;ll price it on WhatsApp.</p>}
        </div>
      )}
    </div>
  );
}
