"use client";

import { useEffect, useState } from "react";
import type { RideRoute } from "@/lib/ride-quote";
import type { RideLive } from "@/lib/ride-format";
import { trackBooking, trackLead } from "./analytics";
import { trackClick } from "./track";
import { Icon } from "./ui";
import { FormSuccess, WaInstead } from "./form-success";
import { RideLiveCard } from "./ride-live";
import { PhoneField } from "./phone-field";
import { PlaceInput, type Spot } from "./place-input";
import { TripMap } from "./trip-map";
import { Choice, Stepper, rideLabel as label } from "./ride-form-parts";
import { DayField, TextField, TimeField, dayLabel, fieldBox, fieldName, mainButton, onDark, onWhite, uaeDate, useToday } from "./fields";

/**
 * One form for every ride page: where, then a name and number. It never shows a fare. The booking is saved first, then
 * the thank-you card brings the estimate and the team's quote (ride-live.tsx).
 *   transfer → pick-up, drop-off, day, time   monthly → home, work, hours   rental → where, start, for how long
 *   service → pick-up (and where to, if it varies), estimated from the page it is on
 */
export type RideBookingProps = { onSent?: () => void; bare?: boolean; /** On the dark home panel: no card, lime button. */ dark?: boolean; cta?: string } & (
  | { mode: "transfer"; car?: string; from?: string | Spot; to?: string | Spot; flight?: { number: string; lands: string | null; leaves: string | null } }
  | { mode: "monthly"; what: string; city: string; home?: string | Spot; work?: string | Spot; school?: boolean }
  | { mode: "rental"; what: string; city: string; car?: string; driver?: boolean; area?: string }
  | { mode: "service"; what: string; area: string; destinations: string[]; price: number; unitLabel: string; hourly?: boolean; minHours?: number; wa: string }
);

const LENGTHS = ["A day", "A week", "A month", "Longer"];
/** Three hours before a flight leaves: a first suggestion the customer can change. Both are wall-clock times. */
const before = (t: string) => new Date(Date.parse(`${t.replace(" ", "T")}:00Z`) - 3 * 3_600_000).toISOString();
/** Quarter hour, so it is one of the choices in the list. */
const quarter = (t: string) => `${t.slice(0, 3)}${String(Math.floor(Number(t.slice(3, 5)) / 15) * 15).padStart(2, "0")}`;
const spot = (v?: string | Spot): Spot => (typeof v === "string" ? { name: v, ok: !!v } : v ? { ...v, ok: v.ok ?? v.lat != null } : { name: "" });
const pinLink = (s: Spot) => (s.lat != null ? `https://maps.google.com/?q=${s.lat},${s.lng}` : "");
const lines = (rows: (string | false | undefined)[]) => rows.filter(Boolean).join("\n");
const isAir = (s: Spot) => /airport|terminal|\b(dxb|dwc|auh|shj|rkt|fjr|aan)\b/i.test(s.name);

/** Start dot, line, end square: the trip at a glance. */
const Rail = ({ className = "" }: { className?: string }) => (
  <span className={`flex w-3 flex-col items-center ${className}`} aria-hidden>
    <span className="size-3 shrink-0 rounded-full border-[3px] border-brand bg-white" />
    <span className="my-1 w-0.5 flex-1 bg-line-strong" />
    <span className="size-2.5 shrink-0 rounded-[2px] bg-brand" />
  </span>
);

export function RideBooking(props: RideBookingProps) {
  const { mode, bare = false, dark = false } = props;
  const [from, setFrom] = useState<Spot>(() => spot(mode === "transfer" ? props.from : mode === "monthly" ? props.home : props.area === "Dubai" ? "" : props.area));
  const [to, setTo] = useState<Spot>(() => spot(mode === "transfer" ? props.to : mode === "monthly" ? props.work : mode === "service" ? props.destinations[0] : ""));
  const [driver, setDriver] = useState(mode === "rental" && !!props.driver);
  const [length, setLength] = useState("");
  const minHours = mode === "service" ? (props.minHours ?? 1) : 1;
  const [hours, setHours] = useState(minHours);
  const [route, setRoute] = useState<RideRoute | null>(null);
  const today = useToday();
  const flight = mode === "transfer" ? props.flight : undefined;
  const school = mode === "monthly" && !!props.school;
  // "" means today (and now), so a page built yesterday never shows yesterday's date.
  const [when, setWhen] = useState(() => {
    if (flight?.leaves) return { date: before(flight.leaves).slice(0, 10), time: quarter(before(flight.leaves).slice(11, 16)) };
    if (flight?.lands) return { date: flight.lands.slice(0, 10), time: flight.lands.slice(11, 16) };
    return { date: "", time: "" };
  });
  const [shift, setShift] = useState(school ? { in: "07:30", out: "14:00" } : { in: "08:30", out: "17:30" });
  const timed = mode === "transfer" || mode === "service";
  const isToday = !when.date || when.date === today;
  const [who, setWho] = useState({ name: "", phone: "", website: "" });
  const [form, setForm] = useState(false);
  const [state, setState] = useState<{ busy?: boolean; done?: string; key?: string; ride?: RideLive; errors?: Record<string, string>; error?: string }>({});
  const routed = mode === "transfer" || mode === "monthly";
  // A page that knows both ends starts with the route box in place, so the page never jumps when the map lands.
  const [pricing, setPricing] = useState(routed && !!from.ok && !!to.ok);

  // Both ends known: draw the route. A changed end always clears the old one first.
  useEffect(() => {
    setRoute(null);
    if (!routed || !from.ok || !to.ok) return setPricing(false);
    setPricing(true);
    const stop = new AbortController();
    fetch("/api/ride/quote", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ from, to }), signal: stop.signal })
      .then((r) => r.json())
      .then((j: { ok: boolean; quote?: RideRoute; from?: Spot; to?: Spot }) => {
        setPricing(false);
        if (!j.ok || !j.quote) return;
        setRoute(j.quote);
        // Pages start with a name only ("Dubai Marina"): remember its point so the WhatsApp message carries its pin.
        if (from.lat == null && j.from) from.lat = j.from.lat, (from.lng = j.from.lng);
        if (to.lat == null && j.to) to.lat = j.to.lat, (to.lng = j.to.lng);
        trackClick("ride_route", `${from.name} → ${to.name}`.slice(0, 80));
      })
      .catch((e: Error) => e.name !== "AbortError" && setPricing(false));
    return () => stop.abort();
  }, [routed, from, to]);

  const what = mode === "transfer" ? "" : props.what;
  // Only services priced by their page send an estimate. Routes are priced on the server.
  const estimate = mode === "service" ? props.price * (props.hourly ? hours : 1) : undefined;
  const trip = `${from.name || "?"} → ${to.name || "?"}`;
  const picked = mode === "transfer" ? props.car : undefined;
  const same = !!from.name && from.name === to.name;
  // Coming from the flight tracker: the flight and its time travel with the booking.
  const flightLine = flight && `Flight ${flight.number}${flight.lands ? `, lands ${flight.lands}` : flight.leaves ? `, leaves ${flight.leaves}` : ""}`;
  const whenLine = `${dayLabel(when.date, today)}${when.time ? ` ${when.time}` : timed && isToday ? ", as soon as possible" : ""}`;
  const message =
    mode === "transfer"
      ? lines(["Hi Stayshay, I'd like to book this ride:", `Pick-up: ${from.name}`, pinLink(from), `Drop-off: ${to.name}`, pinLink(to), route ? `${route.km} km, about ${route.minutes} min` : "", picked && `Car: ${picked} (or similar)`, flightLine || `When: ${whenLine}`, !flightLine && isAir(from) && "Flight number: "])
      : mode === "monthly"
        ? lines([`Hi Stayshay, please send me a monthly price (${what}):`, `Home: ${from.name}`, pinLink(from), `${school ? "School" : "Work"}: ${to.name}`, pinLink(to), `${school ? "Starts" : "Arrive by"} ${shift.in}, ${school ? "ends" : "finish"} ${shift.out}`])
        : mode === "rental"
          ? lines([`Hi Stayshay, please send me options (${what}):`, `${driver ? "With a driver" : "I'll drive"}${length ? `, ${length.toLowerCase()}` : ""}`, from.name && `Where: ${from.name}`, pinLink(from), props.car && `Car: ${props.car}`, `Start: ${dayLabel(when.date, today)}`])
          : lines([`${props.wa}${what}`, `Pick-up: ${from.name}`, pinLink(from), to.name && `To: ${to.name}`, props.hourly && `Hours: ${hours}`, `When: ${whenLine}`]);
  const tag = (routed ? `${what ? `${what}: ` : ""}${trip}` : `${what}: ${from.name}`).slice(0, 80);

  const send = async () => {
    setState({ busy: true });
    trackClick("ride_form", tag);
    const body = {
      ...who,
      mode: mode === "service" ? "rental" : mode,
      what,
      from: from.name,
      to: to.name,
      ...(from.lat != null ? { fromAt: { lat: from.lat, lng: from.lng } } : {}),
      ...(to.lat != null ? { toAt: { lat: to.lat, lng: to.lng } } : {}),
      ...(mode === "rental" ? { driver, duration: length, car: props.car } : mode === "service" ? { estimate, duration: props.hourly ? `${hours} hours` : props.unitLabel } : mode === "monthly" ? { duration: "monthly", driver: true } : {}),
      ...(mode === "monthly"
        ? { time: shift.in, note: `${school ? "School starts" : "Arrive by"} ${shift.in}, ${school ? "ends" : "finish"} ${shift.out}` }
        : { date: when.date || uaeDate(), time: when.time || (timed && isToday ? new Date(Date.now() + 4 * 3_600_000).toISOString().slice(11, 16) : ""), ...(timed && isToday && !when.time ? { note: "As soon as possible" } : {}) }),
      ...(flight ? { flight: flight.number, note: flightLine } : {}),
      page: location.pathname,
    };
    const r = await fetch("/api/ride", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
    const j = (await r?.json().catch(() => null)) as { ok?: boolean; id?: string; key?: string; ride?: RideLive; errors?: Record<string, string>; error?: string } | null;
    if (!j?.ok) return setState({ errors: j?.errors, error: j?.error ?? (j?.errors ? undefined : "That didn't send. Use the WhatsApp button and we'll take it from there.") });
    trackLead("ride", { ride_mode: mode });
    if (j.id && j.key) trackBooking(j.id, j.ride?.estimateAed);
    setState({ done: j.id, key: j.key, ride: j.ride });
    props.onSent?.();
  };

  const shell = bare ? "text-ink" : "scroll-mt-24 rounded-[16px] bg-white p-4 text-ink shadow-[0_8px_24px_rgb(11_42_31/0.10)]";
  if (state.done) {
    return (
      <FormSuccess
        id={bare ? undefined : "book"}
        title={`Thank you, ${who.name.trim().split(" ")[0]}. Your booking is in.`}
        refId={state.done}
        trip={from.name && to.name ? { from: from.name, to: to.name } : undefined}
        rows={[...(flightLine ? [["Flight", `${flight!.number}, ${flight!.lands ? "lands" : "leaves"} ${dayLabel((flight!.lands ?? flight!.leaves ?? "").slice(0, 10), today)} ${(flight!.lands ?? flight!.leaves ?? "").slice(11, 16)}`] as [string, string]] : []), ...(from.name && !to.name ? [["Where", from.name] as [string, string]] : []), ...(flightLine ? [] : [(mode === "monthly" ? ["Every working day", `${shift.in} to ${shift.out}`] : ["When", whenLine]) as [string, string]])]}
        wa={`${message}\nRef: ${state.done}`}
        cta="Add details on WhatsApp"
        extra={state.ride && state.key ? <RideLiveCard ride={state.ride} k={state.key} /> : undefined}
        kind="ride"
        label={`${state.done} ${tag}`}
        line="rides"
        className={dark ? "rounded-[16px] bg-white p-4 text-ink lg:max-w-[640px] lg:p-6" : shell}
      >
        Your quote comes next. Once you say yes, we send the driver and car.
      </FormSuccess>
    );
  }

  const err = state.errors ?? {};
  const bad = dark ? "text-[#ffd3c2] lg:text-white" : "text-[#b3380c]";
  const choices = mode === "service" && props.destinations.length > 1;
  const joined = routed && !(flight?.lands && from.ok) && !(flight?.leaves && to.ok);
  const note = `mt-3 text-center text-[14px] ${dark ? "text-[#cfdcd5] lg:text-left lg:text-white" : "text-ink-2"}`;
  // On the homepage a computer shows the trip as one wide bar (".bar" in globals.css), like the other tabs.
  const wide = dark ? "bar " : "";

  const cta = props.cta ?? (mode === "monthly" ? "Book a car lift" : mode === "rental" ? "Book a car" : flight?.lands ? "Book the pick-up" : "Book this ride");

  // Step two: the trip shrinks to a summary, so only a name and a number are left on the screen.
  if (form)
    return (
      <form id={bare ? undefined : "book"} data-track-section={`ride_form_${mode}_contact`} onSubmit={(e) => (e.preventDefault(), void send())} className={dark ? "text-ink lg:grid lg:grid-cols-[1fr_1.5fr] lg:gap-x-8 lg:rounded-[16px] lg:bg-white lg:p-5" : shell}>
        <input type="text" name="website" value={who.website} onChange={(e) => setWho({ ...who, website: e.target.value })} className="hidden" tabIndex={-1} autoComplete="off" aria-hidden />
        <div className={`step-in rounded-[12px] bg-[#f3f6f4] p-4 text-ink ${dark ? "lg:row-span-3" : ""}`}>
          <div className="flex items-start justify-between gap-3">
            <div className="relative min-w-0 flex-1">
              {routed ? (
                <div className="relative grid gap-2 pl-6 text-[16px] font-semibold leading-snug">
                  <Rail className="absolute bottom-[6px] left-0 top-[6px]" />
                  <p className="line-clamp-2">{from.name}</p>
                  <p className="line-clamp-2">{to.name}</p>
                </div>
              ) : (
                <p className="text-[16px] font-semibold leading-snug">{[what, from.name].filter(Boolean).join(", ")}</p>
              )}
            </div>
            <button type="button" onClick={() => (setState({}), setForm(false))} className="-my-3 -mr-1 h-11 shrink-0 px-1 text-[14px] font-semibold underline underline-offset-4">Change</button>
          </div>
          <p className="mt-3 border-t border-line pt-3 text-[14px] text-ink-2">
            {[mode === "monthly" ? `Every working day, ${shift.in} to ${shift.out}` : flight ? `Flight ${flight.number}, ${whenLine}` : whenLine, mode === "rental" && (driver ? "with a driver" : "you drive"), mode === "rental" && length.toLowerCase(), mode === "service" && props.hourly && `${hours} hours`, route && `${route.km} km, about ${route.minutes} min`].filter(Boolean).join(". ")}
          </p>
        </div>
        <h2 className={`mt-5 text-[20px] font-bold leading-tight ${dark ? "text-white lg:mt-0 lg:text-ink" : ""}`}>Who is the ride for?</h2>
        <div className="mt-3 grid gap-2">
          <div>
            <TextField label="Your name" value={who.name} onChange={(e) => setWho({ ...who, name: e.target.value })} autoComplete="name" autoFocus required />
            {err.name && <span role="alert" className={`mt-1 block text-[14px] ${bad} ${dark ? "lg:!text-[#b3380c]" : ""}`}>{err.name}</span>}
          </div>
          <div>
            <div className={fieldBox}>
              <span className={fieldName}>WhatsApp number</span>
              <PhoneField bare value={who.phone} onChange={(x) => setWho({ ...who, phone: x })} required invalid={!!err.phone} />
            </div>
            {err.phone && <span role="alert" className={`mt-1 block text-[14px] ${bad} ${dark ? "lg:!text-[#b3380c]" : ""}`}>{err.phone}</span>}
          </div>
          {(err.from || state.error) && <p role="alert" className={`text-[14px] ${bad} ${dark ? "lg:!text-[#b3380c]" : ""}`}>{err.from ?? state.error}</p>}
          <button type="submit" disabled={state.busy} data-track="ride_book" className={`${mainButton} ${dark ? onDark : onWhite}`}>
            {state.busy ? "Sending your booking" : "Send booking"}
          </button>
        </div>
        <p className={`${note} ${dark ? "lg:!text-ink-2" : ""}`}>Nothing to pay now. Your quote comes next.</p>
        {!dark && <WaInstead text={message} kind="ride" label={tag} line="rides" />}
      </form>
    );

  return (
    <form
      id={bare ? undefined : "book"}
      data-track-section={`ride_form_${mode}`}
      onSubmit={(e) => {
        e.preventDefault();
        if (routed && (!from.name || !to.name || same)) return setState({ errors: { from: same ? "Choose two different places" : mode === "monthly" ? "Add both places first" : "Add your pick-up and drop-off first" } });
        setState({});
        setForm(true);
      }}
      className={shell}
    >
      <input type="text" name="website" value={who.website} onChange={(e) => setWho({ ...who, website: e.target.value })} className="hidden" tabIndex={-1} autoComplete="off" aria-hidden />

      <div className={`${wide}grid gap-2`}>
        {/* From the flight tracker the airport end is already known, so only the other end is asked. */}
        {joined ? (
          <div className="route relative rounded-[12px] border border-line-strong bg-white focus-within:border-brand focus-within:ring-2 focus-within:ring-lime">
            <Rail className="route-rail absolute bottom-[26px] left-4 top-[26px]" />
            <PlaceInput joined label={mode === "monthly" ? "Home" : "Pick-up"} value={from} onChange={setFrom} near={to} locate placeholder={mode === "monthly" ? "Building or area" : "Any address or airport"} />
            <span className="route-line ml-12 mr-14 block h-px bg-line" aria-hidden />
            <PlaceInput joined label={mode === "transfer" ? "Drop-off" : school ? "School" : "Work"} value={to} onChange={setTo} near={from} placeholder={mode === "transfer" ? "Where to?" : school ? "School name" : "Office or area"} />
            <button type="button" aria-label="Swap the two places" onClick={() => (setFrom(to), setTo(from))} className="route-swap absolute right-2 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-line bg-white text-ink hover:border-brand">
              <Icon name="swap" size={18} />
            </button>
          </div>
        ) : (
          <>
        {!(flight?.lands && from.ok) && <PlaceInput label={mode === "monthly" ? "Home" : mode === "rental" && !driver ? "Deliver to" : "Pick-up"} value={from} onChange={setFrom} near={to} locate placeholder={mode === "monthly" ? "Building or area" : "Any address or airport"} />}
        {routed && !(flight?.leaves && to.ok) && <PlaceInput label={mode === "transfer" ? "Drop-off" : school ? "School" : "Work"} value={to} onChange={setTo} near={from} placeholder={flight ? "Hotel, home or office" : mode === "transfer" ? "Where to?" : school ? "School name" : "Office or area"} />}
          </>
        )}
        {mode === "monthly" ? (
          <div className={`grid grid-cols-2 gap-2 ${dark ? "lg:contents" : ""}`}>
            <TimeField label={school ? "School starts" : "Arrive by"} value={shift.in} onChange={(t) => setShift({ ...shift, in: t })} />
            <TimeField label={school ? "School ends" : "Finish"} value={shift.out} onChange={(t) => setShift({ ...shift, out: t })} />
          </div>
        ) : (
          !flight?.lands && (
            <div className={`grid gap-2 ${timed ? "grid-cols-2" : ""} ${dark ? "lg:contents" : ""}`}>
              <DayField label={mode === "rental" ? "Start" : "Day"} value={when.date} min={today} onChange={(date) => setWhen({ ...when, date })} />
              {timed && <TimeField label="Time" value={when.time} onChange={(time) => setWhen({ ...when, time })} empty={isToday ? "Now" : "Choose"} required={!isToday} />}
            </div>
          )
        )}
        {dark && <button type="submit" data-track="ride_next" className={`hidden lg:flex ${mainButton} ${onDark}`}>{cta}</button>}
      </div>
      {err.from && <span role="alert" className={`mt-1.5 block text-[14px] ${bad}`}>{err.from}</span>}

      {choices && (
        <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Where to">
          {props.destinations.map((d) => (
            <Choice key={d} on={to.name === d} onClick={() => setTo({ name: d })}>
              {d}
            </Choice>
          ))}
        </div>
      )}
      {mode === "service" && props.hourly && (
        <div className="mt-3">
          <span className={label}>Hours</span>
          <Stepper value={hours} min={minHours} max={12} onChange={setHours} noun="hours" />
        </div>
      )}
      {mode === "rental" && (
        <>
          <div className="mt-3 grid grid-cols-2 gap-1.5">
            <Choice on={!driver} onClick={() => setDriver(false)}>I&rsquo;ll drive</Choice>
            <Choice on={driver} onClick={() => setDriver(true)}>With a driver</Choice>
          </div>
          <div className="mt-1.5 grid grid-cols-4 gap-1.5" role="group" aria-label="For how long">
            {LENGTHS.map((c) => (
              <button type="button" key={c} aria-pressed={length === c} onClick={() => setLength(length === c ? "" : c)} className={`h-11 rounded-[12px] border text-[14px] font-semibold transition active:scale-[.97] ${length === c ? "border-brand bg-brand text-white" : "border-line text-ink-2 hover:border-brand/40"}`}>
                {c}
              </button>
            ))}
          </div>
        </>
      )}

      {routed && same && <p role="status" className="mt-3 text-[14px]">Pick-up and drop-off are the same place. Change one to book.</p>}
      {(route || pricing) && (
        <div className={`quote-in mt-2 overflow-hidden rounded-[12px] border border-line bg-white ${dark ? "lg:w-fit" : ""}`} aria-live="polite">
          {route?.map ? <div className={dark ? "lg:hidden" : ""}><TripMap map={route.map} /></div> : !route && <div className={`aspect-[360/190] bg-[#e9f1ec] ${dark ? "lg:hidden" : ""}`} aria-hidden />}
          <p className={`px-4 py-3 text-[14px] font-semibold text-ink ${route ? "" : "price-wait"}`}>{route ? `${route.km} km, about ${route.minutes} min without traffic` : "Finding your route"}</p>
        </div>
      )}

      <button type="submit" disabled={state.busy} data-track="ride_next" className={`mt-2 ${mainButton} ${dark ? `${onDark} lg:hidden` : onWhite}`}>
        {cta}
      </button>
      <p className={`${note} ${dark ? "lg:hidden" : ""}`}>{mode === "monthly" ? "Your monthly quote follows once you book." : "Your quote follows once you book."}</p>
    </form>
  );
}
