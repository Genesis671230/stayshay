"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { airportByCode, clock, flightNumber, uaeDay, type BoardRow, type Flight } from "@/lib/flight-format";
import { airportPin, type AirportId } from "@/lib/trips";
import { RideBooking } from "./ride-booking";
import type { Spot } from "./place-input";
import { trackClick } from "./track";
import { Icon } from "./ui";

const field = "mt-0.5 block h-7 w-full min-w-0 bg-transparent text-[16px] text-ink outline-none placeholder:text-muted";
const box = "block min-w-0 rounded-[12px] border border-line bg-white px-4 py-2 focus-within:border-brand focus-within:ring-2 focus-within:ring-lime";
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
    <div className="flex items-baseline justify-between gap-4 border-t border-line py-3.5 text-[16px]">
      <dt className="text-ink-2">{label}</dt>
      <dd className="text-right font-bold text-ink">{children}</dd>
    </div>
  );
}

function FlightCard({ f }: { f: Flight }) {
  const moved = !!f.to.latest && !!f.to.planned && f.to.latest !== f.to.planned;
  const left = !!f.from.latest && !!f.from.planned && f.from.latest !== f.from.planned;
  return (
    <article className="rounded-[16px] border border-line bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-[20px] font-bold leading-tight">{f.number}</h2>
          <p className="mt-0.5 text-[14px] text-ink-2">{[f.airline, day(f.to.latest ?? f.from.latest)].filter(Boolean).join(", ")}</p>
        </div>
        <span className={`shrink-0 rounded-[8px] px-3 py-1.5 text-[14px] font-semibold ${f.phase === "off" || f.status === "Delayed" ? "bg-[#fff0eb] text-[#a8320f]" : "bg-lime text-ink"}`}>{f.status}</span>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-4">
        {[f.from, f.to].map((e, i) => (
          <div key={i} className={`min-w-0 ${i ? "text-right" : ""}`}>
            <p className="text-[28px] font-bold leading-none">{e.code || "?"}</p>
            <p className="mt-1 text-[14px] text-ink-2">{e.city}</p>
          </div>
        ))}
      </div>
      {f.progress != null && (
        <div className="my-4 flex items-center gap-1" aria-hidden>
          <span className="h-[3px] rounded-full bg-brand" style={{ flex: f.progress }} />
          <Icon name="plane" size={22} className="shrink-0 text-brand" />
          <span className="h-[3px] rounded-full bg-line" style={{ flex: 1 - f.progress }} />
        </div>
      )}
      <dl className="mt-4">
        {f.from.planned && (
          <Row label={f.phase === "before" || f.phase === "off" ? "Leaves" : "Left"}>
            {clock(f.from.latest)} {left && <span className="text-[14px] font-normal text-ink-2">was {clock(f.from.planned)}</span>}
          </Row>
        )}
        {f.to.planned && (
          <Row label={f.phase === "done" ? "Landed" : "Lands"}>
            {clock(f.to.latest)} {moved && <span className="text-[14px] font-normal text-ink-2">was {clock(f.to.planned)}</span>}
          </Row>
        )}
        {f.phase === "before" && (f.from.terminal || f.from.gate) && <Row label="Leaves from">{[f.from.terminal && `Terminal ${f.from.terminal}`, f.from.gate && `Gate ${f.from.gate}`].filter(Boolean).join(", ")}</Row>}
        {f.to.terminal && <Row label="Arrives at">Terminal {f.to.terminal}</Row>}
        {f.to.belt && <Row label="Bags">Belt {f.to.belt}</Row>}
      </dl>
      <p className="border-t border-line pt-3.5 text-[14px] text-ink-2">Local time at each airport. {f.live ? "Live from the airport." : "Timetable only, so check with the airline before you leave."}</p>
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

  return (
    <>
      <section className="bg-brand-deep text-white">
        <form
          className="mx-auto max-w-[760px] px-5 pb-8 pt-8 md:pb-12 md:pt-14"
          onSubmit={(e) => {
            e.preventDefault();
            void look(q.number, q.date || uaeDay());
          }}
        >
          <h1 className="text-[32px] font-bold leading-[1.1] tracking-[-0.03em] text-balance md:text-[40px]">{title}</h1>
          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            <label className={box}>
              <span className="block text-[12px] font-semibold text-ink-2">Flight number</span>
              <input className={field} value={q.number} onChange={(e) => setQ({ ...q, number: e.target.value })} placeholder="EK 203" autoCapitalize="characters" autoComplete="off" spellCheck={false} maxLength={9} required />
            </label>
            <label className={box}>
              <span className="block text-[12px] font-semibold text-ink-2">Date</span>
              <input className={field} type="date" value={q.date} onChange={(e) => setQ({ ...q, date: e.target.value })} required />
            </label>
            <button type="submit" disabled={state.busy} className="h-[56px] rounded-[12px] bg-lime text-[16px] font-bold text-ink transition hover:brightness-95 disabled:opacity-60 sm:col-span-2">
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
        <section className="mx-auto max-w-[760px] px-3 pt-8 sm:px-5">
          <h2 className="mb-4 px-2 text-[20px] font-bold sm:px-0">{landing && leg ? `Someone to meet ${leg.number}?` : leaving && leg ? `A ride to catch ${leg.number}?` : "Need a pick-up?"}</h2>
          <RideBooking
            key={leg ? `${leg.number}${leg.to.planned}` : "any"}
            mode="transfer"
            from={landing ?? (leaving ? undefined : (here ?? undefined))}
            to={leaving ?? undefined}
            flight={leg && { number: leg.number, lands: landing ? leg.to.latest : null, leaves: leaving ? leg.from.latest : null }}
          />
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
