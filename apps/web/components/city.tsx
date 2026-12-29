"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { MapPin } from "lucide-react";
import { CITIES, CITY_COOKIE, cityOf, cityText, emirateOf, isCity, type CityId } from "@/lib/city-data";
import { track } from "./analytics";

const NEAR = "ss_near";
const Ctx = createContext<{ city: CityId; setCity: (c: CityId) => void }>({ city: "", setCity: () => {} });

/** The visitor's city: what they picked before, else the emirate they are in, else the one the team set. Everything that names a place reads this. */
export function CityProvider({ initial, children }: { initial: CityId; children: React.ReactNode }) {
  const [city, set] = useState<CityId>(initial);
  const picked = useRef(false);
  useEffect(() => {
    const m = document.cookie.match(new RegExp(`(?:^|; )${CITY_COOKIE}=([^;]*)`));
    const saved = m && decodeURIComponent(m[1]);
    if (saved === "all") return set("");
    if (saved && isCity(saved)) return set(saved);
    // No pick yet: start where the connection is, when that is clearly another emirate. Asked once per visit, never saved as their pick.
    const use = (c: unknown) => { if (c && isCity(c) && !picked.current) set(c); };
    try {
      const known = sessionStorage.getItem(NEAR);
      if (known !== null) return use(known);
    } catch { /* private mode */ }
    fetch("/api/where")
      .then((r) => r.json())
      .then((j: { city?: string }) => {
        try { sessionStorage.setItem(NEAR, j.city ?? ""); } catch { /* private mode */ }
        use(j.city);
      })
      .catch(() => {});
  }, []);
  const setCity = useCallback((c: CityId) => {
    picked.current = true;
    set(c);
    document.cookie = `${CITY_COOKIE}=${c || "all"}; path=/; max-age=31536000; samesite=lax`;
    track("city_change", { city: c || "all" });
  }, []);
  const value = useMemo(() => ({ city, setCity }), [city, setCity]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCity() {
  const { city, setCity } = useContext(Ctx);
  return { city, setCity, ...cityOf(city), id: city, emirate: emirateOf(city) };
}

/** Text written for Dubai, shown for the visitor's city. */
export function CityText({ children }: { children: string }) {
  return <>{cityText(children, useContext(Ctx).city)}</>;
}

/** Where are you? The phone's own list, so it works everywhere. `row` is the full-width version in the menu. */
export function CityPicker({ row = false, light = false, className = "" }: { row?: boolean; light?: boolean; className?: string }) {
  const { city, setCity, label } = useCity();
  return (
    <label className={`relative inline-flex h-11 cursor-pointer items-center gap-2 rounded-[12px] text-[16px] font-semibold focus-within:ring-2 focus-within:ring-lime ${row ? "w-full border border-line bg-white px-4 text-ink" : `px-2.5 ${light ? "text-white" : "text-ink"}`} ${className}`}>
      <MapPin className="size-[18px] shrink-0" aria-hidden />
      <span className="whitespace-nowrap">{label}</span>
      <svg className={`size-4 shrink-0 ${row ? "ml-auto" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M6 9l6 6 6-6" /></svg>
      <select aria-label="City" data-track="city_picker" value={city} onChange={(e) => setCity(e.target.value as CityId)} className="absolute inset-0 size-full cursor-pointer text-[16px] text-ink opacity-0">
        {CITIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
      </select>
    </label>
  );
}
