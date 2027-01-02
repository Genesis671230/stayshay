"use client";

import { useEffect, useRef, useState } from "react";
import { trackLead, trackStep } from "./analytics";
import { useCity } from "./city";
import { trackClick } from "./track";
import { FormSuccess, WaInstead } from "./form-success";
import { PhoneField, phoneOk } from "./phone-field";
import { DayField, PickField, TextField, fieldBox, dayLabel, fieldName, mainButton, onWhite, uaeDate, useToday } from "./fields";

/**
 * The order form at the top of every service page. Two short steps: what, where and when; then who. WhatsApp stays one
 * tap away for people who would rather write. `care` adds the questions only a visit to a person needs.
 */

export const SLOTS = ["Morning (9–12)", "Afternoon (12–4)", "Evening (4–8)", "Late (8–11)"];

export function CareOrder({ service, name, jobs, care = true, move = false }: { service: string; name: string; jobs: string[]; care?: boolean; move?: boolean }) {
  const { emirate } = useCity();
  const [step, setStep] = useState(1);
  const box = useRef<HTMLFormElement>(null);
  const [f, setF] = useState({ jobs: [] as string[], area: "", to: "", date: "", time: move ? SLOTS[0] : SLOTS[2], people: 1, woman: false, name: "", phone: "", note: "", website: "" });
  const today = useToday();
  const [state, setState] = useState<{ busy?: boolean; id?: string; errors?: Record<string, string>; error?: string }>({});
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((x) => ({ ...x, [k]: v }));

  // Links from listing pages carry the job; the care page and the homepage carry the area, day and what matters.
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const [job, date, time, people] = [q.get("job"), q.get("date") ?? "", q.get("time") ?? "", Number(q.get("people"))];
    setF((x) => ({
      ...x,
      jobs: job && jobs.includes(job) ? [job] : x.jobs,
      area: q.get("area")?.slice(0, 60) || x.area,
      to: q.get("to")?.slice(0, 60) || x.to,
      date: /^\d{4}-\d{2}-\d{2}$/.test(date) && date >= uaeDate() ? date : x.date,
      time: SLOTS.includes(time) ? time : x.time,
      people: people >= 1 && people <= 6 ? people : x.people,
      woman: q.get("woman") === "1" || x.woman,
      note: q.get("note")?.slice(0, 200) || x.note,
    }));
  }, [jobs]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 1) {
      const missing: Record<string, string> = {};
      if (!f.jobs.length) missing.jobs = "Choose at least one.";
      if (!f.area.trim()) missing.area = "Tell us the area or building.";
      if (move && !f.to.trim()) missing.to = "Tell us where it goes.";
      setState({ errors: missing });
      if (Object.keys(missing).length) return;
      trackStep("service_order", 1, "visit", { service });
      setStep(2);
      requestAnimationFrame(() => box.current?.querySelector<HTMLInputElement>("[data-first]")?.focus({ preventScroll: true }));
      return;
    }
    if (!phoneOk(f.phone)) return setState({ errors: { phone: "Enter your full WhatsApp number." } });
    setState({ busy: true });
    trackClick("care_order", `${service}: ${f.jobs.join(", ")}`.slice(0, 80));
    const r = await fetch("/api/service-order", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...f, city: emirate ?? "", date: f.date || uaeDate(), service, page: location.pathname }) }).catch(() => null);
    const j = (await r?.json().catch(() => null)) as { ok?: boolean; id?: string; errors?: Record<string, string>; error?: string } | null;
    if (j?.ok) {
      trackLead("service", { service });
      setState({ id: j.id });
    } else {
      if (j?.errors && (j.errors.jobs || j.errors.area || j.errors.to || j.errors.date)) setStep(1);
      setState({ errors: j?.errors, error: j?.error ?? (j?.errors ? undefined : "Something went wrong. Send it on WhatsApp instead.") });
    }
  };

  const summary = `${f.jobs.join(", ") || name}${care ? ` for ${f.people} ${f.people === 1 ? "person" : "people"}` : ""} ${move ? `from ${f.area || "?"} to ${f.to || "?"}` : `in ${f.area || "?"}`} on ${f.date || today}, ${f.time}${f.woman ? ", woman professional please" : ""}`;

  if (state.id) {
    return (
      <FormSuccess id="order" title="Order received" refId={state.id} rows={[[move ? "Move" : "Visit", summary]]} wa={`Hi Stayshay, I just ordered ${summary}. Ref ${state.id}. Please confirm who is coming and the price.`} cta="Confirm faster on WhatsApp" kind="service" label={`${state.id} ${summary}`} line="care">
        Your confirmation comes on WhatsApp shortly, with who is coming, the price and the time.
      </FormSuccess>
    );
  }

  const err = state.errors ?? {};
  const bad = (k: string) => err[k] && <span role="alert" className="block text-[14px] text-[#b3380c]">{err[k]}</span>;
  return (
    <form ref={box} id="order" data-form="service_order" noValidate onSubmit={submit} className="scroll-mt-24 rounded-[16px] bg-white p-4 shadow-[0_8px_24px_rgb(11_42_31/0.10)] md:p-5">
      <input type="text" name="website" value={f.website} onChange={(e) => set("website", e.target.value)} className="hidden" tabIndex={-1} autoComplete="off" aria-hidden />
      {step === 1 ? (
        <div className="grid gap-2">
          <h2 className="text-[20px] font-bold leading-tight">What do you need?</h2>
          <div className="mt-1 flex flex-wrap gap-2">
            {jobs.map((j) => {
              const on = f.jobs.includes(j);
              return (
                <button type="button" key={j} aria-pressed={on} onClick={() => set("jobs", on ? f.jobs.filter((x) => x !== j) : [...f.jobs, j])} className={`min-h-11 rounded-[12px] border px-3.5 text-[14px] font-semibold text-ink ${on ? "border-lime bg-lime" : "border-line bg-white hover:border-brand"}`}>
                  {j}
                </button>
              );
            })}
          </div>
          {bad("jobs")}
          <TextField className="mt-1" label={move ? "From" : "Where"} value={f.area} onChange={(e) => set("area", e.target.value)} placeholder="Area or building" maxLength={60} />
          {bad("area")}
          {move && <TextField label="To" value={f.to} onChange={(e) => set("to", e.target.value)} placeholder="Area or building" maxLength={60} />}
          {bad("to")}
          <div className="grid grid-cols-2 gap-2">
            <DayField label="Day" value={f.date} min={today} onChange={(d) => set("date", d)} />
            <PickField label="Time" value={f.time} onChange={(e) => set("time", e.target.value)}>
              {SLOTS.map((x) => <option key={x} value={x}>{x}</option>)}
            </PickField>
          </div>
          {bad("date")}
          <button className={`${mainButton} ${onWhite}`}>Continue</button>
        </div>
      ) : (
        <div className="grid gap-2">
          <button type="button" onClick={() => setStep(1)} className="flex min-h-11 items-center justify-between gap-3 rounded-[12px] bg-surface px-4 py-2 text-left text-[14px] leading-snug text-ink">
            <span className="min-w-0"><b className="block truncate">{f.jobs.join(", ")}</b><span className="block truncate text-ink-2">{f.area}{move && ` to ${f.to}`}, {dayLabel(f.date, today).toLowerCase()}, {f.time.replace(/ \(.*/, "").toLowerCase()}</span></span>
            <span className="shrink-0 font-semibold underline underline-offset-4">Change</span>
          </button>
          <TextField data-first label="Your name" value={f.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" />
          {bad("name")}
          <div className={fieldBox}>
            <span className={fieldName}>WhatsApp number</span>
            <PhoneField bare value={f.phone} onChange={(v) => set("phone", v)} invalid={!!err.phone} />
          </div>
          {bad("phone")}
          {care && (
            <PickField label="How many people" value={f.people} onChange={(e) => set("people", Number(e.target.value))}>
              {[1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n === 1 ? "Just me" : `${n} people`}</option>)}
            </PickField>
          )}
          <TextField label="Note (optional)" value={f.note} onChange={(e) => set("note", e.target.value)} placeholder="Anything we should know" maxLength={200} />
          {care && (
            <label className="flex min-h-11 items-center gap-3 px-1 text-[16px]">
              <input type="checkbox" checked={f.woman} onChange={(e) => set("woman", e.target.checked)} className="size-5 accent-[#123d2e]" /> I’d like a woman professional
            </label>
          )}
          {state.error && <p role="alert" className="text-[14px] text-[#b3380c]">{state.error}</p>}
          <button disabled={state.busy} className={`${mainButton} ${onWhite}`}>{state.busy ? "Sending your booking" : move ? "Book this move" : "Book this visit"}</button>
          <p className="text-center text-[14px] text-ink-2">Nothing to pay now. You agree the price first.</p>
        </div>
      )}
      <WaInstead text={`Hi Stayshay, I'd like to book ${f.jobs.join(", ") || name}${f.area ? (move ? ` from ${f.area}${f.to ? ` to ${f.to}` : ""}` : ` in ${f.area}`) : ""}, ${f.date || today}, ${f.time}. What is the price?`} kind="service" label={`form: ${name}`} line="care" />
    </form>
  );
}
