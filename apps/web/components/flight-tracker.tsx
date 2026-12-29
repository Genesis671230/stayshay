"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AIRPORTS, airportByCode, clock, flightNumber, uaeDay, type Flight } from "@/lib/flight-format";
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
  return ["dxb", "dxb-t1", "dxb-t2", "dxb-t3", "dwc", "auh", "shj", "rkt", "fjr", "aan"].includes(id) ? { ...airportPin(id as AirportId), ok: true } : { name: `${a.name} (${a.code})`, lat: a.lat, lng: a.lng, ok: true };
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

/** True when a UAE clock says the flight should already be up. Only judged for flights that leave from here. */
const overdue = (f: Flight) => !airportByCode(f.from.code) || f.from.latest! < new Date(Date.now() + 4 * 3_600_000).toISOString().slice(0, 16).replace("T", " ");

function FlightCard({ f }: { f: Flight }) {
  const moved = !!f.to.latest && !!f.to.planned && f.to.latest !== f.to.planned;
  const left = !!f.from.latest && !!f.from.planned && f.from.latest !== f.from.planned;
  // No take-off reported, yet the time has passed: the airport can't say where it is, so no line is drawn.
  const unsure = f.phase === "before" && !!f.to.planned && f.to.code !== "" && !!f.from.latest && overdue(f);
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
      {f.phase !== "off" && !unsure && (
        <div className="my-4 flex items-center" role="img" aria-label={part >= 1 ? "Landed" : part > 0 ? `About ${Math.round(part * 100)}% of the way` : "Not left yet"}>
          <span className="size-3 shrink-0 rounded-full bg-brand" />
          <span className="h-[3px] bg-brand" style={{ flex: part }} />
          {part < 1 && <Icon name="plane" size={24} className="mx-0.5 shrink-0 text-brand" />}
          <span className="h-[3px] bg-line" style={{ flex: 1 - part }} />
          <span className={`size-3 shrink-0 rounded-full ${part >= 1 ? "bg-brand" : "bg-line-strong"}`} />
        </div>
      )}
      <dl className={unsure ? "mt-4" : ""}>
        {f.from.planned && <Row label={f.phase === "before" || f.phase === "off" ? "Departure" : "Left"}>{clock(f.from.latest)} {left && <Was t={f.from.planned} />}</Row>}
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
  const [state, setState] = useState<{ busy?: boolean; error?: string; flights?: Flight[]; number?: string; listed?: boolean }>({});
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

  // A shared link opens straight on the flight.
  useEffect(() => {
    const p = new URLSearchParams(location.search);
    const date = p.get("date") ?? uaeDay();
    const number = p.get("flight") ?? "";
    setQ({ number, date });
    if (number) void look(number, date);
  }, [look]);

  /** Already on the board, so it opens without spending a lookup. */
  const pick = (f: Flight) => {
    const date = (f.to.planned ?? f.from.planned ?? "").slice(0, 10) || uaeDay();
    setQ({ number: f.number, date });
    setState({ flights: [f], number: f.number, listed: true });
    trackClick("flight_pick", f.number);
    history.replaceState(null, "", `?flight=${f.number.replace(/\s/g, "")}&date=${date}`);
    requestAnimationFrame(() => out.current?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));
  };

  // While it is in the air, keep the times fresh (the server shares one answer for 10 minutes).
  const flying = !state.listed && !!state.flights?.some((f) => f.phase === "air");
  useEffect(() => {
    if (!flying) return;
    const t = setInterval(() => !document.hidden && void look(state.number!, q.date, true), 600_000);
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

  const pickUp = !abroad && (
      <section className="mx-auto max-w-[760px] px-5 pt-11">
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
  );
  const list = <FlightBoard start={airport ?? "DXB"} onPick={pick} />;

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
      {legs.length ? <>{pickUp}{list}</> : <>{list}{pickUp}</>}
    </>
  );
}

type Side = "arrivals" | "departures";
/** Every arrival and departure at the airport, searchable. A tap opens the flight without another lookup. */
function FlightBoard({ start, onPick }: { start: string; onPick: (f: Flight) => void }) {
  const [code, setCode] = useState(start);
  const [side, setSide] = useState<Side>("arrivals");
  const [find, setFind] = useState("");
  const [show, setShow] = useState(15);
  const [state, setState] = useState<{ rows?: Flight[]; at?: number; until?: number; error?: string }>({});
  const load = useCallback((c: string, d: Side) => {
    setState({});
    setShow(15);
    let old = false;
    void fetch(`/api/flight?airport=${c}&dir=${d}`)
      .then((r) => r.json())
      .catch(() => null)
      .then((j: { ok: boolean; rows?: Flight[]; at?: number; until?: number; error?: string } | null) => {
        if (old) return;
        setState(j?.ok ? { rows: j.rows ?? [], at: j.at, until: j.until } : { error: j?.error === "slow" ? WRONG.slow : "This board isn't available right now. Search by flight number above instead." });
      });
    return () => void (old = true);
  }, []);
  useEffect(() => load(code, side), [load, code, side]);

  const words = find.toLowerCase().split(/\s+/).filter(Boolean);
  const rows = (state.rows ?? []).filter((f) => {
    const e = side === "arrivals" ? f.from : f.to;
    const text = `${f.number} ${f.number.replace(/\s/g, "")} ${f.airline} ${e.city} ${e.name} ${e.code} ${f.status}`.toLowerCase();
    return words.every((w) => text.includes(w));
  });
  const today = uaeDay();
  const uae = (ms?: number) => (ms ? new Date(ms + 4 * 3_600_000).toISOString().slice(11, 16) : "");
  const pill = (on: boolean) => `h-11 shrink-0 rounded-[12px] border px-4 text-[14px] font-semibold text-ink ${on ? "border-lime bg-lime" : "border-line bg-white hover:border-brand"}`;
  const name = airportByCode(code)?.short ?? code;

  return (
    <section className="mx-auto max-w-[760px] px-5 pt-11" data-track-section="flight_board">
      <h2 className="text-[20px] font-bold md:text-[28px] md:tracking-[-0.02em]">Every flight at {name}</h2>
      <div className="no-scrollbar -mx-5 mt-4 flex gap-2 overflow-x-auto px-5" role="group" aria-label="Airport">
        {AIRPORTS.map((a) => (
          <button key={a.code} type="button" aria-pressed={a.code === code} aria-label={a.name} onClick={() => (setCode(a.code), trackClick("flight_board", a.code))} className={pill(a.code === code)}>
            {a.code}
          </button>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-2 border-b border-line" role="group" aria-label="Direction">
        {(["arrivals", "departures"] as const).map((d) => (
          <button key={d} type="button" aria-pressed={side === d} onClick={() => setSide(d)} className={`-mb-px h-12 border-b-[3px] text-[16px] font-bold ${side === d ? "border-brand text-ink" : "border-transparent text-ink-2 hover:text-ink"}`}>
            {d === "arrivals" ? "Landing" : "Leaving"}
          </button>
        ))}
      </div>
      <TextField label="Find a flight" className="mt-3" type="search" value={find} onChange={(e) => (setFind(e.target.value), setShow(15))} placeholder="City, airline or number" autoComplete="off" maxLength={40} />
      {state.error && <p role="alert" className="mt-4 text-[16px] text-ink-2">{state.error}</p>}
      {!state.rows && !state.error && (
        <div className="mt-3" role="status" aria-label="Loading flights">
          {Array.from({ length: 6 }, (_, i) => <span key={i} className="flex h-[68px] items-center border-t border-line first:border-0"><span className="h-5 w-full animate-pulse rounded-[8px] bg-surface" /></span>)}
        </div>
      )}
      {state.rows && (
        <>
          <p className="mt-3 text-[14px] text-ink-2" role="status">
            {rows.length} {rows.length === 1 ? "flight" : "flights"} until {uae(state.until)}{(state.until ?? 0) - Date.now() > 8 * 3_600_000 && state.until && new Date(state.until + 4 * 3_600_000).toISOString().slice(0, 10) !== today ? " tomorrow" : ""}. Updated {uae(state.at)}.
          </p>
          <ul className="mt-2">
            {rows.slice(0, show).map((f, i) => {
              const [here, far] = side === "arrivals" ? [f.to, f.from] : [f.from, f.to];
              const date = here.latest?.slice(0, 10) ?? "";
              const prev = i ? (side === "arrivals" ? rows[i - 1].to : rows[i - 1].from).latest?.slice(0, 10) : today;
              const off = f.phase === "off" || f.status === "Delayed";
              return (
                <li key={`${f.number}${here.planned}`}>
                  {date !== prev && date > today && <p className="border-t border-line pb-1 pt-5 text-[14px] font-bold">{day(here.latest)}</p>}
                  <button type="button" onClick={() => onPick(f)} className="flex w-full items-center gap-3 border-t border-line py-3 text-left hover:bg-surface">
                    <span className="w-[52px] shrink-0">
                      <span className="block text-[16px] font-bold">{clock(here.latest)}</span>
                      {here.planned !== here.latest && <s className="block text-[14px] text-ink-2">{clock(here.planned)}</s>}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[16px] font-semibold">{far.city || far.code || f.airline}</span>
                      <span className="block truncate text-[14px] text-ink-2">{[f.number, f.airline, here.terminal && `Terminal ${here.terminal}`].filter(Boolean).join(", ")}</span>
                    </span>
                    <span className={`shrink-0 text-right text-[14px] font-semibold ${off ? "text-[#a8320f]" : f.phase === "before" ? "text-ink-2" : "text-brand"}`}>{f.status}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          {!rows.length && <p className="border-t border-line py-4 text-[16px] text-ink-2">{find ? `No flight matches "${find}" here. Try a city, or another airport.` : "No more flights are listed for now."}</p>}
          {rows.length > show && (
            <button type="button" onClick={() => setShow(show + 50)} className="mt-2 h-[52px] w-full rounded-[12px] border border-line-strong bg-white text-[16px] font-bold text-ink hover:border-brand">
              Show more ({rows.length - show})
            </button>
          )}
        </>
      )}
    </section>
  );
}
