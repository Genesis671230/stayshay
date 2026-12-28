"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AREA_BY_SLUG, type Listing } from "@stayshay/core/src/client.ts";
import { HomesList, type HomesGroup } from "./homes-list";
import { distanceKm } from "./search-bar";
import { trackClick } from "./track";
import { Icon } from "./ui";

type Point = { lat: number; lng: number };
export type NearStation = Point & { name: string };

/** Homes sorted by distance from the visitor or a metro station. All of it runs on the phone; the location is never sent. */
export function NearHomes({ homes, stations }: { homes: Listing[]; stations: NearStation[] }) {
  const [at, setAt] = useState<(Point & { label: string }) | null>(null);
  const [state, setState] = useState<"" | "busy" | "no">("");

  const locate = useCallback(() => {
    if (!navigator.geolocation) return setState("no");
    setState("busy");
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setAt({ lat: p.coords.latitude, lng: p.coords.longitude, label: "you" });
        setState("");
      },
      () => setState("no"),
      { timeout: 9000, maximumAge: 300_000 },
    );
  }, []);
  // Someone who already allowed it gets the closest homes without another tap.
  useEffect(() => {
    navigator.permissions?.query({ name: "geolocation" }).then((p) => p.state === "granted" && locate(), () => {});
  }, [locate]);

  const groups = useMemo<HomesGroup[]>(() => {
    if (!at) return [{ homes }];
    const far = homes
      .map((l) => ({ l, a: AREA_BY_SLUG.get(l.areaSlug) }))
      .map(({ l, a }) => ({ l, km: a ? distanceKm(at, a) : Infinity }))
      .sort((x, y) => x.km - y.km || x.l.priceAed - y.l.priceAed);
    const band = (from: number, to: number) => far.filter((x) => x.km >= from && x.km < to).map((x) => x.l);
    return [
      { title: `Within about 3 km of ${at.label}`, homes: band(0, 3) },
      { title: "3 to 8 km away", homes: band(3, 8) },
      { title: "8 to 20 km away", homes: band(8, 20) },
      { title: "Further away", homes: [...band(20, Infinity), ...far.filter((x) => x.km === Infinity).map((x) => x.l)] },
    ].filter((g) => g.homes.length);
  }, [at, homes]);

  const close = at ? groups.filter((g) => g.title !== "Further away").reduce((n, g) => n + g.homes.length, 0) : 0;
  return (
    <div>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <button type="button" onClick={() => { trackClick("near_me", "locate"); locate(); }} disabled={state === "busy"} className="inline-flex h-[52px] items-center justify-center gap-2 rounded-[12px] bg-brand px-6 text-[16px] font-bold text-white hover:bg-brand-deep disabled:opacity-70">
          <Icon name="pin" size={18} /> {state === "busy" ? "Finding homes near you…" : at?.label === "you" ? "Update my location" : "Use my location"}
        </button>
        <select
          aria-label="Or pick a metro station"
          value={at && at.label !== "you" ? at.label : ""}
          onChange={(e) => {
            const s = stations.find((x) => x.name === e.target.value);
            setAt(s ? { ...s, label: s.name } : null);
            setState("");
            trackClick("near_me", "station");
          }}
          className="h-[52px] rounded-[12px] border border-line-strong bg-white px-4 text-[16px] font-semibold text-ink sm:max-w-[300px]"
        >
          <option value="">Or pick a metro station</option>
          {stations.map((s) => (
            <option key={s.name}>{s.name}</option>
          ))}
        </select>
      </div>
      <p className="mb-4 text-[14px] leading-snug text-ink-2" aria-live="polite">
        {state === "no"
          ? "We could not get your location. Pick a metro station instead."
          : at
            ? close
              ? `${close} within 20 km of ${at.label}, the closest area first.`
              : `Nothing within 20 km of ${at.label} yet. Tell us your area below and we ask owners there.`
            : "Your location stays on your phone."}
      </p>
      <HomesList key={at ? `${at.label}${at.lat}` : "all"} groups={groups} />
    </div>
  );
}
