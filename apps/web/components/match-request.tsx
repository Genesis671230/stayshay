"use client";

import { useState } from "react";
import { TYPE_LABEL, type ListingType } from "@stayshay/core/src/client.ts";
import { stayshayWhatsapp } from "@/lib/contact";
import { HELPER } from "./team-help";
import { pingWa } from "./wa-button";
import { trackLead } from "./analytics";
import { Icon } from "./ui";

/**
 * The 24h matching request: the primary action on pages with little or no supply. Four fields, then a
 * WhatsApp hand-off with the request pre-typed. Lands in the admin inbox as a "Room request" lead.
 */

const field = "h-12 w-full rounded-[14px] border border-line bg-white px-3.5 text-[15px] outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10";
const inWeek = () => new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 10);
const BUDGET: Record<string, number> = { studio: 2500, room: 1800, partition: 1100, bed_space: 650 };

export function MatchRequest({ type, area, areaName, compact = false }: { type?: ListingType; area?: string; areaName?: string; compact?: boolean }) {
  const noun = type ? TYPE_LABEL[type].toLowerCase() : "place";
  const [f, setF] = useState({ type: type ?? "studio", budget: String(BUDGET[type ?? "studio"] ?? 1500), moveIn: inWeek(), household: "any", name: "", phone: "" });
  const [state, setState] = useState<{ busy?: boolean; done?: boolean; errors?: Record<string, string> }>({});
  const set = (k: keyof typeof f, v: string) => setF((x) => ({ ...x, [k]: v }));
  const where = areaName ? ` in ${areaName}` : "";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState({ busy: true });
    const body = { kind: "tenant", types: [f.type], areaSlugs: area ? [area] : [], budget: Number(f.budget), moveIn: f.moveIn, household: f.household, name: f.name, phone: f.phone, page: location.pathname };
    const r = await fetch("/api/lead", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
    const j = (await r?.json().catch(() => null)) as { ok?: boolean; errors?: Record<string, string> } | null;
    if (j?.ok) {
      trackLead("match_24h", { place_type: f.type, area: area ?? "" });
      setState({ done: true });
    } else setState({ errors: j?.errors ?? { form: "Couldn’t send. WhatsApp us instead." } });
  };

  if (state.done) {
    const msg = `Hi ${HELPER.name}, I just asked for a ${TYPE_LABEL[f.type as ListingType].toLowerCase()}${where}. Budget AED ${f.budget}, move-in ${f.moveIn}. Name: ${f.name}.`;
    return (
      <div id="match" className="ride-pop rounded-[24px] bg-[linear-gradient(160deg,#0f3426,#1f7a57)] p-6 text-white">
        <p className="font-display text-[26px] leading-tight">Got it. {HELPER.name} is on it.</p>
        <p className="mt-2 text-[14.5px] text-white/85">You’ll get verified options on WhatsApp within 24 hours, usually much sooner. Say hi now and you jump the queue.</p>
        <a href={stayshayWhatsapp(msg, area)} target="_blank" rel="noopener noreferrer" onClick={() => pingWa("match_24h", `${f.type} ${area ?? ""}`)} className="mt-5 flex h-12 items-center justify-center gap-2 rounded-full bg-[#25D366] text-[15px] font-bold text-white">
          <Icon name="whatsapp" size={18} /> Say hi to {HELPER.name}
        </a>
      </div>
    );
  }

  const err = state.errors ?? {};
  return (
    <form id="match" onSubmit={submit} className={`scroll-mt-28 rounded-[24px] bg-white ring-1 ring-line ${compact ? "p-5" : "p-5 shadow-[0_24px_60px_-34px_rgb(18_61_46/0.5)] md:p-7"}`}>
      <div className="flex items-start gap-3">
        <span className="relative size-12 shrink-0 overflow-hidden rounded-full ring-2 ring-[#25D366]/60">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={HELPER.photo} alt="" className="size-full object-cover" />
        </span>
        <div>
          <p className="inline-flex items-center gap-1.5 rounded-full bg-[#ff5a36] px-2.5 py-0.5 text-[10.5px] font-extrabold uppercase tracking-wide text-white">Matched in 24h · free</p>
          <p className="font-display mt-1.5 text-[22px] leading-tight md:text-[26px]">
            Get a {noun}
            {where} sent to your WhatsApp
          </p>
          <p className="mt-1 text-[13.5px] text-ink-2">Most good places go before they’re listed. Tell us once, we send verified options. No commission.</p>
        </div>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        {!type && (
          <label className="col-span-2 md:col-span-1">
            <span className="mb-1.5 block text-[12.5px] font-semibold text-ink-2">Looking for</span>
            <select className={field} value={f.type} onChange={(e) => set("type", e.target.value)}>
              {(["studio", "room", "partition", "bed_space"] as ListingType[]).map((t) => (
                <option key={t} value={t}>{TYPE_LABEL[t]}</option>
              ))}
            </select>
          </label>
        )}
        <label>
          <span className="mb-1.5 block text-[12.5px] font-semibold text-ink-2">Budget AED/month</span>
          <input className={field} inputMode="numeric" value={f.budget} onChange={(e) => set("budget", e.target.value.replace(/\D/g, ""))} />
          {err.budget && <span className="mt-1 block text-[12px] text-[#c2410c]">{err.budget}</span>}
        </label>
        <label>
          <span className="mb-1.5 block text-[12.5px] font-semibold text-ink-2">Move-in</span>
          <input type="date" className={field} value={f.moveIn} onChange={(e) => set("moveIn", e.target.value)} />
        </label>
        <label>
          <span className="mb-1.5 block text-[12.5px] font-semibold text-ink-2">Your name</span>
          <input className={field} value={f.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" required />
          {err.name && <span className="mt-1 block text-[12px] text-[#c2410c]">{err.name}</span>}
        </label>
        <label className={type ? "" : "col-span-2 md:col-span-1"}>
          <span className="mb-1.5 block text-[12.5px] font-semibold text-ink-2">WhatsApp</span>
          <input className={field} value={f.phone} onChange={(e) => set("phone", e.target.value)} inputMode="tel" autoComplete="tel" placeholder="05x xxx xxxx" required />
          {err.phone && <span className="mt-1 block text-[12px] text-[#c2410c]">{err.phone}</span>}
        </label>
      </div>
      {err.form && <p className="mt-3 text-[13px] text-[#c2410c]">{err.form}</p>}
      <button disabled={state.busy} className="mt-5 flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-brand text-[16px] font-bold text-white transition hover:bg-brand-deep active:scale-[.98] disabled:opacity-60">
        {state.busy ? "Sending…" : <>Send me options in 24h <Icon name="arrow-right" size={17} /></>}
      </button>
    </form>
  );
}
