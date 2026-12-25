"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { airportByCode, clock, flightNumber, uaeDay, type BoardRow, type Flight } from "@/lib/flight-format";
import { airportPin, type AirportId } from "@/lib/trips";
import { RideBooking } from "./ride-booking";
import type { Spot } from "./place-input";
import Image from "next/image";
import { h1 } from "./blocks";
import { DayField, TextField, mainButton, onDark } from "./fields";
import { trackClick } from "./track";
import { Icon } from "./ui";

const day = (t: string | null) => (t ? new Date(`${t.slice(0, 10)}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }) : "");
const ORDER = { air: 0, before: 1, done: 2, off: 3 };
const WRONG: Record<string, string> = {
  number: "Enter a flight number, like EK 203.",
  date: "Pick a day from the last three days or later.",
  slow: "That's a lot of lookups. Try again in a few minutes.",
  off: "Flight details aren't available right now. You can still book the pick-up below.",
  busy: "Flight details are busy right now. Try again in a minute, or book the pick-up below.",
};

/** Our pick-up point at that airport, by terminal where we know it. Null outside the UAE. */
function pin(code: string, terminal: string | null): Spot | null {
  const a = airportByCode(code);
  if (!a) return null;
  const id = a.code === "DXB" && /^[123]$/.test(terminal ?? "") ? `dxb-t${terminal}` : a.slug;
  return ["dxb", "dxb-t1", "dxb-t2", "dxb-t3", "dwc", "auh", "shj"].includes(id) ? { ...airportPin(id as AirportId), ok: true } : { name: `${a.name} (${a.code})`, lat: a.lat, lng: a.lng, ok: true };
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-t border-line py-3 text-[16px]">
      <dt>{label}</dt>
      <dd className="text-right font-bold text-ink">{children}</dd>
    </div>
  );
}
const Was = ({ t }: { t: string | null }) => <span className="text-[14px] font-normal text-ink-2">was {clock(t)}</span>;

function FlightCard({ f }: { f: Flight }) {
  const moved = !!f.to.latest && !!f.to.planned && f.to.latest !== f.to.planned;
  const left = !!f.from.latest && !!f.from.planned && f.from.latest !== f.from.planned;
  const part = f.progress ?? (f.phase === "done" ? 1 : 0);
  return (
    <article className="rounded-[16px] border border-line bg-white px-5 pb-2 pt-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-[20px] font-bold leading-tight">{f.number}</h2>
          <p className="mt-1 text-[14px] text-ink-2">{[f.airline, day(f.to.latest ?? f.from.latest)].filter(Boolean).join(", ")}</p>
        </div>
        <span className={`shrink-0 rounded-[8px] px-3 py-1.5 text-[14px] font-semibold ${f.phase === "off" || f.status === "Delayed" ? "bg-[#fff0eb] text-[#a8320f]" : "bg-lime text-ink"}`}>{f.status}</span>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-4">
        {[f.from, f.to].map((e, i) => (
          <div key={i} className={`min-w-0 ${i ? "text-right" : ""}`}>
            <p className="text-[28px] font-bold leading-none tracking-[-0.02em]">{e.code || "?"}</p>
            <p className="mt-1.5 text-[14px] text-ink-2">{e.city}</p>
          </div>
        ))}
      </div>
      {f.phase !== "off" && (
        <div className="my-4 flex items-center" role="img" aria-label={part >= 1 ? "Landed" : part > 0 ? `About ${Math.round(part * 100)}% of the way` : "Not left yet"}>
          <span className="size-3 shrink-0 rounded-full bg-brand" />
          <span className="h-[3px] bg-brand" style={{ flex: part }} />
          {part < 1 && <Icon name="plane" size={24} className="mx-0.5 shrink-0 text-brand" />}
          <span className="h-[3px] bg-line" style={{ flex: 1 - part }} />
          <span className={`size-3 shrink-0 rounded-full ${part >= 1 ? "bg-brand" : "bg-line-strong"}`} />
        </div>
      )}
      <dl>
        {f.from.planned && <Row label={f.phase === "before" || f.phase === "off" ? "Leaves" : "Left"}>{clock(f.from.latest)} {left && <Was t={f.from.planned} />}</Row>}
        {f.phase === "before" && (f.from.terminal || f.from.gate) && <Row label="Leaves from">{[f.from.terminal && `Terminal ${f.from.terminal}`, f.from.gate && `Gate ${f.from.gate}`].filter(Boolean).join(", ")}</Row>}
        {f.to.planned && <Row label={f.phase === "done" ? "Landed" : "Landing"}>{clock(f.to.latest)} {moved && <Was t={f.to.planned} />}</Row>}
        {f.to.terminal && <Row label="Terminal">{f.to.terminal}</Row>}
        {f.to.belt && <Row label="Bags">Belt {f.to.belt}</Row>}
      </dl>
      <p className="border-t border-line py-3 text-[14px] leading-snug text-ink-2">Local time at each airport. {f.live ? "Live from the airport." : "Timetable only, so check with the airline before you leave."}</p>
    </article>
  );
}

/** Flight number and day in, live status out, then a pick-up with the airport already filled in. */
export function FlightTracker({ title, airport }: { title: string; airport?: string }) {
  const [q, setQ] = useState({ number: "", date: "" });
  const [state, setState] = useState<{ busy?: boolean; error?: string; flights?: Flight[]; number?: string }>({});
  const out = useRef<HTMLDivElement>(null);

  const look = useCallback(async (number: string, date: string, quiet = false) => {
    const n = flightNumber(number);
    if (!n) return setState({ error: "number" });
    if (!quiet) setState({ busy: true });
    const j = (await fetch(`/api/flight?number=${n}&date=${date}`).then((r) => r.json()).catch(() => null)) as { ok: boolean; flights?: Flight[]; error?: string } | null;
    if (quiet && !j?.ok) return;
    if (!j?.ok) return setState({ error: j?.error ?? "busy" });
    setState({ flights: j.flights ?? [], number: n });
    if (quiet) return;
    trackClick("flight_track", n);
    history.replaceState(null, "", `?flight=${n}&date=${date}`);
    requestAnimationFrame(() => out.current?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));
  }, []);

  // A shared link, or a tap on the arrivals list, opens straight on the flight.
  useEffect(() => {
    const p = new URLSearchParams(location.search);
    const date = p.get("date") ?? uaeDay();
    const number = p.get("flight") ?? "";
    setQ({ number, date });
    if (number) void look(number, date);
    const pick = (e: Event) => {
      const n = (e as CustomEvent<string>).detail;
      setQ({ number: n, date: uaeDay() });
      void look(n, uaeDay());
    };
    addEventListener("ss:flight", pick);
    return () => removeEventListener("ss:flight", pick);
  }, [look]);

  // While it is in the air, keep the times fresh (the server shares one answer for 3 minutes).
  const flying = !!state.flights?.some((f) => f.phase === "air");
  useEffect(() => {
    if (!flying) return;
    const t = setInterval(() => !document.hidden && void look(state.number!, q.date, true), 180_000);
    return () => clearInterval(t);
  }, [flying, state.number, q.date, look]);

  // One number can bring back last night's flight and tonight's: the one in the air leads, then the next to leave.
  const legs = [...(state.flights ?? [])].sort((x, y) => ORDER[x.phase] - ORDER[y.phase]);
  const leg = legs.find((f) => airportByCode(f.to.code) && f.phase !== "off") ?? legs.find((f) => airportByCode(f.from.code) && f.phase !== "off");
  const landing = leg ? pin(leg.to.code, leg.to.terminal) : null;
  const leaving = leg && !landing ? pin(leg.from.code, leg.from.terminal) : null;
  const abroad = legs.length > 0 && !landing && !leaving && legs.some((f) => f.phase !== "off");
  const here = airport ? pin(airport, null) : null;
  const code = landing && leg ? leg.to.code : leaving && leg ? leg.from.code : airport;

  return (
    <>
      <section className="bg-brand-deep text-white">
        <form
          className="mx-auto max-w-[760px] px-5 pb-7 pt-6 md:pb-12 md:pt-14"
          onSubmit={(e) => {
            e.preventDefault();
            void look(q.number, q.date || uaeDay());
          }}
        >
          <h1 className={`${h1} md:text-[40px]`}>{title}</h1>
          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            <TextField label="Flight number" value={q.number} onChange={(e) => setQ({ ...q, number: e.target.value })} placeholder="EK 203" autoCapitalize="characters" autoComplete="off" spellCheck={false} maxLength={9} required />
            <DayField label="Date" value={q.date} onChange={(date) => setQ({ ...q, date })} />
            <button type="submit" disabled={state.busy} className={`sm:col-span-2 ${mainButton} ${onDark}`}>
              {state.busy ? "Looking it up" : "Track this flight"}
            </button>
          </div>
          {state.error && <p role="alert" className="mt-3 text-[16px]">{WRONG[state.error] ?? WRONG.busy}</p>}
        </form>
      </section>
      <div ref={out} className="mx-auto max-w-[760px] scroll-mt-24 px-5" aria-live="polite">
        {state.flights && !legs.length && (
          <p className="pt-6 text-[16px] text-ink-2">
            We found no {state.number} flight on that day. Check the number on your ticket, or try the day it lands.
          </p>
        )}
        {legs.length > 0 && (
          <div className="grid gap-3 pt-6">
            {legs.map((f, i) => (
              <FlightCard key={i} f={f} />
            ))}
          </div>
        )}
        {abroad && <p className="pt-4 text-[16px] text-ink-2">Our cars are in the UAE, so we can&rsquo;t meet this one. You can still follow it here.</p>}
      </div>
      {!abroad && (
        <section className="mx-auto max-w-[760px] px-5 pt-7">
          <div className="rounded-[16px] bg-[#f3f6f4]">
            <span className="relative block h-[190px] overflow-hidden rounded-t-[16px] md:h-[260px]">
              <Image src={code === "AUH" ? "/visuals/gen/auh-arrivals.webp" : leaving ? "/visuals/gen/departures-curb.webp" : "/visuals/gen/terminal-arrivals.webp"} alt="" fill sizes="760px" className="object-cover" />
            </span>
            <div className="p-5">
              <h2 className="text-[20px] font-bold leading-tight">{landing && leg ? "Someone to meet this flight?" : leaving && leg ? "A ride to catch this flight?" : "Need a pick-up?"}</h2>
              <p className="mb-3.5 mt-1.5 text-[14px] leading-snug text-ink-2">{landing && leg ? "The flight, airport and landing time are already filled in." : leaving && leg ? "The flight and airport are already filled in. We suggest leaving three hours before." : "Track a flight above and we fill in the airport and the time, or book without one."}</p>
              <RideBooking
                key={leg ? `${leg.number}${leg.to.planned}` : "any"}
                mode="transfer"
                bare
                from={landing ?? (leaving ? undefined : (here ?? undefined))}
                to={leaving ?? undefined}
                flight={leg && (landing || leaving) ? { number: leg.number, lands: landing ? leg.to.latest : null, leaves: leaving ? leg.from.latest : null } : undefined}
              />
            </div>
          </div>
        </section>
      )}
    </>
  );
}

/** The next arrivals, loaded when asked for: each fresh board costs a call. */
export function ArrivalsBoard({ code, name }: { code: string; name: string }) {
  const [state, setState] = useState<{ busy?: boolean; rows?: BoardRow[]; error?: string }>({});
  const [all, setAll] = useState(false);
  const load = async () => {
    setState({ busy: true });
    trackClick("flight_board", code);
    const j = (await fetch(`/api/flight?airport=${code}`).then((r) => r.json()).catch(() => null)) as { ok: boolean; arrivals?: BoardRow[]; error?: string } | null;
    setState(j?.ok ? { rows: j.arrivals ?? [] } : { error: j?.error === "slow" ? WRONG.slow : "The arrivals list isn't available right now. Search by flight number instead." });
  };
  if (!state.rows)
    return (
      <>
        <button type="button" onClick={load} disabled={state.busy} className="mt-4 h-[52px] w-full rounded-[12px] border border-line-strong bg-white text-[16px] font-bold text-ink hover:border-brand disabled:opacity-60 sm:w-auto sm:px-8">
          {state.busy ? "Loading arrivals" : "Show the next arrivals"}
        </button>
        {state.error && <p role="alert" className="mt-3 text-[16px] text-ink-2">{state.error}</p>}
      </>
    );
  if (!state.rows.length) return <p className="mt-4 text-[16px] text-ink-2">No arrivals listed at {name} for the next six hours.</p>;
  return (
    <>
      <ul className="mt-3" aria-live="polite">
        {state.rows.slice(0, all ? undefined : 12).map((r) => (
          <li key={`${r.number}${r.planned}`} className="border-t border-line">
            <button type="button" onClick={() => dispatchEvent(new CustomEvent("ss:flight", { detail: r.number }))} className="flex w-full items-center gap-4 py-3 text-left hover:bg-surface">
              <span className="w-14 shrink-0 text-[16px] font-bold">{clock(r.latest)}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[16px] font-semibold">{r.city || r.airline}</span>
                <span className="block truncate text-[14px] text-ink-2">{[r.number, r.terminal && `Terminal ${r.terminal}`].filter(Boolean).join(", ")}</span>
              </span>
              <span className="shrink-0 text-[14px] text-ink-2">{r.status}</span>
            </button>
          </li>
        ))}
      </ul>
      {!all && state.rows.length > 12 && (
        <button type="button" onClick={() => setAll(true)} className="h-12 w-full border-t border-line text-[16px] font-bold text-brand">
          Show all {state.rows.length}
        </button>
      )}
    </>
  );
}
