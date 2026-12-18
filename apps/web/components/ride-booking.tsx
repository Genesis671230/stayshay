"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { ridesWhatsapp as stayshayWhatsapp } from "@/lib/contact";
import { VEHICLES, fare, type Vehicle } from "@/lib/rides";
import { pingWa } from "./wa-button";
import { trackLead } from "./analytics";
import { trackClick } from "./track";
import { Icon } from "./ui";

/**
 * One booking card for transfers and car rental. Contact details only at the end (commitment), the estimate
 * updates live, and the confirmation hands straight over to WhatsApp with the booking ref pre-typed.
 */

const today = () => new Date(Date.now() + 4 * 3_600_000).toISOString().slice(0, 10);
const field = "h-12 w-full rounded-[14px] border border-line bg-white px-3.5 text-[15px] outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10";
const label = "mb-1.5 block text-[12.5px] font-semibold text-ink-2";
/** The car photo that sits on top of the form and changes with the choice (representative, model or similar). */
const CAR_PHOTO: Record<string, string> = { sedan: "/visuals/rides/luxury.webp", suv: "/visuals/rides/suv.webp", van: "/visuals/rides/fleet-vclass.webp", luxury: "/visuals/rides/arrivals.webp", Economy: "/visuals/rides/luxury.webp", Sedan: "/visuals/rides/luxury.webp", SUV: "/visuals/rides/suv.webp", "7-seater / van": "/visuals/rides/fleet-vclass.webp", Luxury: "/visuals/rides/arrivals.webp" };
const chip = (on: boolean) => `rounded-[12px] border px-3 py-2 text-[13.5px] font-semibold transition active:scale-[.97] ${on ? "border-brand bg-brand text-white shadow-[0_8px_18px_-10px_rgb(18_61_46/0.8)]" : "border-line bg-white text-ink-2 hover:border-brand/40"}`;

export function RideBooking(props: { mode: "transfer"; from?: string; to?: string; km?: number; fareKey?: string; airport?: boolean } | { mode: "rental"; what: string; city: string; car?: string; driver?: boolean }) {
  const [v, setV] = useState<Vehicle>("sedan");
  const [f, setF] = useState({ from: props.mode === "transfer" ? props.from ?? "" : "", to: props.mode === "transfer" ? props.to ?? "" : "", date: today(), time: "", passengers: 1, bags: 1, flight: "", car: (props.mode === "rental" && props.car) || "Economy", duration: "1 month", driver: props.mode === "rental" ? !!props.driver : false, name: "", phone: "", email: "", note: "", website: "" });
  const [pay, setPay] = useState(false);
  const [state, setState] = useState<{ busy?: boolean; done?: string; errors?: Record<string, string>; error?: string }>({});
  const km = props.mode === "transfer" ? props.km : undefined;
  const fk = props.mode === "transfer" ? props.fareKey : undefined;
  const est = useMemo(() => (km ? fare(km, v, fk) : undefined), [km, v, fk]);
  useEffect(() => {
    const on = (e: Event) => {
      const k = (e as CustomEvent<string>).detail;
      if (VEHICLES.some((x) => x.key === k)) setV(k as Vehicle);
    };
    window.addEventListener("ride:pick", on);
    return () => window.removeEventListener("ride:pick", on);
  }, []);
  const set = (k: keyof typeof f, val: string | number | boolean) => setF((x) => ({ ...x, [k]: val }));

  const summary =
    props.mode === "transfer"
      ? `${f.from || "?"} → ${f.to || "?"} on ${f.date}${f.time ? ` at ${f.time}` : ""}, ${VEHICLES.find((x) => x.key === v)?.name}, ${f.passengers} passenger(s)${f.flight ? `, flight ${f.flight}` : ""}`
      : `${props.what} in ${props.city}: ${f.car}${f.driver ? " with driver" : ""}, from ${f.date} for ${f.duration}`;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState({ busy: true });
    trackClick("ride_form", props.mode === "transfer" ? `${f.from} → ${f.to}` : props.what);
    const body = props.mode === "transfer" ? { ...f, mode: "transfer", vehicle: v, estimate: est, pay: pay && !!est, page: location.pathname } : { ...f, mode: "rental", what: props.what, page: location.pathname };
    const r = await fetch("/api/ride", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
    const j = (await r?.json().catch(() => null)) as { ok?: boolean; id?: string; payUrl?: string | null; errors?: Record<string, string>; error?: string } | null;
    if (j?.ok) {
      trackLead("ride", { ride_mode: props.mode });
      if (j.payUrl) {
        trackClick("ride_pay", `${j.id} AED ${est}`);
        location.href = j.payUrl;
        return;
      }
      setState({ done: j.id });
    }
    else setState({ errors: j?.errors, error: j?.error ?? (j?.errors ? undefined : "Something went wrong. Book on WhatsApp instead.") });
  };

  if (state.done) {
    const msg = `Hi Patricia, I just booked ${summary}. Ref ${state.done}. Please confirm the driver and price.`;
    return (
      <div id="book" className="ride-pop scroll-mt-24 rounded-[24px] bg-white p-6 text-center shadow-[0_24px_60px_-30px_rgb(18_61_46/0.45)] ring-1 ring-line">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-[#e8f8ee] text-brand">
          <Icon name="check" size={28} />
        </span>
        <p className="font-display mt-4 text-[26px] leading-tight">Request received</p>
        <p className="mt-1 text-[14.5px] text-ink-2">Ref {state.done}. We confirm the car and a fixed price within minutes.</p>
        <p className="mt-3 rounded-[14px] bg-surface px-4 py-3 text-left text-[13.5px] text-ink-2">{summary}</p>
        <a
          href={stayshayWhatsapp(msg)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => pingWa("ride", `${state.done} ${summary}`.slice(0, 80))}
          className="mt-5 flex h-12 items-center justify-center gap-2 rounded-full bg-[#25D366] text-[15px] font-bold text-white hover:brightness-105"
        >
          <Icon name="whatsapp" size={18} /> Confirm faster on WhatsApp
        </a>
      </div>
    );
  }

  const err = state.errors ?? {};
  // Urgent? One tap opens WhatsApp with whatever is filled in so far; no form needed.
  const nowMsg =
    props.mode === "transfer"
      ? `Hi Patricia, I need a ride NOW${f.from || f.to ? `: ${f.from || "my location"} → ${f.to || "?"}` : ""}${est ? ` (${VEHICLES.find((x) => x.key === v)?.name}, ~AED ${est})` : ""}. Please send a driver.`
      : `Hi Patricia, I need ${props.what.toLowerCase()} in ${props.city} as soon as possible: ${f.car}${f.driver ? " with driver" : ""}, ${f.duration}.`;
  const urgent = (
    <a
      href={stayshayWhatsapp(nowMsg)}
      target="_blank"
      rel="noopener noreferrer"
      data-track="ride_whatsapp_now"
      onClick={() => {
        pingWa("ride", `now ${props.mode === "transfer" ? `${f.from} → ${f.to}` : props.what}`.slice(0, 80));
        trackClick("ride_whatsapp_now", props.mode === "transfer" ? `${f.from} → ${f.to}` : props.what);
      }}
      className="flex items-center gap-3 rounded-[18px] bg-[#25D366] p-3 pr-4 text-white transition hover:brightness-105 active:scale-[.99]"
    >
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white/20">
        <Icon name="whatsapp" size={22} />
      </span>
      <span className="min-w-0 flex-1 leading-tight">
        <span className="block text-[15.5px] font-bold">Urgent? Book on WhatsApp now</span>
        <span className="block text-[12.5px] text-white/85">One tap, no form. A real person replies in minutes.</span>
      </span>
      <span className="shrink-0 text-[18px]" aria-hidden>
        →
      </span>
    </a>
  );
  return (
    <form id="book" onSubmit={submit} className="scroll-mt-24 overflow-hidden rounded-[24px] bg-white shadow-[0_24px_60px_-30px_rgb(18_61_46/0.45)] ring-1 ring-line">
      <div className="relative h-[150px] overflow-hidden bg-brand-deep md:h-[170px]">
        {Object.entries(CAR_PHOTO)
          .filter(([k]) => (props.mode === "transfer" ? k === k.toLowerCase() : k !== k.toLowerCase()))
          .map(([k, src]) => (
            <Image key={k} src={src} alt="" fill sizes="520px" className={`object-cover transition-opacity duration-700 ${(props.mode === "transfer" ? v : f.car) === k ? "opacity-100" : "opacity-0"}`} />
          ))}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(6_25_15/0)_30%,rgb(6_25_15/0.88)_100%)]" aria-hidden />
        <p className="absolute bottom-3 left-5 right-5 flex items-end justify-between gap-3 text-white">
          <span className="font-display text-[22px] leading-tight">{props.mode === "transfer" ? VEHICLES.find((x) => x.key === v)?.name : f.car}</span>
          <span className="text-[11.5px] text-white/70">{props.mode === "transfer" ? VEHICLES.find((x) => x.key === v)?.examples : "Representative photo"}</span>
        </p>
      </div>
      <div className="p-5 md:p-6">
      {urgent}
      <p className="my-4 flex items-center gap-3 text-[12px] font-semibold uppercase tracking-[0.12em] text-muted">
        <span className="h-px flex-1 bg-line" /> or book with the form <span className="h-px flex-1 bg-line" />
      </p>
      <input type="text" name="website" value={f.website} onChange={(e) => set("website", e.target.value)} className="hidden" tabIndex={-1} autoComplete="off" aria-hidden />
      {props.mode === "transfer" ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <label>
              <span className={label}>Pick-up</span>
              <input className={field} value={f.from} onChange={(e) => set("from", e.target.value)} placeholder="Airport, area or hotel" required />
            </label>
            <label>
              <span className={label}>Drop-off</span>
              <input className={field} value={f.to} onChange={(e) => set("to", e.target.value)} placeholder="Area, building or hotel" required />
            </label>
          </div>
          <div className="mt-4">
            <span className={label}>Car</span>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {VEHICLES.map((x) => (
                <button
                  type="button"
                  key={x.key}
                  onClick={() => setV(x.key)}
                  className={`rounded-[14px] border p-2.5 text-left transition active:scale-[.97] ${v === x.key ? "border-brand bg-[#f0faf4] ring-2 ring-brand/20" : "border-line hover:border-line-strong"}`}
                >
                  <span className="block text-[13.5px] font-bold">{x.name}</span>
                  <span className="block text-[11.5px] text-muted">{x.seats} · {x.bags}</span>
                  {km ? <span className="font-figure mt-1 block text-[13px] font-bold text-brand">~AED {fare(km, x.key, fk)}</span> : null}
                </button>
              ))}
            </div>
          </div>
        </>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <span className={label}>Car type</span>
            <div className="flex flex-wrap gap-2">
              {["Economy", "Sedan", "SUV", "7-seater / van", "Luxury"].map((c) => (
                <button type="button" key={c} aria-pressed={f.car === c} onClick={() => set("car", c)} className={chip(f.car === c)}>
                  {c}
                </button>
              ))}
            </div>
          </div>
          <div className="sm:col-span-2">
            <span className={label}>How long</span>
            <div className="flex flex-wrap gap-2">
              {["1 day", "2–3 days", "1 week", "2 weeks", "1 month", "3 months", "6 months+"].map((c) => (
                <button type="button" key={c} aria-pressed={f.duration === c} onClick={() => set("duration", c)} className={chip(f.duration === c)}>
                  {c}
                </button>
              ))}
            </div>
          </div>
          <label className="flex items-center gap-2 text-[14px] sm:col-span-2">
            <input type="checkbox" checked={f.driver} onChange={(e) => set("driver", e.target.checked)} className="size-4 accent-[#1f7a57]" /> I want a driver too
          </label>
        </div>
      )}

      <div className="mt-4 grid grid-cols-2 gap-3">
        <label>
          <span className={label}>{props.mode === "rental" ? "Start date" : "Date"}</span>
          <input type="date" className={field} value={f.date} min={today()} onChange={(e) => set("date", e.target.value)} required />
        </label>
        <label>
          <span className={label}>Time</span>
          <input type="time" className={field} value={f.time} onChange={(e) => set("time", e.target.value)} />
        </label>
        {props.mode === "transfer" && (
          <>
            <label>
              <span className={label}>Passengers</span>
              <input type="number" min={1} max={20} className={field} value={f.passengers} onChange={(e) => set("passengers", Number(e.target.value))} />
            </label>
            <label>
              <span className={label}>{props.airport ? "Flight no." : "Bags"}</span>
              {props.airport ? <input className={field} value={f.flight} onChange={(e) => set("flight", e.target.value)} placeholder="EK 501" /> : <input type="number" min={0} max={20} className={field} value={f.bags} onChange={(e) => set("bags", Number(e.target.value))} />}
            </label>
          </>
        )}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label>
          <span className={label}>Your name</span>
          <input className={field} value={f.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" required />
          {err.name && <span className="mt-1 block text-[12px] text-[#c2410c]">{err.name}</span>}
        </label>
        <label>
          <span className={label}>WhatsApp number</span>
          <input className={field} value={f.phone} onChange={(e) => set("phone", e.target.value)} inputMode="tel" autoComplete="tel" placeholder="05x xxx xxxx" required />
          {err.phone && <span className="mt-1 block text-[12px] text-[#c2410c]">{err.phone}</span>}
        </label>
      </div>
      <label className="mt-3 block">
        <span className={label}>Email for your receipt (optional)</span>
        <input type="email" className={field} value={f.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" placeholder="you@email.com" />
      </label>
      <label className="mt-3 block">
        <span className={label}>Note (optional)</span>
        <input className={field} value={f.note} onChange={(e) => set("note", e.target.value)} placeholder="Child seat, extra stop, building name…" />
      </label>

      {state.error && <p className="mt-3 text-[13px] text-[#c2410c]">{state.error}</p>}
      {props.mode === "transfer" && est ? (
        <>
          <button
            disabled={state.busy}
            onClick={() => setPay(true)}
            className="mt-5 flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[#ff5a36] text-[16px] font-bold text-white shadow-[0_14px_30px_-14px_rgb(255_90_54/0.9)] transition hover:brightness-105 active:scale-[.98] disabled:opacity-60"
          >
            <Icon name="car" size={18} />
            {state.busy && pay ? "Opening secure payment…" : `Book & pay AED ${est} by card`}
          </button>
          <button
            disabled={state.busy}
            onClick={() => setPay(false)}
            className="mt-2.5 flex h-12 w-full items-center justify-center rounded-full border border-line-strong bg-white text-[15px] font-semibold text-ink transition hover:border-ink disabled:opacity-60"
          >
            {state.busy && !pay ? "Sending…" : "Book now, pay the driver"}
          </button>
          <p className="mt-2.5 text-center text-[12px] text-muted">Fixed price, tolls and parking included. Full refund if we can’t confirm your car; free cancellation up to 6 hours before.</p>
        </>
      ) : (
        <>
          <button
            disabled={state.busy}
            className="mt-5 flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[#ff5a36] text-[16px] font-bold text-white shadow-[0_14px_30px_-14px_rgb(255_90_54/0.9)] transition hover:brightness-105 active:scale-[.98] disabled:opacity-60"
          >
            <Icon name="car" size={18} />
            {state.busy ? "Sending…" : props.mode === "transfer" ? "Request a fixed price" : "Get rental quotes"}
          </button>
          <p className="mt-2.5 text-center text-[12px] text-muted">No payment now. We send a fixed price and a secure card link on WhatsApp. Free cancellation up to 6 hours before.</p>
        </>
      )}
      </div>
    </form>
  );
}
