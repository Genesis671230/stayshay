"use client";

import { useEffect, useState } from "react";
import type { RideLive } from "@/lib/ride-format";
import { NYE, inSeason, nyeOpen, type TripOption } from "@/lib/getaways";
import { trackBooking, trackLead } from "./analytics";
import { trackClick } from "./track";
import { DayField, PickField, TextField, TimeField, dayLabel, fieldBox, fieldName, mainButton, onWhite, uaeDate, useToday } from "./fields";
import { FormSuccess, WaInstead } from "./form-success";
import { PhoneField } from "./phone-field";
import { PlaceInput, type Spot } from "./place-input";
import { Choice } from "./ride-form-parts";
import { RideLiveCard } from "./ride-live";

const NIGHT = ["Take us there and bring us home", "Drop-off only", "Keep the car for the evening"];
const DAY = ["Half day, there and back", "Full day, there and back", "Two days", "One way"];
const EXTRAS = ["Child seat", "Extra stops", "Lots of luggage", "Older relative"];
const PEOPLE = ["1", "2", "3", "4", "5", "6", "7", "8 to 12", "More than 12"];
const later = (a: string, b: string) => (a > b ? a : b);

/** Books a car with a driver for a trip or New Year's Eve. Saved as a ride booking; the quote and pay link follow. */
export function TripForm({ trips, trip, night = false }: { trips: TripOption[]; trip?: string; /** Offer New Year's Eve too, and start on it. */ night?: boolean }) {
  const today = useToday();
  const canNight = night && nyeOpen();
  const [to, setTo] = useState(trip ?? (canNight ? NYE : trips[0].name));
  const [from, setFrom] = useState<Spot>({ name: "" });
  const [venue, setVenue] = useState<Spot>({ name: "" });
  const [f, setF] = useState({ date: "", time: "", how: "", people: "2", nations: "" });
  const [extras, setExtras] = useState<string[]>([]);
  const [who, setWho] = useState({ name: "", phone: "", website: "" });
  const [step, setStep] = useState(1);
  const [state, setState] = useState<{ busy?: boolean; done?: string; key?: string; ride?: RideLive; errors?: Record<string, string>; error?: string }>({});

  // A day picked on the homepage comes along in the address.
  useEffect(() => {
    const d = new URLSearchParams(location.search).get("date") ?? "";
    if (/^\d{4}-\d{2}-\d{2}$/.test(d) && d >= uaeDate()) setF((o) => ({ ...o, date: d }));
  }, []);

  const eve = to === NYE;
  const option = trips.find((t) => t.name === to);
  const asks = eve || !!option?.askTo;
  const sizes = option?.people ?? PEOPLE;
  const size = sizes.includes(f.people) ? f.people : sizes[0];
  const border = !!option?.border;
  // Suggested day: the Eve itself, the holiday Friday while it is still ahead, else tomorrow.
  const suggested = !today ? "" : option?.day && option.day >= today ? option.day : eve ? later("2026-12-31", today) : inSeason() ? later("2027-01-01", uaeDate(1)) : uaeDate(1);
  const date = eve ? suggested : f.date || suggested;
  const time = f.time || (eve ? "15:00" : option?.start ?? "08:00");
  const ways = eve ? NIGHT : (option?.ways ?? DAY);
  const how = ways.includes(f.how) ? f.how : ways[eve || option?.ways ? 0 : { "Half day": 0, "Full day": 1, "Two days": 2 }[option?.length ?? "Full day"]];
  const dest = asks ? venue.name.trim() : option?.what ? "" : to;
  const what = eve ? `${NYE} ride` : (option?.what ?? `Trip to ${to}`);
  const when = `${dayLabel(date, today)} ${time}`;
  const note = [`${size} ${size === "1" ? "person" : "people"}`, how, ...extras, border && `Passports: ${f.nations || "not given"}`, border && "Needs a car allowed into Oman"].filter(Boolean).join(". ");
  const message = [`Hi Stayshay, I'd like to book: ${what}`, `Pick-up: ${from.name}`, asks && `Going to: ${dest}`, `When: ${when}`, note].filter(Boolean).join("\n");
  const err = state.errors ?? {};
  const alert = (t?: string) => t && <p role="alert" className="mt-1 text-[14px] text-[#b3380c]">{t}</p>;
  const shell = "scroll-mt-24 rounded-[16px] bg-white p-4 text-ink shadow-[0_8px_24px_rgb(11_42_31/0.10)]";

  const people = (
    <PickField label="People" value={size} onChange={(e) => setF({ ...f, people: e.target.value })}>
      {sizes.map((x) => <option key={x}>{x}</option>)}
    </PickField>
  );

  const send = async () => {
    setState({ busy: true });
    const body = {
      ...who, mode: "rental", what, from: from.name, to: dest, date, time, driver: true, duration: how, note,
      passengers: parseInt(size.replace(/^More than /, ""), 10) || 13,
      ...(from.lat != null ? { fromAt: { lat: from.lat, lng: from.lng } } : {}),
      ...(asks && venue.lat != null ? { toAt: { lat: venue.lat, lng: venue.lng } } : {}),
      page: location.pathname,
    };
    const r = await fetch("/api/ride", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
    const j = (await r?.json().catch(() => null)) as { ok?: boolean; id?: string; key?: string; ride?: RideLive; errors?: Record<string, string>; error?: string } | null;
    if (!j?.ok) return setState({ errors: j?.errors, error: j?.error ?? (j?.errors ? undefined : "That didn’t send. Use the WhatsApp link below and we’ll take it from there.") });
    trackLead("ride", { ride_mode: "trip" });
    if (j.id && j.key) trackBooking(j.id);
    setState({ done: j.id, key: j.key, ride: j.ride });
  };

  if (state.done)
    return (
      <FormSuccess
        id="book"
        title={`Thank you, ${who.name.trim().split(" ")[0]}. Your request is in.`}
        refId={state.done}
        trip={dest ? { from: from.name, to: dest } : undefined}
        rows={[["When", when], ["Plan", how]]}
        wa={`${message}\nRef: ${state.done}`}
        cta="Add details on WhatsApp"
        extra={state.ride && state.key ? <RideLiveCard ride={state.ride} k={state.key} /> : undefined}
        kind="ride"
        label={`${state.done} ${what}`}
        line="rides"
        className={shell}
      >
        {border ? "We check for a car allowed into Oman first. You pay nothing until it is confirmed." : "Your quote comes next. Say yes, pay online, and we send the driver and car."}
      </FormSuccess>
    );

  return (
    <form
      id="book"
      data-track-section={`trip_form_${step}`}
      className={shell}
      onSubmit={(e) => {
        e.preventDefault();
        if (step === 2) return void send();
        const errors: Record<string, string> = {};
        if (!from.name.trim()) errors.from = "Add your pick-up";
        if (asks && !dest) errors.to = "Add where you are going";
        if (Object.keys(errors).length) return setState({ errors });
        trackClick("trip_form", what);
        setState({});
        setStep(2);
      }}
    >
      <input type="text" name="website" value={who.website} onChange={(e) => setWho({ ...who, website: e.target.value })} className="hidden" tabIndex={-1} autoComplete="off" aria-hidden />
      {step === 1 ? (
        <div className="grid gap-2">
          {!trip && (
            <PickField label="What for?" value={to} onChange={(e) => (setTo(e.target.value), setF({ ...f, date: "", time: "", how: "" }))}>
              {canNight && <option>{NYE}</option>}
              {trips.map((t) => <option key={t.name}>{t.name}</option>)}
            </PickField>
          )}
          <div>
            <PlaceInput label="Pick-up" value={from} onChange={setFrom} locate placeholder="Home, hotel or airport" />
            {alert(err.from)}
          </div>
          {asks && (
            <div>
              <PlaceInput label="Going to" value={venue} onChange={setVenue} near={from} placeholder={eve ? "Restaurant, hotel or area" : "Office, venue or area"} />
              {alert(err.to)}
            </div>
          )}
          <div className="grid grid-cols-2 gap-2">
            {!eve && <DayField label="Day" value={date} min={border ? uaeDate(1) : today} onChange={(d) => setF({ ...f, date: d })} />}
            <TimeField label={eve ? "31 Dec, pick-up" : "Pick-up time"} value={time} onChange={(t) => setF({ ...f, time: t })} />
            {eve && people}
          </div>
          <PickField label="How" value={how} onChange={(e) => setF({ ...f, how: e.target.value })}>
            {ways.map((x) => <option key={x}>{x}</option>)}
          </PickField>
          {!eve && people}
          {border && <TextField label="Passports in your group" value={f.nations} maxLength={80} placeholder="For example Indian, British" onChange={(e) => setF({ ...f, nations: e.target.value })} />}
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Anything else we should plan for">
            {EXTRAS.map((x) => <Choice key={x} on={extras.includes(x)} onClick={() => setExtras(extras.includes(x) ? extras.filter((y) => y !== x) : [...extras, x])}>{x}</Choice>)}
          </div>
          <button type="submit" data-track="trip_next" className={`${mainButton} ${onWhite}`}>{border ? "Ask for this trip" : eve ? "Book your ride" : (option?.cta ?? "Book this trip")}</button>
        </div>
      ) : (
        <div className="grid gap-2">
          <div className="step-in flex items-start justify-between gap-3 rounded-[12px] bg-[#f3f6f4] p-4">
            <div className="min-w-0">
              <p className="text-[16px] font-semibold leading-snug">{what}</p>
              <p className="mt-1 text-[14px] leading-snug text-ink-2">{from.name}{asks ? ` to ${dest}` : ""}. {when}. {how}.</p>
            </div>
            <button type="button" onClick={() => (setState({}), setStep(1))} className="-my-3 h-11 shrink-0 text-[14px] font-semibold underline underline-offset-4">Change</button>
          </div>
          <h2 className="mt-3 text-[20px] font-bold leading-tight">Who should we send the quote to?</h2>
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
          <button type="submit" disabled={state.busy} data-track="trip_book" className={`${mainButton} ${onWhite}`}>{state.busy ? "Sending" : "Send request"}</button>
          <WaInstead text={message} kind="ride" label={what} line="rides" />
        </div>
      )}
      <p className="mt-3 text-center text-[14px] text-ink-2">Nothing to pay now. Your quote comes next.</p>
    </form>
  );
}
