"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { ridesWhatsapp as stayshayWhatsapp } from "@/lib/contact";
import { pingWa } from "./wa-button";
import { trackLead } from "./analytics";
import { trackClick } from "./track";
import { Icon } from "./ui";
import { PhoneField } from "./phone-field";
import { Choice, DayPicker, Stepper, WaQuote, dayIso, rideField as field, rideLabel as lab, type Day } from "./ride-form-parts";

/**
 * The ride booking stage: the chosen car fills one side (real photo, cross-fades as you pick), the form sits on
 * the other. The main button sends the finished plan on WhatsApp; leaving a name and number is the second way.
 * Saves through /api/ride (Admin → Rides + Telegram).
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

const nice = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
const aed = (n: number) => `AED ${n.toLocaleString("en")}`;

export function RideRequest({ service, serviceName, unitLabel, unit, area, cars, destinations, wa, dark = false }: Props) {
  const [carKey, setCarKey] = useState(cars[0]?.key ?? "");
  const car = cars.find((c) => c.key === carKey) ?? cars[0];
  const [when, setWhen] = useState<Day>({ pick: "tomorrow", date: "" });
  const [form, setForm] = useState(false);
  const [time, setTime] = useState(unit === "safari" ? "15:30" : "09:00");
  const [hours, setHours] = useState(car?.minHours ?? 3);
  const [pax, setPax] = useState(2);
  const [dest, setDest] = useState(destinations[0] ?? "");
  const [from, setFrom] = useState(area);
  const [who, setWho] = useState({ name: "", phone: "", note: "", website: "" });
  const [state, setState] = useState<{ busy?: boolean; id?: string; errors?: Record<string, string>; error?: string }>({});

  const hourly = unit === "hour";
  const total = useMemo(() => (car ? (hourly ? car.price * Math.max(hours, car.minHours) : car.price) : 0), [car, hours, hourly]);
  const day = dayIso(when);
  const summary = `${serviceName}: ${car?.name ?? "car"} from ${from || area}${dest ? ` to ${dest}` : ""}, ${day ? nice(day) : "date to agree"}${time ? ` at ${time}` : ""}${hourly ? `, ${Math.max(hours, car?.minHours ?? 1)} hours` : ""}, ${pax} ${pax === 1 ? "person" : "people"}${total ? `, from ${aed(total)}` : ""}`;

  if (!car) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return setForm(true);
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
      <div className="relative bg-brand-deep lg:min-h-full">
        <div className="relative h-[200px] overflow-hidden sm:h-[300px] lg:sticky lg:top-[72px] lg:h-[min(640px,calc(100vh-90px))]">
        {cars.map((c) => (
          <Image key={c.key} src={c.photo} alt={`${c.name} or similar`} fill sizes="(min-width: 1024px) 45vw, 100vw" className={`object-cover transition-opacity duration-700 ${c.key === car.key ? "opacity-100" : "opacity-0"}`} />
        ))}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(6_25_15/0.15)_0%,rgb(6_25_15/0.72)_50%,rgb(6_25_15/0.94)_100%)]" aria-hidden />
        <div className="absolute inset-x-0 bottom-0 p-4 text-white md:p-6">
          <p className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-white/70">{car.class}</p>
          <p className="font-display mt-0.5 text-[23px] leading-tight md:text-[34px]">{car.name}</p>
          <p className="mt-1 text-[13.5px] text-white/80">
            {car.seats} seats · {car.bags} bags · model or similar
          </p>
          <div className="mt-2 flex items-end justify-between gap-3 border-t border-white/15 pt-2 md:mt-4 md:pt-4">
            <p>
              <span className="block text-[11.5px] uppercase tracking-[0.12em] text-white/60">{hourly ? `${Math.max(hours, car.minHours)} hours` : unitLabel}</span>
              <span className="font-figure text-[20px] font-bold tabular-nums md:text-[26px]">from {aed(total)}</span>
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
        <form onSubmit={submit} className="bg-white p-4 text-ink sm:p-5 md:p-7">
          <input type="text" value={who.website} onChange={(e) => setWho({ ...who, website: e.target.value })} className="hidden" tabIndex={-1} autoComplete="off" aria-hidden />
          <p className={lab}>Choose your car</p>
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
                  <span className="font-figure block text-[12px] font-semibold text-brand">from {aed(hourly ? c.price * c.minHours : c.price)}</span>
                </span>
              </button>
            ))}
          </div>

          {destinations.length > 1 && (
            <>
              <p className={`${lab} mt-5`}>Where to</p>
              <div className="flex flex-wrap gap-2">
                {destinations.map((d) => (
                  <Choice key={d} on={dest === d} onClick={() => setDest(d)}>
                    {d}
                  </Choice>
                ))}
              </div>
            </>
          )}

          <p className={`${lab} mt-5`}>When</p>
          <DayPicker value={when} onChange={setWhen} />
          {err.date && <span className="mt-1 block text-[13px] text-[#c2410c]">{err.date}</span>}

          <div className="mt-3 grid grid-cols-2 gap-2">
            <label className="block min-w-0">
              <span className={lab}>Pick-up time</span>
              <input type="time" className={field} value={time} onChange={(e) => setTime(e.target.value)} />
            </label>
            <div className="min-w-0">
              <span className={lab}>People</span>
              <Stepper value={Math.min(pax, car.seats)} min={1} max={Math.max(1, car.seats)} onChange={setPax} noun="people" />
            </div>
            {hourly && (
              <div className="col-span-2 min-w-0">
                <span className={lab}>Hours</span>
                <Stepper value={Math.max(hours, car.minHours)} min={car.minHours} max={12} onChange={setHours} noun="hours" />
              </div>
            )}
          </div>

          <label className="mt-3 block">
            <span className={lab}>Pick-up address</span>
            <input className={field} value={from} onChange={(e) => setFrom(e.target.value)} placeholder={`Building, ${area}`} autoComplete="off" />
          </label>

          <WaQuote href={stayshayWhatsapp(`${wa}${summary}`)} onTap={() => (pingWa("ride", `now ${service}`), trackClick("ride_whatsapp_now", service))}>
            Get my price on WhatsApp
          </WaQuote>

          {!form ? (
            <button type="submit" className="mt-2 flex h-12 w-full items-center justify-center rounded-full border border-line-strong text-[15px] font-semibold text-ink transition hover:border-ink active:scale-[.98]">
              Or leave your number, we&rsquo;ll message you
            </button>
          ) : (
            <div className="mt-4 border-t border-line pt-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className={lab}>Your name</span>
                  <input className={field} value={who.name} onChange={(e) => setWho({ ...who, name: e.target.value })} autoComplete="name" autoFocus required />
                  {err.name && <span className="mt-1 block text-[13px] text-[#c2410c]">{err.name}</span>}
                </label>
                <div>
                  <span className={lab}>WhatsApp number</span>
                  <PhoneField value={who.phone} onChange={(v) => setWho({ ...who, phone: v })} required invalid={!!err.phone} />
                  {err.phone && <span className="mt-1 block text-[13px] text-[#c2410c]">{err.phone}</span>}
                </div>
              </div>
              <label className="mt-3 block">
                <span className={lab}>Anything we should know? (optional)</span>
                <input className={field} value={who.note} onChange={(e) => setWho({ ...who, note: e.target.value })} placeholder="Child seat, decoration, extra stop" />
              </label>
              <button disabled={state.busy} className="mt-4 flex h-[52px] w-full items-center justify-center rounded-full bg-brand text-[16px] font-bold text-white transition hover:brightness-110 active:scale-[.98] disabled:opacity-60">
                {state.busy ? "Sending…" : "Send my request"}
              </button>
            </div>
          )}
          {state.error && <p role="alert" className="mt-3 text-[14px] text-[#c2410c]">{state.error}</p>}
          <p className="mt-3 text-center text-[13px] text-muted">Nothing to pay now. You get a written price first.</p>
        </form>
      )}
    </div>
  );
}
