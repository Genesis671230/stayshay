"use client";

import { useEffect, useRef, useState } from "react";
import type { RideQuote } from "@/lib/ride-quote";
import { ridesWhatsapp } from "@/lib/contact";
import { pingWa } from "./wa-button";
import { trackLead } from "./analytics";
import { trackClick } from "./track";
import Image from "next/image";
import { TRIPS, airportPin } from "@/lib/trips";
import { RIDE_OFFER, rideOfferLive } from "@/lib/ride-offer";
import { FormSuccess } from "./form-success";
import { PhoneField } from "./phone-field";
import { PlaceInput, type Spot } from "./place-input";
import { TripMap } from "./trip-map";
import { Choice, Stepper, WaQuote, rideField as field, rideLabel as label } from "./ride-form-parts";

/**
 * One form for every ride page, and it only asks where. Two places in, and the price is there: road distance, Salik
 * included. Day, people and car are agreed on WhatsApp, where the whole trip arrives already typed out.
 *   transfer → pick-up, drop-off     monthly → home, work     rental → where, for how long
 *   service → pick-up (and where to, if it varies), priced by the page it is on
 */
export type RideBookingProps = { onSent?: () => void; bare?: boolean } & (
  | { mode: "transfer"; car?: string; from?: string | Spot; to?: string | Spot; /** The price this page prints, shown if the live quote fails. */ pageFare?: number }
  | { mode: "monthly"; what: string; city: string; home?: string | Spot; work?: string | Spot; school?: boolean }
  | { mode: "rental"; what: string; city: string; car?: string; driver?: boolean; area?: string }
  | { mode: "service"; what: string; area: string; destinations: string[]; price: number; unitLabel: string; hourly?: boolean; minHours?: number; wa: string }
);

const LENGTHS = ["A day", "A week", "A month", "Longer"];
const LANDING: [string, Spot][] = [
  ["Dubai T3", airportPin("dxb-t3")],
  ["Dubai T1", airportPin("dxb-t1")],
  ["Dubai T2", airportPin("dxb-t2")],
  ["Abu Dhabi", airportPin("auh")],
  ["Sharjah", airportPin("shj")],
];
const spot = (v?: string | Spot): Spot => (typeof v === "string" ? { name: v, ok: !!v } : v ? { ...v, ok: v.ok ?? v.lat != null } : { name: "" });
const pinLink = (s: Spot) => (s.lat != null ? `https://maps.google.com/?q=${s.lat},${s.lng}` : "");
const lines = (rows: (string | false | undefined)[]) => rows.filter(Boolean).join("\n");
const isAir = (s: Spot) => /airport|terminal|\b(dxb|dwc|auh|shj)\b/i.test(s.name);

/** Counts up to the price, so the moment it lands is noticed. */
function Money({ n }: { n: number }) {
  const [v, setV] = useState(n);
  const last = useRef(0);
  useEffect(() => {
    const a = last.current;
    last.current = n;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setV(n);
    const t0 = performance.now();
    let id = requestAnimationFrame(function step(t) {
      const p = Math.min(1, (t - t0) / 550);
      setV(Math.round(a + (n - a) * (1 - (1 - p) ** 3)));
      if (p < 1) id = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(id);
  }, [n]);
  return (
    <span className="font-figure tabular-nums" aria-label={`AED ${n}`}>
      AED {v.toLocaleString("en-US")}
    </span>
  );
}

export function RideBooking(props: RideBookingProps) {
  const { mode, bare = false } = props;
  const [from, setFrom] = useState<Spot>(() => spot(mode === "transfer" ? props.from : mode === "monthly" ? props.home : props.area === "Dubai" ? "" : props.area));
  const [to, setTo] = useState<Spot>(() => spot(mode === "transfer" ? props.to : mode === "monthly" ? props.work : mode === "service" ? props.destinations[0] : ""));
  const [driver, setDriver] = useState(mode === "rental" && !!props.driver);
  const [length, setLength] = useState("");
  const minHours = mode === "service" ? (props.minHours ?? 1) : 1;
  const [hours, setHours] = useState(minHours);
  const [quote, setQuote] = useState<RideQuote | null>(null);
  const [miss, setMiss] = useState(false);
  const [who, setWho] = useState({ name: "", phone: "", website: "" });
  const [form, setForm] = useState(false);
  const [state, setState] = useState<{ busy?: boolean; done?: string; price?: number | null; errors?: Record<string, string>; error?: string }>({});
  const routed = mode === "transfer" || mode === "monthly";
  // A page that knows both ends starts with the price box in place, so the page never jumps when the price lands.
  const [pricing, setPricing] = useState(routed && !!from.ok && !!to.ok);

  // Both ends known: price it straight away. A changed end always clears the old price first.
  useEffect(() => {
    setQuote(null);
    setMiss(false);
    if (!routed || !from.ok || !to.ok) return setPricing(false);
    setPricing(true);
    const stop = new AbortController();
    fetch("/api/ride/quote", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ from, to }), signal: stop.signal })
      .then((r) => r.json())
      .then((j: { ok: boolean; quote?: RideQuote; from?: Spot; to?: Spot }) => {
        setPricing(false);
        if (!j.ok || !j.quote) return setMiss(true);
        setQuote(j.quote);
        // Pages start with a name only ("Dubai Marina"): remember its point so the WhatsApp message carries its pin.
        if (from.lat == null && j.from) from.lat = j.from.lat, (from.lng = j.from.lng);
        if (to.lat == null && j.to) to.lat = j.to.lat, (to.lng = j.to.lng);
        trackClick("ride_quote", `${from.name} → ${to.name}`.slice(0, 80));
      })
      .catch((e: Error) => e.name !== "AbortError" && (setPricing(false), setMiss(true)));
    return () => stop.abort();
  }, [routed, from, to]);

  const school = mode === "monthly" && !!props.school;
  const what = mode === "transfer" ? "" : props.what;
  const price = mode === "service" ? props.price * (props.hourly ? hours : 1) : mode === "monthly" ? quote?.monthly : (quote?.offer?.price ?? quote?.price);
  const was = mode === "transfer" && quote?.offer ? quote.price : undefined;
  const trip = `${from.name || "?"} → ${to.name || "?"}`;
  // A car picked from the line-up has its own price, so the standard fare is not quoted for it.
  const picked = mode === "transfer" ? props.car : undefined;
  // The quote failed (no answer, or a place we can't measure). The page's own fare stands in while its two places are unchanged.
  const same = !!from.name && from.name === to.name;
  const sameTrip = mode === "transfer" && from.name === spot(props.from).name && to.name === spot(props.to).name;
  const fallback = miss && !same && sameTrip && !picked ? props.pageFare : undefined;
  const shown = fallback ? `Price on the site: from AED ${fallback}, Salik included` : price && !picked ? `Price on the site: from AED ${price}${was ? ` (first ride, ${quote!.offer!.pct}% off AED ${was})` : ""}${mode === "transfer" ? ", Salik included" : mode === "monthly" ? " a month, shared seat" : ""}` : "";
  const message =
    mode === "transfer"
      ? lines(["Hi Stayshay, I'd like to book this ride:", `Pick-up: ${from.name}`, pinLink(from), `Drop-off: ${to.name}`, pinLink(to), quote ? `${quote.km} km, about ${quote.minutes} min` : "", picked && `Car: ${picked} (or similar), please send the price`, shown, isAir(from) ? "Flight and landing time: " : "Day and time: "])
      : mode === "monthly"
        ? lines([`Hi Stayshay, please send me a monthly price (${what}):`, `Home: ${from.name}`, pinLink(from), `${school ? "School" : "Work"}: ${to.name}`, pinLink(to), shown, "Start and finish times: "])
        : mode === "rental"
          ? lines([`Hi Stayshay, please send me options (${what}):`, `${driver ? "With a driver" : "I'll drive"}${length ? `, ${length.toLowerCase()}` : ""}`, from.name && `Where: ${from.name}`, pinLink(from), props.car && `Car: ${props.car}`, "Start day: "])
          : lines([`${props.wa}${what}`, `Pick-up: ${from.name}`, pinLink(from), to.name && `To: ${to.name}`, props.hourly && `Hours: ${hours}`, shown, "Day and time: "]);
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
      ...(mode === "rental" ? { driver, duration: length, car: props.car } : mode === "service" ? { estimate: price, duration: props.hourly ? `${hours} hours` : props.unitLabel } : mode === "monthly" ? { duration: "monthly", driver: true } : {}),
      page: location.pathname,
    };
    const r = await fetch("/api/ride", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
    const j = (await r?.json().catch(() => null)) as { ok?: boolean; id?: string; price?: number | null; errors?: Record<string, string>; error?: string } | null;
    if (!j?.ok) return setState({ errors: j?.errors, error: j?.error ?? (j?.errors ? undefined : "That didn't send. Use the WhatsApp button and we'll take it from there.") });
    trackLead("ride", { ride_mode: mode });
    setState({ done: j.id, price: j.price });
    props.onSent?.();
  };

  const shell = bare ? "text-ink" : "scroll-mt-24 rounded-[24px] bg-white p-4 text-ink shadow-[0_24px_60px_-30px_rgb(18_61_46/0.45)] ring-1 ring-line sm:p-6";
  if (state.done) {
    // The saved price, not the one on screen: the first-ride offer only counts once per number.
    const saved = picked ? undefined : (state.price ?? fallback ?? price);
    const priceText = saved ? `From AED ${saved.toLocaleString("en-US")}${mode === "monthly" ? " a month" : ""}` : "";
    const same = (l: string) => (shown && l === shown ? priceText && `Price on the site: ${priceText.replace("From", "from")}${mode === "transfer" ? ", Salik included" : ""}` : l);
    return (
      <FormSuccess
        id={bare ? undefined : "book"}
        title="Ride request received"
        refId={state.done}
        trip={from.name && to.name ? { from: from.name, to: to.name } : undefined}
        rows={[...(from.name && !to.name ? [["Where", from.name] as [string, string]] : []), ...(priceText ? [["Price", priceText] as [string, string]] : [])]}
        wa={`${message.split("\n").map(same).filter(Boolean).join("\n")}\nRef: ${state.done}`}
        cta="Confirm faster on WhatsApp"
        kind="ride"
        label={`${state.done} ${tag}`}
        line="rides"
        className={shell}
      >
        Your confirmation comes on WhatsApp shortly, with the car and pick-up time.
      </FormSuccess>
    );
  }

  const deal = mode === "transfer" && rideOfferLive();
  const err = state.errors ?? {};
  const title = mode === "transfer" ? "Where are you going?" : mode === "monthly" ? (school ? "Your school run" : "Your daily route") : mode === "rental" ? "Where do you need the car?" : "Where should we pick you up?";
  const choices = mode === "service" && props.destinations.length > 1;
  const two = routed;

  return (
    <form
      id={bare ? undefined : "book"}
      data-track-section={`ride_form_${mode}`}
      onSubmit={(e) => {
        e.preventDefault();
        if (form) void send();
        else setForm(true);
      }}
      className={shell}
    >
      {!bare && (
        <div className="flex items-start justify-between gap-3">
          <p className="text-[21px] font-bold leading-tight md:text-[24px]">{title}</p>
          {deal && <span className="shrink-0 rounded-full bg-[#fff0eb] px-3 py-1.5 text-[13px] font-bold text-[#c93414]">{RIDE_OFFER.pct}% off your first ride</span>}
        </div>
      )}
      <input type="text" name="website" value={who.website} onChange={(e) => setWho({ ...who, website: e.target.value })} className="hidden" tabIndex={-1} autoComplete="off" aria-hidden />

      <div className={`relative ${bare ? "" : "mt-3.5"} rounded-[18px] border border-line-strong bg-white transition focus-within:border-brand focus-within:ring-4 focus-within:ring-brand/10 ${two ? "pl-9" : ""}`}>
        {two && (
          <span className="pointer-events-none absolute bottom-[34px] left-[17px] top-[34px] w-3" aria-hidden>
            <span className="absolute left-0 top-0 size-3 rounded-full border-[3px] border-brand bg-white" />
            <span className={`trip-rail absolute bottom-3.5 left-[5px] top-3.5 w-0.5 ${from.ok && to.ok ? "trip-rail-on" : ""}`} />
            <span className="absolute bottom-0 left-0 size-3 rounded-[3px] bg-[#e0431f]" />
          </span>
        )}
        <PlaceInput label={mode === "monthly" ? "Home" : mode === "rental" ? (driver ? "Pick-up" : "Deliver to") : "Pick-up"} value={from} onChange={setFrom} near={to} locate placeholder="Building, hotel, mall or area" />
        {two && (
          <>
            <span className="mx-3.5 block h-px bg-line" />
            <PlaceInput label={mode === "transfer" ? "Drop-off" : school ? "School" : "Work"} value={to} onChange={setTo} near={from} placeholder={mode === "transfer" ? "Building, hotel, mall or area" : school ? "School name" : "Office, building or area"} />
            <button
              type="button"
              aria-label="Swap pick-up and drop-off"
              onClick={() => {
                setFrom(to);
                setTo(from);
              }}
              className="absolute right-2.5 top-1/2 z-10 grid size-10 -translate-y-1/2 place-items-center rounded-full border border-line bg-white text-[17px] font-bold text-brand shadow-sm transition hover:border-brand active:rotate-180"
            >
              ⇅
            </button>
          </>
        )}
      </div>
      {mode === "transfer" && !from.name && (
        <div className="mt-2.5">
          <p className="text-[13px] font-semibold text-muted">Landing soon? Tap your terminal</p>
          <div className="no-scrollbar -mx-4 mt-1.5 flex gap-1.5 overflow-x-auto px-4">
            {LANDING.map(([short, s]) => (
              <Choice key={short} on={false} onClick={() => (setFrom({ ...s, ok: true }), trackClick("ride_terminal", short))}>
                {short}
              </Choice>
            ))}
          </div>
        </div>
      )}
      {mode === "transfer" && !to.name && (
        <div className="mt-4">
          <p className="text-[13px] font-semibold text-muted">Or tap a popular trip for its price</p>
          <div className="no-scrollbar -mx-4 mt-1.5 flex gap-2.5 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6">
            {TRIPS.map((t, i) => (
              <button
                key={t.label}
                type="button"
                style={{ animationDelay: `${i * 60}ms` }}
                onClick={() => {
                  setFrom(from.ok ? from : { ...t.from, ok: true });
                  setTo({ ...t.to, ok: true });
                  trackClick("ride_popular", t.label);
                }}
                className="car-in group relative h-[104px] w-[124px] shrink-0 overflow-hidden rounded-[16px] bg-brand-deep text-left text-white transition active:scale-[.97]"
              >
                <Image src={t.photo} alt="" fill sizes="124px" className="no-reveal object-cover transition duration-500 group-hover:scale-110" />
                <span className="absolute inset-0 bg-[linear-gradient(180deg,rgb(6_25_15/0)_25%,rgb(6_25_15/.88))]" />
                <span className="absolute inset-x-2.5 bottom-2 leading-tight">
                  <span className="block text-[14.5px] font-bold">{t.label}</span>
                  <span className="block text-[13px] text-white/85">{from.ok ? "from here" : t.note}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
      {err.from && <span className="mt-1.5 block text-[13px] text-[#c2410c]">{err.from}</span>}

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

      {miss && <p role="status" className="mt-3 text-[14px] text-ink-2">{same ? "Pick-up and drop-off are the same place. Change one to see your price." : fallback ? <><b className="block text-[20px] text-ink">From AED {fallback.toLocaleString("en-US")}</b> We&rsquo;ll confirm on WhatsApp in 10 minutes.</> : "We’ll send your price on WhatsApp."}</p>}
      {(price || pricing) && (
        <div className="quote-in mt-3.5 overflow-hidden rounded-[18px] border border-line" aria-live="polite">
          {routed && (quote?.map ? <TripMap map={quote.map} /> : !quote && <div className="aspect-[360/190] bg-[#e9f1ec]" aria-hidden />)}
          <div className="p-4">
            {price ? (
              <>
                <div className="flex items-end justify-between gap-3">
                  <p className="leading-none">
                    <span className="block text-[13px] font-semibold text-muted">{mode === "monthly" ? "Shared seat, from" : picked ? "Standard car, from" : "Your estimate, from"}</span>
                    <span className="mt-1.5 flex flex-wrap items-baseline gap-x-2 text-[30px] font-extrabold tracking-[-0.02em] text-ink">
                      <Money n={price} />
                      {was && <s className="font-figure text-[17px] font-semibold text-muted">AED {was}</s>}
                      {mode === "monthly" && <span className="text-[15px] font-semibold text-muted">a month</span>}
                    </span>
                  </p>
                  {was && <span className="offer-stamp shrink-0 rounded-[10px] bg-[#e0431f] px-2.5 py-1.5 text-[14px] font-extrabold text-white">{quote!.offer!.pct}% off</span>}
                </div>
                <p className="mt-2.5 text-[14px] leading-snug text-ink-2">
                  {quote && `${quote.km} km, about ${quote.minutes} min without traffic. `}
                  {mode === "transfer" && (!quote?.gates ? "Salik included." : quote.gates.length ? `Salik included: ${quote.gates.join(", ")}.` : "No Salik gates on this route.")}
                  {mode === "service" && `${props.hourly ? `For ${hours} hours. ` : ""}We confirm the price before you pay.`}
                  {mode === "monthly" && "Two trips a day, your exact seat confirmed on WhatsApp."}
                </p>
                {picked && <p className="mt-1 text-[14px] font-semibold text-ink">We send the {picked} price on WhatsApp.</p>}
                {was && <p className="mt-1 text-[13px] text-muted">First ride only, until {quote!.offer!.ends}. We confirm the final price before you book.</p>}
              </>
            ) : (
              <p className="price-wait min-h-[134px] text-[15px] font-semibold text-ink-2">Working out your route</p>
            )}
          </div>
        </div>
      )}

      <WaQuote href={ridesWhatsapp(message)} onTap={() => (pingWa("ride", tag), trackClick("ride_whatsapp_now", tag))}>
        {mode === "transfer" ? (picked ? "Ask for this car" : price || (miss && !same) ? "Book this ride" : "Ask on WhatsApp") : mode === "monthly" ? "Get my monthly price" : mode === "rental" ? "See cars and prices" : "Book on WhatsApp"}
      </WaQuote>

      {!form ? (
        <button type="submit" className="mt-1 flex h-11 w-full items-center justify-center text-[14.5px] font-semibold text-ink underline-offset-4 hover:underline">
          Or leave your number and we&rsquo;ll message you
        </button>
      ) : (
        <div className="step-in mt-4 border-t border-line pt-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className={label}>Your name</span>
              <input className={field} value={who.name} onChange={(e) => setWho({ ...who, name: e.target.value })} autoComplete="name" autoFocus required />
              {err.name && <span className="mt-1 block text-[13px] text-[#c2410c]">{err.name}</span>}
            </label>
            <div>
              <span className={label}>WhatsApp number</span>
              <PhoneField value={who.phone} onChange={(x) => setWho({ ...who, phone: x })} required invalid={!!err.phone} />
              {err.phone && <span className="mt-1 block text-[13px] text-[#c2410c]">{err.phone}</span>}
            </div>
          </div>
          <button type="submit" disabled={state.busy} className="mt-4 flex h-[52px] w-full items-center justify-center rounded-full bg-brand text-[16px] font-bold text-white transition hover:brightness-110 active:scale-[.98] disabled:opacity-60">
            Send my trip
          </button>
        </div>
      )}
      {state.error && <p role="alert" className="mt-3 text-[14px] text-[#c2410c]">{state.error}</p>}
      <p className="mt-2 text-center text-[13px] text-muted">Nothing to pay now.</p>
    </form>
  );
}
