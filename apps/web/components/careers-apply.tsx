"use client";

import { useState } from "react";
import { stayshayWhatsapp, type WaRoute } from "@/lib/contact";
import { pingWa } from "./wa-button";
import { track } from "./analytics";
import { Icon } from "./ui";

const field = "h-12 w-full rounded-[14px] border border-line bg-white px-3.5 text-[15px] outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10";
const label = "mb-1.5 block text-[12.5px] font-semibold text-ink-2";

/** Apply in under a minute: saved as a job lead (Telegram alert), then WhatsApp to the team that hires for the role. */
export function CareersApply({ roles, role, hub, hubs, line, waText }: { roles: { slug: string; title: string }[]; role?: string; hub?: string; hubs: { slug: string; name: string }[]; line: WaRoute; waText: string }) {
  const [f, setF] = useState({ role: role ?? "", hub: hub ?? "", name: "", phone: "", experience: "", portfolio: "", note: "", website: "" });
  const [state, setState] = useState<{ busy?: boolean; id?: string; errors?: Record<string, string>; error?: string }>({});
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((x) => ({ ...x, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState({ busy: true });
    const r = await fetch("/api/careers", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...f, page: location.pathname }) }).catch(() => null);
    const j = (await r?.json().catch(() => null)) as { ok?: boolean; id?: string; errors?: Record<string, string>; error?: string } | null;
    if (j?.ok) {
      track("generate_lead", { method: "careers", label: f.role });
      setState({ id: j.id });
    } else setState({ errors: j?.errors, error: j?.error ?? (j?.errors ? undefined : "Something went wrong. Send it on WhatsApp instead.") });
  };

  const title = roles.find((r) => r.slug === f.role)?.title ?? "a role";
  if (state.id) {
    const msg = `Hi Stayshay, I just applied for ${title} (ref ${state.id}). Here is my CV / portfolio:`;
    return (
      <div id="apply" className="scroll-mt-24 rounded-[24px] bg-white p-6 text-center ring-1 ring-line">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-[#e8f8ee] text-brand">
          <Icon name="check" size={26} />
        </span>
        <p className="font-display mt-4 text-[24px]">Application received</p>
        <p className="mt-2 text-[14.5px] text-muted">Ref {state.id}. Send your CV or portfolio on WhatsApp so we can call you sooner.</p>
        <a href={stayshayWhatsapp(msg, { line })} target="_blank" rel="noopener noreferrer" onClick={() => pingWa("careers", title)} className="mt-5 flex h-12 items-center justify-center gap-2 rounded-full bg-[#25d366] text-[15px] font-bold text-white">
          <Icon name="whatsapp" size={18} /> Send CV on WhatsApp
        </a>
      </div>
    );
  }

  const err = (k: string) => state.errors?.[k] && <span className="mt-1 block text-[12.5px] text-red-600">{state.errors[k]}</span>;
  return (
    <form id="apply" onSubmit={submit} className="scroll-mt-24 rounded-[24px] bg-white p-5 shadow-[0_24px_60px_-30px_rgb(18_61_46/0.45)] ring-1 ring-line md:p-6">
      <p className="font-display text-[24px]">Apply in a minute</p>
      <p className="mt-1 text-[13.5px] text-muted">No CV needed to start. We call you on WhatsApp.</p>
      <div className="mt-4 grid gap-3">
        <label>
          <span className={label}>Role</span>
          <select className={field} value={f.role} onChange={(e) => set("role", e.target.value)}>
            <option value="">Pick a role</option>
            {roles.map((r) => (
              <option key={r.slug} value={r.slug}>{r.title}</option>
            ))}
          </select>
          {err("role")}
        </label>
        <label>
          <span className={label}>Area you cover</span>
          <select className={field} value={f.hub} onChange={(e) => set("hub", e.target.value)}>
            <option value="">Anywhere in the UAE</option>
            {hubs.map((h) => (
              <option key={h.slug} value={h.slug}>{h.name}</option>
            ))}
          </select>
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label>
            <span className={label}>Your name</span>
            <input className={field} value={f.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" />
            {err("name")}
          </label>
          <label>
            <span className={label}>WhatsApp</span>
            <input className={field} value={f.phone} onChange={(e) => set("phone", e.target.value)} inputMode="tel" placeholder="05x xxx xxxx" autoComplete="tel" />
            {err("phone")}
          </label>
        </div>
        <label>
          <span className={label}>Years of experience</span>
          <input className={field} value={f.experience} onChange={(e) => set("experience", e.target.value)} inputMode="numeric" placeholder="e.g. 3" />
        </label>
        <label>
          <span className={label}>Portfolio, Instagram or LinkedIn (optional)</span>
          <input className={field} value={f.portfolio} onChange={(e) => set("portfolio", e.target.value)} placeholder="Link" />
        </label>
        <label>
          <span className={label}>Anything else (optional)</span>
          <textarea className={`${field} h-20 py-2.5`} value={f.note} onChange={(e) => set("note", e.target.value)} placeholder="Landlords / units you can lease, certifications, languages…" />
        </label>
        <input type="text" tabIndex={-1} autoComplete="off" className="hidden" value={f.website} onChange={(e) => set("website", e.target.value)} aria-hidden />
        {state.error && <p className="text-[13px] text-red-600">{state.error}</p>}
        <button disabled={state.busy} className="h-12 rounded-full bg-brand text-[15px] font-bold text-white disabled:opacity-60">{state.busy ? "Sending…" : "Apply now"}</button>
        <a href={stayshayWhatsapp(waText, { line })} target="_blank" rel="noopener noreferrer" onClick={() => pingWa("careers", f.role || "careers")} className="text-center text-[13.5px] font-semibold text-brand underline underline-offset-4">
          Or apply on WhatsApp
        </a>
      </div>
    </form>
  );
}
