"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ridesWhatsapp } from "@/lib/contact";
import { PLACE_NAMES, VEHICLES, commuteRange, placeByName, quoteFare, roadKm, type Vehicle } from "@/lib/rides";
import { pingWa } from "./wa-button";
import { trackLead } from "./analytics";
import { trackClick } from "./track";
import { Icon } from "./ui";
import { PhoneField } from "./phone-field";
import { Choice, DayPicker, Stepper, WaQuote, dayIso, rideField as field, rideLabel as label, type Day } from "./ride-form-parts";

/**
 * One booking card for every ride page, phone first. The trip comes first and nothing personal is asked for it:
 *   transfer → from, to, when, people, car     monthly → home, work, hours, days, seat     rental → car, how long, when
 * Then two ways to finish: one tap to WhatsApp with the whole trip typed out (the main button), or leave a name and
 * number and the team writes first. Prices shown are always "from"; the server prices a card payment itself.
 */

type Props =
  | { mode: "transfer"; from?: string; to?: string; km?: number; fareKey?: string; airport?: boolean }
  | { mode: "monthly"; what: string; city: string; home?: string; work?: string; school?: boolean }
  | { mode: "rental"; what: string; city: string; car?: string; driver?: boolean; area?: string };

const AIRPORTS: [string, string][] = [
  ["DXB", "Dubai International Airport (DXB)"],
  ["DWC", "Al Maktoum International Airport (DWC)"],
  ["Abu Dhabi", "Zayed International Airport, Abu Dhabi (AUH)"],
  ["Sharjah", "Sharjah International Airport (SHJ)"],
];
const CARS = ["Economy", "Sedan", "SUV", "7-seater / van", "Luxury"];
const LENGTHS = ["1 day", "2–3 days", "1 week", "1 month", "3 months+"];
const HOURS = ["3 hours", "5 hours", "Full day", "Several days", "Monthly"];
const isAirport = (x: string) => placeByName(x)?.kind === "airport" || /airport|\b(dxb|dwc|auh|shj)\b/i.test(x);
const lines = (rows: (string | false | undefined)[]) => rows.filter(Boolean).join("\n");

export function RideBooking(props: Props) {
  const { mode } = props;
  const [from, setFrom] = useState(mode === "transfer" ? props.from ?? "" : mode === "monthly" ? props.home ?? "" : props.area ?? "");
  const [to, setTo] = useState(mode === "transfer" ? props.to ?? "" : mode === "monthly" ? props.work ?? "" : "");
  const [day, setDay] = useState<Day>({ pick: "tomorrow", date: "" });
  const [time, setTime] = useState("");
  const [back, setBack] = useState("");
  const [week, setWeek] = useState("Mon–Fri");
  const [seat, setSeat] = useState("Shared seat");
  const [v, setV] = useState<Vehicle>("sedan");
  const [pax, setPaxRaw] = useState(1);
  const [flight, setFlight] = useState("");
  const [car, setCar] = useState((mode === "rental" && props.car) || "Economy");
  const withDriver = mode === "rental" && !!props.driver;
  const [length, setLength] = useState(withDriver ? "5 hours" : "1 month");
  const [driver, setDriver] = useState(withDriver);
  const [who, setWho] = useState({ name: "", phone: "", note: "", website: "" });
  const [form, setForm] = useState(false);
  const [state, setState] = useState<{ busy?: "send" | "pay"; done?: string; errors?: Record<string, string>; error?: string }>({});
  const nameRef = useRef<HTMLInputElement>(null);

  // A bigger group needs a bigger car: move up on its own, never down.
  const setPax = (n: number) => {
    setPaxRaw(n);
    if (n > 4) setV("van");
    else if (n > 3) setV((x) => (x === "van" ? x : "suv"));
  };
  useEffect(() => {
    const on = (e: Event) => {
      const k = (e as CustomEvent<string>).detail;
      if (VEHICLES.some((x) => x.key === k)) setV(k as Vehicle);
    };
    window.addEventListener("ride:pick", on);
    return () => window.removeEventListener("ride:pick", on);
  }, []);
  useEffect(() => {
    if (form) nameRef.current?.focus({ preventScroll: false });
  }, [form]);

  const est = useMemo(() => (mode === "transfer" ? quoteFare(from, to, v) : undefined), [mode, from, to, v]);
  const seatFrom = useMemo(() => {
    // School seats are priced differently from office commutes, so no figure is shown there.
    if (mode !== "monthly" || props.school) return undefined;
    const a = placeByName(from);
    const b = placeByName(to);
    return a?.lat != null && b?.lat != null && a.key !== b.key ? commuteRange(roadKm(a, b))[0] : undefined;
  }, [mode, props, from, to]);
  const vehicle = VEHICLES.find((x) => x.key === v)!;
  const airportPickup = mode === "transfer" && isAirport(from);
  const school = mode === "monthly" && !!props.school;
  const what = mode === "transfer" ? "" : props.what;

  const when = `${day.pick === "date" && day.date ? day.date : day.pick}${time ? `, ${time}` : ""}`;
  const message =
    mode === "transfer"
      ? lines(["Hi Stayshay, please send me a price for this ride:", `From: ${from}`, `To: ${to}`, `${airportPickup ? "Landing" : "Pick-up"}: ${when}`, `Car: ${vehicle.name}, ${pax} ${pax === 1 ? "person" : "people"}`, airportPickup && `Flight number: ${flight.toUpperCase()}`])
      : mode === "monthly"
        ? lines([`Hi Stayshay, please send me a monthly price (${what}):`, `Home: ${from}`, `${school ? "School" : "Work"}: ${to}`, `Arrive by: ${time}`, back && `Finish: ${back}`, `Days: ${week}`, `${seat}, ${pax} ${pax === 1 ? "person" : "people"}`, `Start: ${day.pick === "date" && day.date ? day.date : day.pick}`])
        : lines([`Hi Stayshay, please send me a price (${what}):`, `Car: ${car}${driver ? " with driver" : ""}`, `For: ${length}`, `Start: ${when}`, `Where: ${from}`]);
  const label80 = (mode === "transfer" ? `${from || "?"} → ${to || "?"}` : mode === "monthly" ? `${what}: ${from || "?"} → ${to || "?"}` : `${what}: ${car}, ${length}`).slice(0, 80);

  const send = async (pay: boolean) => {
    setState({ busy: pay ? "pay" : "send" });
    trackClick("ride_form", label80);
    const base = { ...who, date: dayIso(day), time, from, to, page: location.pathname };
    const body =
      mode === "transfer"
        ? { ...base, mode, vehicle: v, passengers: pax, flight, pay }
        : mode === "monthly"
          ? { ...base, mode, what, passengers: pax, car: seat, duration: `monthly, ${week}`, driver: true, note: [back && `Finish ${back}`, who.note].filter(Boolean).join(" · ") }
          : { ...base, mode, what, car, driver, duration: length };
    const r = await fetch("/api/ride", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
    const j = (await r?.json().catch(() => null)) as { ok?: boolean; id?: string; payUrl?: string | null; errors?: Record<string, string>; error?: string } | null;
    if (!j?.ok) return setState({ errors: j?.errors, error: j?.error ?? (j?.errors ? undefined : "That didn't send. Use the WhatsApp button above and we'll take it from there.") });
    trackLead("ride", { ride_mode: mode });
    if (j.payUrl) {
      trackClick("ride_pay", `${j.id}`);
      location.href = j.payUrl;
      return;
    }
    setState({ done: j.id });
  };

  if (state.done)
    return (
      <div id="book" className="ride-pop scroll-mt-24 rounded-[24px] bg-white p-6 text-center shadow-[0_24px_60px_-30px_rgb(18_61_46/0.45)] ring-1 ring-line" role="status">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-[#e8f8ee] text-brand">
          <Icon name="check" size={28} />
        </span>
        <p className="font-display mt-4 text-[26px] leading-tight">We have your request</p>
        <p className="mt-1 text-[15px] text-ink-2">Ref {state.done}. We&rsquo;ll send the car and your price on WhatsApp.</p>
        <a href={ridesWhatsapp(`${message}\nRef: ${state.done}`)} target="_blank" rel="noopener noreferrer" onClick={() => pingWa("ride", `${state.done} ${label80}`.slice(0, 80))} className="mt-5 flex h-[52px] items-center justify-center gap-2 rounded-full bg-[#25D366] text-[16px] font-bold text-white">
          <Icon name="whatsapp" size={19} /> Get the price faster on WhatsApp
        </a>
      </div>
    );

  const err = state.errors ?? {};
  const title = mode === "transfer" ? (airportPickup ? "Book your airport pick-up" : "Where are you going?") : mode === "monthly" ? (school ? "Your school run" : "Your daily route") : driver ? "Book a car with driver" : "Which car, and for how long?";
  const price = mode === "transfer" ? (est ? `from AED ${est}` : "") : seatFrom && seat === "Shared seat" ? `from AED ${seatFrom} / month` : "";

  return (
    <form
      id="book"
      data-track-section={`ride_form_${mode}`}
      onSubmit={(e) => {
        e.preventDefault();
        if (!form) return setForm(true);
        void send((e.nativeEvent as SubmitEvent).submitter?.getAttribute("value") === "pay");
      }}
      className="scroll-mt-24 rounded-[24px] bg-white p-4 text-ink shadow-[0_24px_60px_-30px_rgb(18_61_46/0.45)] ring-1 ring-line sm:p-6"
    >
      <datalist id="ride-places">
        {PLACE_NAMES.map((p) => (
          <option key={p} value={p} />
        ))}
      </datalist>
      <input type="text" name="website" value={who.website} onChange={(e) => setWho({ ...who, website: e.target.value })} className="hidden" tabIndex={-1} autoComplete="off" aria-hidden />

      <div className="flex min-h-7 items-baseline justify-between gap-3">
        <p className="text-[18px] font-bold leading-tight">{title}</p>
        {price && <p className="font-figure shrink-0 text-[15px] font-bold text-brand">{price}</p>}
      </div>

      {mode !== "rental" && (
        <div className="relative mt-3 grid gap-2">
          <label className="block">
            <span className={label}>{mode === "monthly" ? "Home" : "From"}</span>
            <input className={field} list="ride-places" value={from} onChange={(e) => setFrom(e.target.value)} placeholder={mode === "monthly" ? "Area or building" : "Airport, area or hotel"} required={form} autoComplete="off" enterKeyHint="next" />
          </label>
          {mode === "transfer" && (!from || airportPickup) && (
            <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
              {AIRPORTS.map(([s, full]) => (
                <Choice key={s} small on={from === full} onClick={() => setFrom(full)}>
                  {s}
                </Choice>
              ))}
            </div>
          )}
          <label className="block">
            <span className={label}>{mode === "transfer" ? "To" : school ? "School" : "Work"}</span>
            <input className={field} list="ride-places" value={to} onChange={(e) => setTo(e.target.value)} placeholder={mode === "transfer" ? "Area, building or hotel" : school ? "School name or area" : "Office area or building"} required={form} autoComplete="off" enterKeyHint="next" />
          </label>
          {mode === "transfer" && (
            <button
              type="button"
              aria-label="Swap pick-up and drop-off"
              onClick={() => {
                setFrom(to);
                setTo(from);
              }}
              className="absolute right-1 top-[-6px] flex h-8 items-center rounded-full px-2.5 text-[13px] font-semibold text-brand hover:bg-mint"
            >
              ⇅ Swap
            </button>
          )}
          {err.from && <span className="block text-[13px] text-[#c2410c]">{err.from}</span>}
        </div>
      )}

      {mode === "rental" && (
        <>
          <p className={`${label} mt-4`}>Car</p>
          <div className="flex flex-wrap gap-1.5">
            {CARS.map((c) => (
              <Choice key={c} on={car === c} onClick={() => setCar(c)}>
                {c}
              </Choice>
            ))}
          </div>
          <p className={`${label} mt-4`}>For how long</p>
          <div className="flex flex-wrap gap-1.5">
            {(driver ? HOURS : LENGTHS).map((c) => (
              <Choice key={c} on={length === c} onClick={() => setLength(c)}>
                {c}
              </Choice>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-1.5">
            <Choice
              on={!driver}
              onClick={() => {
                setDriver(false);
                if (!LENGTHS.includes(length)) setLength("1 month");
              }}
            >
              I&rsquo;ll drive
            </Choice>
            <Choice
              on={driver}
              onClick={() => {
                setDriver(true);
                if (!HOURS.includes(length)) setLength("5 hours");
              }}
            >
              With a driver
            </Choice>
          </div>
          <label className="mt-4 block">
            <span className={label}>{driver ? "Pick-up area" : "Deliver to"}</span>
            <input className={field} list="ride-places" value={from} onChange={(e) => setFrom(e.target.value)} placeholder="Area, building or hotel" autoComplete="off" />
          </label>
        </>
      )}

      <div className="mt-4">
        <p className={label}>{mode === "monthly" ? "Start" : "When"}</p>
        <DayPicker value={day} onChange={setDay} />
        {err.date && <span className="mt-1 block text-[13px] text-[#c2410c]">{err.date}</span>}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <label className="block min-w-0">
          <span className={label}>{mode === "monthly" ? "Arrive by" : airportPickup ? "Landing time" : "Time"}</span>
          <input type="time" className={field} value={time} onChange={(e) => setTime(e.target.value)} />
        </label>
        {mode === "monthly" ? (
          <label className="block min-w-0">
            <span className={label}>Finish at</span>
            <input type="time" className={field} value={back} onChange={(e) => setBack(e.target.value)} />
          </label>
        ) : mode === "transfer" ? (
          <div className="min-w-0">
            <span className={label}>People</span>
            <Stepper value={pax} min={1} max={14} onChange={setPax} noun="people" />
          </div>
        ) : null}
      </div>

      {mode === "monthly" && (
        <>
          <p className={`${label} mt-4`}>Days</p>
          <div className="flex flex-wrap gap-1.5">
            {["Mon–Fri", "Mon–Sat", "Shifts change"].map((c) => (
              <Choice key={c} on={week === c} onClick={() => setWeek(c)}>
                {c}
              </Choice>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-1.5">
            {["Shared seat", "Private car"].map((c) => (
              <Choice key={c} on={seat === c} onClick={() => setSeat(c)}>
                {c}
              </Choice>
            ))}
          </div>
        </>
      )}

      {mode === "transfer" && (
        <>
          <p className={`${label} mt-4`}>Car</p>
          <div className="grid grid-cols-4 gap-1.5">
            {VEHICLES.map((x) => (
              <button
                type="button"
                key={x.key}
                aria-pressed={v === x.key}
                onClick={() => setV(x.key)}
                className={`min-w-0 rounded-[14px] border px-1 py-2.5 text-center transition active:scale-[.97] ${v === x.key ? "border-brand bg-[#f0faf4] ring-2 ring-brand/20" : "border-line hover:border-brand/40"}`}
              >
                <span className="block text-[14px] font-bold">{x.key === "van" ? "Van" : x.name}</span>
                <span className="block text-[12px] text-muted">{x.seats.replace("Up to ", "1–")} seats</span>
              </button>
            ))}
          </div>
        </>
      )}

      <WaQuote href={ridesWhatsapp(message)} onTap={() => (pingWa("ride", label80), trackClick("ride_whatsapp_now", label80))}>
        {mode === "monthly" ? "Get my monthly price" : "Get my price on WhatsApp"}
      </WaQuote>

      {!form ? (
        <button type="submit" className="mt-2 flex h-12 w-full items-center justify-center rounded-full border border-line-strong text-[15px] font-semibold text-ink transition hover:border-ink active:scale-[.98]">
          Or leave your number, we&rsquo;ll message you
        </button>
      ) : (
        <div className="mt-4 border-t border-line pt-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className={label}>Your name</span>
              <input ref={nameRef} className={field} value={who.name} onChange={(e) => setWho({ ...who, name: e.target.value })} autoComplete="name" required />
              {err.name && <span className="mt-1 block text-[13px] text-[#c2410c]">{err.name}</span>}
            </label>
            <div>
              <span className={label}>WhatsApp number</span>
              <PhoneField value={who.phone} onChange={(x) => setWho({ ...who, phone: x })} required invalid={!!err.phone} />
              {err.phone && <span className="mt-1 block text-[13px] text-[#c2410c]">{err.phone}</span>}
            </div>
          </div>
          {airportPickup && (
            <label className="mt-3 block">
              <span className={label}>Flight number (optional)</span>
              <input className={`${field} uppercase placeholder:normal-case`} value={flight} onChange={(e) => setFlight(e.target.value)} placeholder="EK 501" maxLength={12} autoComplete="off" />
            </label>
          )}
          <label className="mt-3 block">
            <span className={label}>Anything we should know? (optional)</span>
            <input className={field} value={who.note} onChange={(e) => setWho({ ...who, note: e.target.value })} placeholder={mode === "transfer" ? "Child seat, extra bags, map pin" : "Exact building, extra stop"} />
          </label>
          <button type="submit" disabled={!!state.busy} className="mt-4 flex h-[52px] w-full items-center justify-center rounded-full bg-brand text-[16px] font-bold text-white transition hover:brightness-110 active:scale-[.98] disabled:opacity-60">
            {state.busy === "send" ? "Sending…" : "Send my request"}
          </button>
          {est ? (
            <button type="submit" value="pay" disabled={!!state.busy} className="mt-2 flex h-12 w-full items-center justify-center rounded-full border border-line-strong text-[15px] font-semibold transition hover:border-ink disabled:opacity-60">
              {state.busy === "pay" ? "Opening secure payment…" : `Pay AED ${est} by card now`}
            </button>
          ) : null}
        </div>
      )}
      {state.error && <p role="alert" className="mt-3 text-[14px] text-[#c2410c]">{state.error}</p>}
      <p className="mt-3 text-center text-[13px] text-muted">{mode === "rental" && !driver ? "Nothing to pay now. Your quote shows the deposit and km limit." : "Nothing to pay until you agree the price."}</p>
    </form>
  );
}
