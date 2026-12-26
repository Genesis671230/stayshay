"use client";

import Image from "next/image";
import { useState } from "react";
import type { RideLive } from "@/lib/ride-format";
import { MAX_DAYS, aed, dayCount, offFor, rentTotal } from "@/lib/car-money";
import { trackBooking, trackLead } from "./analytics";
import { trackClick } from "./track";
import { DayField, PickField, TextField, dayLabel, fieldBox, fieldName, mainButton, onDark, onWhite, uaeDate, useToday } from "./fields";
import { FormSuccess, WaInstead } from "./form-success";
import { PhoneField } from "./phone-field";
import { PlaceInput, type Spot } from "./place-input";
import { Choice, Stepper } from "./ride-form-parts";
import { RideLiveCard } from "./ride-live";

export interface FormCar { slug: string; name: string; day: number; photo?: string }
const LENGTHS = [1, 2, 3, 4, 5, 6, 7, 10, 14, 21, 30];
const OCCASIONS = ["Birthday", "Proposal", "Anniversary", "New Year", "Just because"];

/** Pick a car and the days, see the total at once. Saved as a ride booking; the server works the total out again. */
export function SupercarForm({ cars, car, surprise, withDriver = false, startDays = 1, look = "card", onCar }: { /** "bare": inside a card that is already there. "dark": the wide bar on the homepage. */ look?: "card" | "bare" | "dark"; onCar?: (c: FormCar) => void; cars: FormCar[]; car: string; surprise?: string; withDriver?: boolean; startDays?: number }) {
  const today = useToday();
  const [slug, setSlug] = useState(car);
  const [days, setDays] = useState(startDays);
  const [day, setDay] = useState("");
  const [place, setPlace] = useState<Spot>({ name: "" });
  const [driver, setDriver] = useState(withDriver);
  const [secret, setSecret] = useState(!!surprise);
  const [occasion, setOccasion] = useState(surprise ?? OCCASIONS[0]);
  const [plan, setPlan] = useState("");
  const [who, setWho] = useState({ name: "", phone: "", website: "" });
  const [step, setStep] = useState(1);
  const [state, setState] = useState<{ busy?: boolean; done?: string; key?: string; ride?: RideLive; errors?: Record<string, string>; error?: string }>({});

  const c = cars.find((x) => x.slug === slug) ?? cars[0];
  const choose = (s: string) => {
    setSlug(s);
    const next = cars.find((x) => x.slug === s);
    if (next) (onCar?.(next), trackClick("supercar_pick", next.name));
  };
  const total = rentTotal(c, days);
  const date = day || (today ? uaeDate(1) : "");
  const what = driver ? `${c.name} with a driver` : `${c.name}, self-drive`;
  const when = `${dayLabel(date, today)}, ${dayCount(days)}`;
  const note = [secret && `SURPRISE (${occasion}): contact the person booking only`, plan.trim()].filter(Boolean).join(". ");
  const message = [`Hi Stayshay, I'd like to book: ${what}`, `When: ${when}`, `Bring it to: ${place.name}`, !driver && `Total I saw: ${aed(total)} with VAT`, note].filter(Boolean).join("\n");
  const err = state.errors ?? {};
  const alert = (t?: string) => t && <p role="alert" className="mt-1 text-[14px] text-[#b3380c]">{t}</p>;
  const dark = look === "dark";
  const shell = dark ? "rounded-[16px] bg-white p-4 text-ink lg:max-w-[560px] lg:p-5" : look === "bare" ? "text-ink" : "scroll-mt-24 rounded-[16px] bg-white p-4 text-ink shadow-[0_8px_24px_rgb(11_42_31/0.10)]";

  const send = async () => {
    setState({ busy: true });
    const body = {
      ...who, mode: "rental", what, carSlug: c.slug, days, from: place.name, to: "", date, driver, duration: dayCount(days), note,
      ...(place.lat != null ? { fromAt: { lat: place.lat, lng: place.lng } } : {}),
      page: location.pathname,
    };
    const r = await fetch("/api/ride", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
    const j = (await r?.json().catch(() => null)) as { ok?: boolean; id?: string; key?: string; ride?: RideLive; errors?: Record<string, string>; error?: string } | null;
    if (!j?.ok) return setState({ errors: j?.errors, error: j?.error ?? (j?.errors ? undefined : "That didn’t send. Use the WhatsApp link below and we’ll take it from there.") });
    trackLead("ride", { ride_mode: "supercar" });
    if (j.id && j.key) trackBooking(j.id, j.ride?.estimateAed);
    setState({ done: j.id, key: j.key, ride: j.ride });
  };

  if (state.done)
    return (
      <FormSuccess
        id={look === "card" ? "book" : undefined}
        title={`Thank you, ${who.name.trim().split(" ")[0]}. Your request is in.`}
        refId={state.done}
        rows={[["Car", c.name], ["When", when], ...(driver ? [] : [["Total with VAT", aed(total)] as [string, string]])]}
        wa={`${message}\nRef: ${state.done}`}
        cta="Add details on WhatsApp"
        extra={state.ride && state.key ? <RideLiveCard ride={state.ride} k={state.key} /> : undefined}
        kind="ride"
        label={`${state.done} ${what}`}
        line="rides"
        className={shell}
      >
        {secret ? "It stays a surprise: we message only you. " : ""}We check the car is free on your date, then send the final quote. You pay nothing until you say yes.
      </FormSuccess>
    );

  return (
    <form
      id={look === "card" ? "book" : undefined}
      data-track-section={`supercar_form_${step}`}
      className={dark && step === 1 ? "" : shell}
      onSubmit={(e) => {
        e.preventDefault();
        if (step === 2) return void send();
        if (!place.name.trim()) return setState({ errors: { from: "Add a hotel, home or airport" } });
        trackClick("supercar_form", what);
        setState({});
        setStep(2);
      }}
    >
      <input type="text" name="website" value={who.website} onChange={(e) => setWho({ ...who, website: e.target.value })} className="hidden" tabIndex={-1} autoComplete="off" aria-hidden />
      {step === 1 && dark ? (
        <>
          {c.photo && (
            <div key={c.slug} className="photo-in relative mb-2 aspect-[5/2] overflow-hidden rounded-[12px] lg:hidden">
              <Image src={c.photo} alt={c.name} fill sizes="100vw" className="no-reveal object-cover" />
            </div>
          )}
          <div className="bar grid gap-2 text-ink">
            <PickField label="Car" value={c.slug} onChange={(e) => choose(e.target.value)}>
              {cars.map((x) => <option key={x.slug} value={x.slug}>{x.name}</option>)}
            </PickField>
            <div className="grid grid-cols-2 gap-2 lg:contents">
              <DayField label="From" value={date} min={today} onChange={setDay} />
              <PickField label="For" value={days} onChange={(e) => setDays(Number(e.target.value))}>
                {LENGTHS.map((n) => <option key={n} value={n}>{dayCount(n)}</option>)}
              </PickField>
            </div>
            <PlaceInput label="Bring it to" value={place} onChange={setPlace} locate placeholder="Hotel, home or airport" />
            <button type="submit" data-track="supercar_next" className={`hidden lg:flex ${mainButton} ${onDark}`}>{driver ? "Get my quote" : "Book this car"}</button>
          </div>
          {err.from && <p role="alert" className="mt-1.5 text-[14px] text-[#ffd3c2] lg:text-white">{err.from}</p>}
          <div className="mt-3 flex flex-col gap-3 text-white lg:mt-4 lg:flex-row lg:flex-wrap lg:items-center lg:gap-x-6">
            <p aria-live="polite" className="text-[16px] leading-snug lg:order-3">
              {driver ? "Car and driver in one price, sent after you book." : <><b className="font-figure text-[24px] tracking-[-0.02em]">{aed(total)}</b> for {dayCount(days)}, VAT included{offFor(days) ? `, ${offFor(days)}% off` : ""}</>}
            </p>
            <button type="submit" data-track="supercar_next" className={`lg:hidden ${mainButton} ${onDark}`}>{driver ? "Get my quote" : "Book this car"}</button>
            <div className="grid grid-cols-2 gap-1.5 [&>button]:w-full lg:[&>button]:w-auto lg:flex" role="group" aria-label="Who drives">
              <Choice dark on={!driver} onClick={() => setDriver(false)}>I’ll drive</Choice>
              <Choice dark on={driver} onClick={() => setDriver(true)}>With a driver</Choice>
            </div>
            <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[16px]">
              <input type="checkbox" checked={secret} onChange={(e) => setSecret(e.target.checked)} className="size-5 accent-[#c8f169]" />
              It’s a surprise for someone
            </label>
          </div>
        </>
      ) : step === 1 ? (
        <div className="grid gap-2">
          <PickField label="Car" value={c.slug} onChange={(e) => choose(e.target.value)}>
            {cars.map((x) => <option key={x.slug} value={x.slug}>{x.name}</option>)}
          </PickField>
          <div className="grid grid-cols-2 gap-2">
            <DayField label="From" value={date} min={today} onChange={setDay} />
            <div className="[&>div]:h-[56px] [&>div]:rounded-[12px]"><Stepper value={days} min={1} max={MAX_DAYS} onChange={setDays} noun="days" unit={days === 1 ? " day" : " days"} /></div>
          </div>
          <div>
            <PlaceInput label="Bring it to" value={place} onChange={setPlace} locate placeholder="Hotel, home or airport" />
            {alert(err.from)}
          </div>
          <div className="grid grid-cols-2 gap-1.5 [&>button]:w-full" role="group" aria-label="Who drives">
            <Choice on={!driver} onClick={() => setDriver(false)}>I’ll drive</Choice>
            <Choice on={driver} onClick={() => setDriver(true)}>With a driver</Choice>
          </div>
          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[16px]">
            <input type="checkbox" checked={secret} onChange={(e) => setSecret(e.target.checked)} className="size-5 accent-[#123d2e]" />
            It’s a surprise for someone
          </label>
          {secret && (
            <>
              <PickField label="Occasion" value={occasion} onChange={(e) => setOccasion(e.target.value)}>{OCCASIONS.map((x) => <option key={x}>{x}</option>)}</PickField>
              <TextField label="Anything to add?" value={plan} maxLength={200} placeholder="Ribbon, flowers, where to wait" onChange={(e) => setPlan(e.target.value)} />
            </>
          )}
          <div className="rounded-[12px] bg-[#f3f6f4] px-4 py-3" aria-live="polite">
            {driver ? (
              <>
                <p className="text-[16px] font-bold">We quote the whole trip</p>
                <p className="mt-0.5 text-[14px] leading-snug text-ink-2">Car, driver and hours in one price, after you send this.</p>
              </>
            ) : (
              <>
                <p className="flex items-baseline justify-between gap-3"><span className="text-[14px] text-ink-2">{dayCount(days)}, VAT included</span><b className="font-figure text-[24px] leading-none tracking-[-0.02em]">{aed(total)}</b></p>
                <p className="mt-1 text-[14px] leading-snug text-ink-2">{aed(c.day)} a day before VAT{offFor(days) ? `, ${offFor(days)}% off for ${dayCount(days)}` : ""}. We confirm your date before you pay.</p>
              </>
            )}
          </div>
          <button type="submit" data-track="supercar_next" className={`${mainButton} ${onWhite}`}>{driver ? "Get my quote" : "Book this car"}</button>
        </div>
      ) : (
        <div className="grid gap-2">
          <div className="step-in flex items-start justify-between gap-3 rounded-[12px] bg-[#f3f6f4] p-4">
            <div className="min-w-0">
              <p className="text-[16px] font-semibold leading-snug">{what}</p>
              <p className="mt-1 text-[14px] leading-snug text-ink-2">{when}. {place.name}.{driver ? "" : ` ${aed(total)} with VAT.`}</p>
            </div>
            <button type="button" onClick={() => (setState({}), setStep(1))} className="-my-3 h-11 shrink-0 text-[14px] font-semibold underline underline-offset-4">Change</button>
          </div>
          <h2 className="mt-3 text-[20px] font-bold leading-tight">{secret ? "Who is planning this?" : "Who should we confirm with?"}</h2>
          <div>
            <TextField label="Your name" value={who.name} onChange={(e) => setWho({ ...who, name: e.target.value })} autoComplete="name" autoFocus required />
            {alert(err.name)}
          </div>
          <div>
            <div className={fieldBox}>
              <span className={fieldName}>WhatsApp number</span>
              <PhoneField bare value={who.phone} onChange={(x) => setWho({ ...who, phone: x })} required invalid={!!err.phone} />
            </div>
            {alert(err.phone)}
          </div>
          {alert(err.from ?? err.date ?? state.error)}
          <button type="submit" disabled={state.busy} data-track="supercar_book" className={`${mainButton} ${onWhite}`}>{state.busy ? "Sending" : "Send request"}</button>
          <WaInstead text={message} kind="ride" label={what} line="rides" />
        </div>
      )}
      <p className={`mt-3 text-center text-[14px] ${dark && step === 1 ? "text-[#cfdcd5] lg:text-left lg:text-white" : "text-ink-2"}`}>Nothing to pay now.</p>
    </form>
  );
}
