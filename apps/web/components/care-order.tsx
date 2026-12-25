"use client";

import { useEffect, useState } from "react";
import { trackLead } from "./analytics";
import { trackClick } from "./track";
import { FormSuccess, WaInstead } from "./form-success";
import { PhoneField } from "./phone-field";
import { DayField, PickField, TextField, fieldBox, fieldName, mainButton, onWhite, uaeDate, useToday } from "./fields";

/**
 * Order form for care at home (manicure, pedicure, massage, physio, salon). These need details before anyone
 * can be sent (which treatment, how many people, a woman professional, the slot), so it is a form first,
 * with WhatsApp as the confirmation step after it.
 */

export const SLOTS = ["Morning (9–12)", "Afternoon (12–4)", "Evening (4–8)", "Late (8–11)"];

export function CareOrder({ service, name, jobs }: { service: string; name: string; jobs: string[] }) {
  const [f, setF] = useState({ jobs: [] as string[], area: "", date: "", time: SLOTS[2], people: 1, woman: false, name: "", phone: "", note: "", website: "" });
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
      date: /^\d{4}-\d{2}-\d{2}$/.test(date) && date >= uaeDate() ? date : x.date,
      time: SLOTS.includes(time) ? time : x.time,
      people: people >= 1 && people <= 6 ? people : x.people,
      woman: q.get("woman") === "1" || x.woman,
      note: q.get("note")?.slice(0, 200) || x.note,
    }));
  }, [jobs]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState({ busy: true });
    trackClick("care_order", `${service}: ${f.jobs.join(", ")}`.slice(0, 80));
    const r = await fetch("/api/service-order", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...f, date: f.date || uaeDate(), service, page: location.pathname }) }).catch(() => null);
    const j = (await r?.json().catch(() => null)) as { ok?: boolean; id?: string; errors?: Record<string, string>; error?: string } | null;
    if (j?.ok) {
      trackLead("service", { service });
      setState({ id: j.id });
    } else setState({ errors: j?.errors, error: j?.error ?? (j?.errors ? undefined : "Something went wrong. Send it on WhatsApp instead.") });
  };

  const summary = `${f.jobs.join(", ") || name} for ${f.people} ${f.people === 1 ? "person" : "people"} in ${f.area || "?"} on ${f.date || today}, ${f.time}${f.woman ? ", woman professional please" : ""}`;

  if (state.id) {
    return (
      <FormSuccess id="order" title="Order received" refId={state.id} rows={[["Visit", summary]]} wa={`Hi Stayshay, I just ordered ${summary}. Ref ${state.id}. Please confirm the professional and price.`} cta="Confirm faster on WhatsApp" kind="service" label={`${state.id} ${summary}`} line="care">
        Your confirmation comes on WhatsApp shortly, with the professional, the price and the slot.
      </FormSuccess>
    );
  }

  const err = state.errors ?? {};
  const bad = (k: string) => err[k] && <span className="mt-1 block text-[14px] text-[#b3380c]">{err[k]}</span>;
  return (
    <form id="order" onSubmit={submit} className="scroll-mt-24 rounded-[16px] bg-white p-4 shadow-[0_8px_24px_rgb(11_42_31/0.10)] md:p-6">
      <input type="text" name="website" value={f.website} onChange={(e) => set("website", e.target.value)} className="hidden" tabIndex={-1} autoComplete="off" aria-hidden />
      <h2 className="text-[20px] font-bold leading-tight">What do you need?</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        {jobs.map((j) => {
          const on = f.jobs.includes(j);
          return (
            <button type="button" key={j} aria-pressed={on} onClick={() => set("jobs", on ? f.jobs.filter((x) => x !== j) : [...f.jobs, j])} className={`min-h-11 rounded-[12px] border px-4 text-[14px] font-semibold text-ink ${on ? "border-lime bg-lime" : "border-line bg-white hover:border-brand"}`}>
              {j}
            </button>
          );
        })}
      </div>
      {bad("jobs")}
      <div className="mt-4 grid gap-2">
        <div>
          <TextField label="Where" value={f.area} onChange={(e) => set("area", e.target.value)} placeholder="Your area" maxLength={60} required />
          {bad("area")}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <DayField label="Day" value={f.date} min={today} onChange={(d) => set("date", d)} />
          <PickField label="Time" value={f.time} onChange={(e) => set("time", e.target.value)}>
            {SLOTS.map((s) => <option key={s}>{s}</option>)}
          </PickField>
        </div>
        {bad("date")}
        <PickField label="How many people" value={f.people} onChange={(e) => set("people", Number(e.target.value))}>
          {[1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n === 1 ? "Just me" : `${n} people`}</option>)}
        </PickField>
        <label className="flex min-h-11 items-center gap-3 px-1 text-[16px]">
          <input type="checkbox" checked={f.woman} onChange={(e) => set("woman", e.target.checked)} className="size-5 accent-[#123d2e]" /> I’d like a woman professional
        </label>
        <div>
          <TextField label="Your name" value={f.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" required />
          {bad("name")}
        </div>
        <div>
          <div className={fieldBox}>
            <span className={fieldName}>WhatsApp number</span>
            <PhoneField bare value={f.phone} onChange={(v) => set("phone", v)} required />
          </div>
          {bad("phone")}
        </div>
        <TextField label="Note (optional)" value={f.note} onChange={(e) => set("note", e.target.value)} placeholder="Building name, or anything we should know" maxLength={200} />
        {state.error && <p role="alert" className="text-[14px] text-[#b3380c]">{state.error}</p>}
        <button disabled={state.busy} className={`${mainButton} ${onWhite}`}>{state.busy ? "Sending your booking" : "Book this visit"}</button>
      </div>
      <WaInstead text={`Hi Stayshay, I'd like to book ${f.jobs.join(", ") || name}${f.area ? ` in ${f.area}` : ""}, ${f.date || today}, ${f.time}. What is the price?`} kind="service" label={`form: ${name}`} line="care" />
      <p className="mt-2 text-center text-[14px] text-ink-2">Nothing to pay now. We confirm who is coming and the price first.</p>
    </form>
  );
}
