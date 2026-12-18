"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { ridesWhatsapp as stayshayWhatsapp } from "@/lib/contact";
import { pingWa } from "./wa-button";
import { trackLead } from "./analytics";
import { trackClick } from "./track";
import { Icon } from "./ui";

/**
 * The ride booking stage: the chosen car fills one side (real photo, cross-fades as you pick), the form sits on
 * the other. No native dropdowns: every choice is a branded chip, card or stepper. Urgent people get one tap to
 * WhatsApp at the top. Saves through /api/ride (Admin → Rides + Telegram).
 */

export type RideCar = { key: string; name: string; class: string; seats: number; bags: number; photo: string; price: number; minHours: number };

type Props = {
  service: string;
  serviceName: string;
  unitLabel: string;
  unit: "transfer" | "safari" | "hour" | "day" | "month" | "package5";
  area: string;
  cars: RideCar[];
  destinations: string[];
  wa: string;
  dark?: boolean;
};

const DAY = 86_400_000;
const iso = (t: number) => new Date(t + 4 * 3_600_000).toISOString().slice(0, 10);
const nice = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
const TIMES = ["07:00", "09:00", "11:00", "14:00", "15:30", "17:00", "19:00", "21:00"];
const aed = (n: number) => `AED ${n.toLocaleString("en")}`;

function Chip({ on, onClick, children, className = "" }: { on: boolean; onClick: () => void; children: React.ReactNode; className?: string }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick} className={`rounded-[12px] border px-3 py-2 text-[13.5px] font-semibold transition active:scale-[.97] ${on ? "border-brand bg-brand text-white shadow-[0_8px_18px_-10px_rgb(18_61_46/0.8)]" : "border-line bg-white text-ink-2 hover:border-brand/40"} ${className}`}>
      {children}
    </button>
  );
}

function Stepper({ value, min, max, onChange, label }: { value: number; min: number; max: number; onChange: (n: number) => void; label: string }) {
  return (
    <div className="flex h-12 items-center justify-between rounded-[14px] border border-line bg-white px-1.5">
      <button type="button" aria-label={`Fewer ${label}`} onClick={() => onChange(Math.max(min, value - 1))} className="grid size-9 place-items-center rounded-[10px] text-[18px] font-bold text-brand hover:bg-surface disabled:opacity-30" disabled={value <= min}>
        −
      </button>
      <span className="font-figure text-[15px] font-bold tabular-nums">
        {value} <span className="text-[12.5px] font-medium text-muted">{label}</span>
      </span>
      <button type="button" aria-label={`More ${label}`} onClick={() => onChange(Math.min(max, value + 1))} className="grid size-9 place-items-center rounded-[10px] text-[18px] font-bold text-brand hover:bg-surface disabled:opacity-30" disabled={value >= max}>
        +
      </button>
    </div>
  );
}

const lab = "mb-2 flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.1em] text-muted";
const field = "h-12 w-full rounded-[14px] border border-line bg-white px-3.5 text-[15px] outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10";

export function RideRequest({ service, serviceName, unitLabel, unit, area, cars, destinations, wa, dark = false }: Props) {
  const [carKey, setCarKey] = useState(cars[0]?.key ?? "");
  const car = cars.find((c) => c.key === carKey) ?? cars[0];
  const [day, setDay] = useState(iso(Date.now() + DAY));
  const [pick, setPick] = useState(false);
  const [time, setTime] = useState(unit === "safari" ? "15:30" : "09:00");
  const [hours, setHours] = useState(car?.minHours ?? 3);
  const [pax, setPax] = useState(2);
  const [dest, setDest] = useState(destinations[0] ?? "");
  const [from, setFrom] = useState(area);
  const [who, setWho] = useState({ name: "", phone: "", note: "", website: "" });
  const [state, setState] = useState<{ busy?: boolean; id?: string; errors?: Record<string, string>; error?: string }>({});

  const hourly = unit === "hour";
  const total = useMemo(() => (car ? (hourly ? car.price * Math.max(hours, car.minHours) : car.price) : 0), [car, hours, hourly]);
  const days = [
    [iso(Date.now()), "Today"],
    [iso(Date.now() + DAY), "Tomorrow"],
    [iso(Date.now() + 2 * DAY), nice(iso(Date.now() + 2 * DAY))],
  ] as const;

  const summary = `${serviceName}: ${car?.name ?? "car"} from ${from || area}${dest ? ` to ${dest}` : ""}, ${nice(day)} at ${time}${hourly ? `, ${Math.max(hours, car?.minHours ?? 1)} hours` : ""}, ${pax} ${pax === 1 ? "person" : "people"}${total ? `, from ${aed(total)}` : ""}`;

  if (!car) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState({ busy: true });
    trackClick("ride_request", `${service}: ${car.key}`.slice(0, 80));
    const body = {
      ...who,
      mode: "rental",
      what: serviceName,
      city: area,
      car: car.name,
      vehicle: car.key.slice(0, 20),
      duration: hourly ? `${Math.max(hours, car.minHours)} hours` : unitLabel,
      from: from || area,
      to: dest,
      date: day,
      time,
      passengers: pax,
      estimate: total || undefined,
      note: `${who.note} · ${summary}`.slice(0, 400),
      page: location.pathname,
    };
    const r = await fetch("/api/ride", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
    const j = (await r?.json().catch(() => null)) as { ok?: boolean; id?: string; errors?: Record<string, string>; error?: string } | null;
    if (j?.ok) {
      trackLead("ride", { ride_mode: service });
      setState({ id: j.id });
    } else setState({ errors: j?.errors, error: j?.error ?? (j?.errors ? undefined : "Something went wrong. Book on WhatsApp instead.") });
  };

  const err = state.errors ?? {};
  return (
    <div id="book" className={`scroll-mt-24 overflow-clip rounded-[28px] ring-1 lg:grid lg:grid-cols-[0.92fr_1.08fr] ${dark ? "bg-[#0b0b0c] ring-white/10" : "bg-white ring-line"} shadow-[0_40px_90px_-40px_rgb(6_25_15/0.55)]`}>
      {/* The car */}
      <div className="relative min-h-[300px] bg-brand-deep lg:min-h-full">
        <div className="relative h-[300px] overflow-hidden lg:sticky lg:top-[72px] lg:h-[min(640px,calc(100vh-90px))]">
        {cars.map((c) => (
          <Image key={c.key} src={c.photo} alt={`${c.name} or similar`} fill sizes="(min-width: 1024px) 45vw, 100vw" className={`object-cover transition-opacity duration-700 ${c.key === car.key ? "opacity-100" : "opacity-0"}`} />
        ))}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(6_25_15/0.1)_0%,rgb(6_25_15/0.15)_45%,rgb(6_25_15/0.92)_100%)]" aria-hidden />
        <div className="absolute inset-x-0 bottom-0 p-5 text-white md:p-6">
          <p className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-white/70">{car.class}</p>
          <p className="font-display mt-1 text-[28px] leading-tight md:text-[34px]">{car.name}</p>
          <p className="mt-1 text-[13.5px] text-white/80">
            {car.seats} seats · {car.bags} bags · model or similar
          </p>
          <div className="mt-4 flex items-end justify-between gap-3 border-t border-white/15 pt-4">
            <p>
              <span className="block text-[11.5px] uppercase tracking-[0.12em] text-white/60">{hourly ? `${Math.max(hours, car.minHours)} hours` : unitLabel}</span>
              <span className="font-figure text-[26px] font-bold tabular-nums">from {aed(total)}</span>
            </p>
            <span className="rounded-full bg-white/15 px-3 py-1 text-[11.5px] font-semibold backdrop-blur">Representative photo</span>
          </div>
        </div>
        </div>
      </div>

      {/* The form */}
      {state.id ? (
        <div className="ride-pop p-6 text-center md:p-8">
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-[#e8f8ee] text-brand">
            <Icon name="check" size={28} />
          </span>
          <p className="font-display mt-4 text-[26px] leading-tight">Request received</p>
          <p className="mt-1 text-[14.5px] text-ink-2">Ref {state.id}. We confirm the car, the driver and a written price on WhatsApp.</p>
          <p className="mt-3 rounded-[14px] bg-surface px-4 py-3 text-left text-[13.5px] text-ink-2">{summary}</p>
          <a href={stayshayWhatsapp(`Hi Patricia, I just booked ${summary}. Ref ${state.id}.`)} target="_blank" rel="noopener noreferrer" onClick={() => pingWa("ride", `${state.id} ${service}`)} className="mt-5 flex h-12 items-center justify-center gap-2 rounded-full bg-[#25D366] text-[15px] font-bold text-white">
            <Icon name="whatsapp" size={18} /> Confirm faster on WhatsApp
          </a>
        </div>
      ) : (
        <form onSubmit={submit} className="bg-white p-5 md:p-7">
          <input type="text" value={who.website} onChange={(e) => setWho({ ...who, website: e.target.value })} className="hidden" tabIndex={-1} autoComplete="off" aria-hidden />
          <a
            href={stayshayWhatsapp(`${wa}${summary}`)}
            target="_blank"
            rel="noopener noreferrer"
            data-track="ride_whatsapp_now"
            onClick={() => (pingWa("ride", `now ${service}`), trackClick("ride_whatsapp_now", service))}
            className="flex items-center gap-3 rounded-[16px] bg-[#25D366] p-2.5 pr-4 text-white transition hover:brightness-105"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white/20">
              <Icon name="whatsapp" size={20} />
            </span>
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block text-[14.5px] font-bold">Urgent? Book on WhatsApp now</span>
              <span className="block text-[12px] text-white/85">One tap, no form. A real person replies in minutes.</span>
            </span>
            <span aria-hidden>→</span>
          </a>

          <p className={`${lab} mt-5`}>1 · Choose your car</p>
          <div className="grid grid-cols-2 gap-2">
            {cars.map((c) => (
              <button
                type="button"
                key={c.key}
                aria-pressed={c.key === car.key}
                onClick={() => {
                  setCarKey(c.key);
                  setHours((h) => Math.max(h, c.minHours));
                }}
                className={`flex items-center gap-2.5 rounded-[14px] border p-2 text-left transition active:scale-[.98] ${c.key === car.key ? "border-brand bg-[#f0faf4] ring-2 ring-brand/20" : "border-line hover:border-brand/40"}`}
              >
                <span className="relative size-11 shrink-0 overflow-hidden rounded-[10px] bg-surface">
                  <Image src={c.photo} alt="" fill sizes="44px" className="object-cover" />
                </span>
                <span className="min-w-0 leading-tight">
                  <span className="block truncate text-[13px] font-bold">{c.name}</span>
                  <span className="font-figure block text-[12px] font-semibold text-brand">{aed(hourly ? c.price * c.minHours : c.price)}</span>
                </span>
              </button>
            ))}
          </div>

          {destinations.length > 1 && (
            <>
              <p className={`${lab} mt-5`}>2 · Where to</p>
              <div className="flex flex-wrap gap-2">
                {destinations.map((d) => (
                  <Chip key={d} on={dest === d} onClick={() => setDest(d)}>
                    {d}
                  </Chip>
                ))}
              </div>
            </>
          )}

          <p className={`${lab} mt-5`}>{destinations.length > 1 ? "3" : "2"} · When</p>
          <div className="flex flex-wrap gap-2">
            {days.map(([d, l]) => (
              <Chip key={d} on={!pick && day === d} onClick={() => (setDay(d), setPick(false))}>
                {l}
              </Chip>
            ))}
            <Chip on={pick} onClick={() => setPick(true)}>
              Pick a date
            </Chip>
          </div>
          {pick && <input type="date" className={`${field} mt-2`} min={iso(Date.now())} value={day} onChange={(e) => setDay(e.target.value)} />}
          {err.date && <span className="mt-1 block text-[12px] text-[#c2410c]">{err.date}</span>}
          <div className="mt-2 grid grid-cols-4 gap-1.5">
            {TIMES.map((t) => (
              <Chip key={t} on={time === t} onClick={() => setTime(t)} className="font-figure px-1 tabular-nums">
                {t}
              </Chip>
            ))}
          </div>

          <div className={`mt-4 grid gap-2 ${hourly ? "grid-cols-2" : "grid-cols-1"}`}>
            {hourly && <Stepper value={Math.max(hours, car.minHours)} min={car.minHours} max={12} onChange={setHours} label="hours" />}
            <Stepper value={pax} min={1} max={Math.max(1, car.seats)} onChange={setPax} label={pax === 1 ? "person" : "people"} />
          </div>

          <label className="mt-4 block">
            <span className={lab}>Pick-up address</span>
            <input className={field} value={from} onChange={(e) => setFrom(e.target.value)} placeholder={`Building, ${area}`} />
          </label>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <label>
              <span className={lab}>Your name</span>
              <input className={field} value={who.name} onChange={(e) => setWho({ ...who, name: e.target.value })} autoComplete="name" required />
              {err.name && <span className="mt-1 block text-[12px] text-[#c2410c]">{err.name}</span>}
            </label>
            <label>
              <span className={lab}>WhatsApp</span>
              <input className={field} value={who.phone} onChange={(e) => setWho({ ...who, phone: e.target.value })} inputMode="tel" autoComplete="tel" placeholder="05x xxx xxxx" required />
              {err.phone && <span className="mt-1 block text-[12px] text-[#c2410c]">{err.phone}</span>}
            </label>
          </div>
          <input className={`${field} mt-2`} value={who.note} onChange={(e) => setWho({ ...who, note: e.target.value })} placeholder="Anything else: child seat, decoration, extra stop…" />

          {state.error && <p className="mt-3 text-[13px] text-[#c2410c]">{state.error}</p>}
          <button disabled={state.busy} className="mt-4 flex h-[54px] w-full items-center justify-between rounded-full bg-brand pl-6 pr-2 text-white transition hover:brightness-110 active:scale-[.99] disabled:opacity-60">
            <span className="text-[16px] font-bold">{state.busy ? "Sending…" : "Request this car"}</span>
            <span className="font-figure rounded-full bg-white px-4 py-2 text-[14px] font-bold tabular-nums text-brand">from {aed(total)}</span>
          </button>
          <p className="mt-2.5 text-center text-[12px] text-muted">No payment now. You get the driver, the car plate and a written price before anything is charged.</p>
        </form>
      )}
    </div>
  );
}
