"use client";

import { useEffect, useState } from "react";
import { careWhatsapp as stayshayWhatsapp } from "@/lib/contact";
import { pingWa } from "./wa-button";
import { trackLead } from "./analytics";
import { trackClick } from "./track";
import { Icon } from "./ui";

/**
 * Order form for care at home (manicure, pedicure, massage, physio, salon). These need details before anyone
 * can be sent (which treatment, how many people, a woman professional, the slot), so it is a form first,
 * with WhatsApp as the confirmation step after it.
 */

const field = "h-12 w-full rounded-[14px] border border-line bg-white px-3.5 text-[15px] outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10";
const label = "mb-1.5 block text-[12.5px] font-semibold text-ink-2";
const today = () => new Date(Date.now() + 4 * 3_600_000).toISOString().slice(0, 10);
const SLOTS = ["Morning (9–12)", "Afternoon (12–4)", "Evening (4–8)", "Late (8–11)"];

export function CareOrder({ service, name, jobs }: { service: string; name: string; jobs: string[] }) {
  const [f, setF] = useState({ jobs: [] as string[], area: "", date: today(), time: SLOTS[2], people: 1, woman: false, name: "", phone: "", note: "", website: "" });
  const [state, setState] = useState<{ busy?: boolean; id?: string; errors?: Record<string, string>; error?: string }>({});
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((x) => ({ ...x, [k]: v }));

  // A link like ?job=Manicure%20%26%20pedicure#order (from listing pages) arrives with that job picked.
  useEffect(() => {
    const j = new URLSearchParams(location.search).get("job");
    if (j && jobs.includes(j)) setF((x) => ({ ...x, jobs: [j] }));
  }, [jobs]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState({ busy: true });
    trackClick("care_order", `${service}: ${f.jobs.join(", ")}`.slice(0, 80));
    const r = await fetch("/api/service-order", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...f, service, page: location.pathname }) }).catch(() => null);
    const j = (await r?.json().catch(() => null)) as { ok?: boolean; id?: string; errors?: Record<string, string>; error?: string } | null;
    if (j?.ok) {
      trackLead("service", { service });
      setState({ id: j.id });
    } else setState({ errors: j?.errors, error: j?.error ?? (j?.errors ? undefined : "Something went wrong. Send it on WhatsApp instead.") });
  };

  const summary = `${f.jobs.join(", ") || name} for ${f.people} ${f.people === 1 ? "person" : "people"} in ${f.area || "?"} on ${f.date}, ${f.time}${f.woman ? ", woman professional please" : ""}`;

  if (state.id) {
    const msg = `Hi Patricia, I just ordered ${summary}. Ref ${state.id}. Please confirm the professional and price.`;
    return (
      <div id="order" className="ride-pop scroll-mt-24 rounded-[24px] bg-white p-6 text-center shadow-[0_24px_60px_-30px_rgb(18_61_46/0.45)] ring-1 ring-line">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-[#e8f8ee] text-brand">
          <Icon name="check" size={28} />
        </span>
        <p className="font-display mt-4 text-[26px] leading-tight">Order received</p>
        <p className="mt-1 text-[14.5px] text-ink-2">Ref {state.id}. We confirm the professional, the price and the slot on WhatsApp.</p>
        <p className="mt-3 rounded-[14px] bg-surface px-4 py-3 text-left text-[13.5px] text-ink-2">{summary}</p>
        <a href={stayshayWhatsapp(msg)} target="_blank" rel="noopener noreferrer" onClick={() => pingWa("service", `${state.id} ${summary}`.slice(0, 80))} className="mt-5 flex h-12 items-center justify-center gap-2 rounded-full bg-[#25D366] text-[15px] font-bold text-white hover:brightness-105">
          <Icon name="whatsapp" size={18} /> Confirm faster on WhatsApp
        </a>
      </div>
    );
  }

  const err = state.errors ?? {};
  const bad = (k: string) => err[k] && <span className="mt-1 block text-[12px] text-[#c2410c]">{err[k]}</span>;
  return (
    <form id="order" onSubmit={submit} className="scroll-mt-24 rounded-[24px] bg-white p-5 shadow-[0_24px_60px_-30px_rgb(18_61_46/0.45)] ring-1 ring-line md:p-6">
      <input type="text" name="website" value={f.website} onChange={(e) => set("website", e.target.value)} className="hidden" tabIndex={-1} autoComplete="off" aria-hidden />
      <p className="font-display text-[24px] leading-tight">Order a visit</p>
      <p className="mt-1 text-[13.5px] text-muted">Pick what you need. We confirm the professional and the price before anyone comes.</p>

      <span className={`${label} mt-4`}>What do you need?</span>
      <div className="flex flex-wrap gap-2">
        {jobs.map((j) => {
          const on = f.jobs.includes(j);
          return (
            <button type="button" key={j} aria-pressed={on} onClick={() => set("jobs", on ? f.jobs.filter((x) => x !== j) : [...f.jobs, j])} className={`h-10 rounded-full border px-4 text-[13.5px] font-medium transition ${on ? "border-brand bg-brand text-white" : "border-line text-ink-2 hover:border-line-strong"}`}>
              {on && "✓ "}
              {j}
            </button>
          );
        })}
      </div>
      {bad("jobs")}

      <div className="mt-4 grid grid-cols-2 gap-3">
        <label className="col-span-2 sm:col-span-1">
          <span className={label}>Area</span>
          <input className={field} value={f.area} onChange={(e) => set("area", e.target.value)} placeholder="JLT, Al Barsha, Deira…" required />
          {bad("area")}
        </label>
        <label className="col-span-2 sm:col-span-1">
          <span className={label}>How many people</span>
          <select className={field} value={f.people} onChange={(e) => set("people", Number(e.target.value))}>
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n} value={n}>
                {n === 1 ? "Just me" : `${n} people (flatmates)`}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className={label}>Day</span>
          <input type="date" className={field} value={f.date} min={today()} onChange={(e) => set("date", e.target.value)} required />
          {bad("date")}
        </label>
        <label>
          <span className={label}>Time</span>
          <select className={field} value={f.time} onChange={(e) => set("time", e.target.value)}>
            {SLOTS.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
      </div>
      <label className="mt-3 flex items-center gap-2 text-[14px]">
        <input type="checkbox" checked={f.woman} onChange={(e) => set("woman", e.target.checked)} className="size-4 accent-[#1f7a57]" /> I’d like a woman professional
      </label>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label>
          <span className={label}>Your name</span>
          <input className={field} value={f.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" required />
          {bad("name")}
        </label>
        <label>
          <span className={label}>WhatsApp number</span>
          <input className={field} value={f.phone} onChange={(e) => set("phone", e.target.value)} inputMode="tel" autoComplete="tel" placeholder="05x xxx xxxx" required />
          {bad("phone")}
        </label>
      </div>
      <label className="mt-3 block">
        <span className={label}>Note (optional)</span>
        <input className={field} value={f.note} onChange={(e) => set("note", e.target.value)} placeholder="Gel polish, deep tissue, building name…" />
      </label>

      {state.error && <p className="mt-3 text-[13px] text-[#c2410c]">{state.error}</p>}
      <button disabled={state.busy} className="mt-5 flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-brand text-[16px] font-bold text-white transition hover:brightness-110 active:scale-[.98] disabled:opacity-60">
        {state.busy ? "Sending…" : "Place order"}
      </button>
      <p className="mt-2.5 text-center text-[12px] text-muted">No payment now. You get the price and the professional’s details on WhatsApp before the visit.</p>
    </form>
  );
}
