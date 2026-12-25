"use client";

import { trackLead } from "@/components/analytics";
import Link from "next/link";
import { useState } from "react";
import { track } from "./analytics";
import { Icon } from "./ui";
import { FormSuccess, WaInstead } from "./form-success";
import { useMe } from "./quick-signin";
import { PhoneField } from "./phone-field";

type Est = { low: number; mid: number; high: number; perSqft: number; basis: "area" | "area-beds" | "dubai"; count: number; comparables: { id: string; title: string; price: number; sqft: number; beds: number | null; area: string | null }[] };
const fmt = (n: number) => `AED ${n.toLocaleString("en-US")}`;
const TYPES = ["Apartment", "Villa", "Townhouse"] as const;

/** Sell / rent out / value your home: details → instant estimate → free valuation from the team. */
export function SellFlow({ areas }: { areas: string[] }) {
  const { me } = useMe();
  const [type, setType] = useState<(typeof TYPES)[number]>("Apartment");
  const [area, setArea] = useState("");
  const [beds, setBeds] = useState(1);
  const [sqft, setSqft] = useState("");
  const [est, setEst] = useState<Est | null | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [goal, setGoal] = useState<"sell" | "rent" | "value">("sell");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState("");

  const details = { type, area: area.trim(), beds, sqft: Number(sqft) };
  const ready = details.area.length > 1 && details.sqft >= 150;

  const getEstimate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ready) return;
    setBusy(true);
    setErr("");
    const r = await fetch("/api/sell", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(details) }).catch(() => null);
    const j = r ? await r.json().catch(() => ({})) : {};
    setEst(j.estimate ?? null);
    setBusy(false);
    track("sell_estimate", { type, area: details.area, beds, found: !!j.estimate });
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr("");
    const r = await fetch("/api/sell", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...details, goal, name: name || me?.name || "", phone: phone || me?.phone || "" }) }).catch(() => null);
    setBusy(false);
    if (r?.ok) {
      setSent(true);
      trackLead("sell", { goal });
    } else setErr("Please check your name and WhatsApp number (with country code).");
  };

  const input = "h-12 w-full rounded-[14px] border border-line bg-white px-3.5 text-[15px] text-ink outline-none focus:border-brand";

  return (
    <div className="grid gap-5 md:grid-cols-[1fr_1fr]">
      <form onSubmit={getEstimate} className="grid content-start gap-4 rounded-[24px] border border-line bg-white p-5 md:p-6" data-lead>
        <p className="text-[18px] font-bold text-ink">Your home</p>
        <div className="flex rounded-full bg-surface p-1 ring-1 ring-line">
          {TYPES.map((t) => (
            <button key={t} type="button" onClick={() => setType(t)} className={`h-10 flex-1 rounded-full text-[14px] font-semibold ${t === type ? "bg-white text-ink shadow ring-1 ring-line" : "text-muted"}`}>
              {t}
            </button>
          ))}
        </div>
        <label className="block">
          <span className="text-[12.5px] font-semibold text-ink-2">Area or community</span>
          <input list="sell-areas" value={area} onChange={(e) => setArea(e.target.value)} placeholder="e.g. Business Bay, JVC, Dubai Hills" className={`mt-1 ${input}`} />
          <datalist id="sell-areas">
            {areas.map((a) => (
              <option key={a} value={a} />
            ))}
          </datalist>
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="text-[12.5px] font-semibold text-ink-2">Bedrooms</span>
            <select value={beds} onChange={(e) => setBeds(Number(e.target.value))} className={`mt-1 ${input}`}>
              {[0, 1, 2, 3, 4, 5, 6].map((b) => (
                <option key={b} value={b}>
                  {b === 0 ? "Studio" : b === 6 ? "6+" : b}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-[12.5px] font-semibold text-ink-2">Size (sqft)</span>
            <input inputMode="numeric" value={sqft} onChange={(e) => setSqft(e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="e.g. 850" className={`mt-1 ${input}`} />
          </label>
        </div>
        <button disabled={!ready || busy} className="h-12 rounded-full bg-brand text-[15.5px] font-bold text-white disabled:opacity-40">
          {busy && est === undefined ? "Working it out…" : "See my estimate"}
        </button>
        <p className="text-[12px] text-muted">Free. No sign-up needed for the estimate.</p>
      </form>

      <div className="rounded-[24px] bg-[#f2faf5] p-5 ring-1 ring-[#d7eee0] md:p-6">
        {est === undefined ? (
          <div className="grid h-full place-content-center gap-3 text-center">
            <span className="mx-auto grid size-14 place-items-center rounded-full bg-white text-brand ring-1 ring-line">
              <Icon name="home" size={24} />
            </span>
            <p className="text-[16px] font-bold text-ink">Your estimate appears here</p>
            <p className="mx-auto max-w-[300px] text-[13.5px] text-ink-2">From the asking prices of similar homes for sale in Dubai right now, then a free valuation from our team.</p>
          </div>
        ) : (
          <>
            {est ? (
              <>
                <p className="text-[13px] font-semibold text-ink-2">Estimated value</p>
                <p className="font-display text-[34px] leading-tight text-brand">
                  {fmt(est.low)} – {fmt(est.high)}
                </p>
                <p className="mt-1 text-[13px] text-ink-2">
                  About AED {est.perSqft.toLocaleString("en-US")} per sqft, from {est.count} similar home{est.count === 1 ? "" : "s"} for sale {est.basis === "dubai" ? "across Dubai" : `in ${area}`}. Asking prices, not sold prices.
                </p>
                {est.comparables.length > 0 && (
                  <ul className="mt-3 grid gap-1.5">
                    {est.comparables.map((c) => (
                      <li key={c.id}>
                        <Link href={`/buy/${c.id.toLowerCase()}`} className="flex items-center justify-between gap-3 rounded-[12px] bg-white px-3 py-2 text-[13px] ring-1 ring-line hover:ring-brand">
                          <span className="min-w-0 truncate text-ink">{c.title}</span>
                          <span className="shrink-0 font-semibold text-ink">
                            {fmt(c.price)} · {c.sqft.toLocaleString("en-US")} sqft
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            ) : (
              <>
                <p className="text-[18px] font-bold text-ink">We need a closer look for this one</p>
                <p className="mt-1 text-[13.5px] text-ink-2">Not enough similar homes are for sale right now for a fair number. Our team will value it for free.</p>
              </>
            )}

            {sent ? (
              <FormSuccess className="mt-5 rounded-[16px] bg-white p-5 ring-1 ring-line" title="Request received" wa={`Hi Stayshay, I just asked for a free valuation: ${beds ? `${beds} bed` : "studio"} ${type.toLowerCase()} in ${details.area}, ${details.sqft} sq ft.`} kind="sell" label={`${type} ${details.area}`}>
                An advisor will WhatsApp you today with the value, checked against recent Dubai Land Department sales. Free, no obligation.
              </FormSuccess>
            ) : (
              <form onSubmit={submit} className="mt-5 grid gap-3 rounded-[16px] bg-white p-4 ring-1 ring-line" data-lead>
                <p className="text-[15px] font-bold text-ink">Get a free valuation from our team</p>
                <div className="flex rounded-full bg-surface p-1 ring-1 ring-line">
                  {(
                    [
                      ["sell", "Sell it"],
                      ["rent", "Rent it out"],
                      ["value", "Just curious"],
                    ] as const
                  ).map(([g, l]) => (
                    <button key={g} type="button" onClick={() => setGoal(g)} className={`h-9 flex-1 rounded-full text-[13px] font-semibold ${g === goal ? "bg-white text-ink shadow ring-1 ring-line" : "text-muted"}`}>
                      {l}
                    </button>
                  ))}
                </div>
                {!me?.name && <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className={input} required autoComplete="name" />}
                {!me?.phone && <PhoneField value={phone} onChange={setPhone} required />}
                {err && <p className="text-[13px] text-[#b42318]">{err}</p>}
                <button disabled={busy} className="h-12 rounded-full bg-brand text-[15px] font-bold text-white disabled:opacity-50">
                  {busy ? "Sending…" : "Send to the team"}
                </button>
                <WaInstead text={`Hi Stayshay, I'd like a free valuation: ${beds ? `${beds} bed` : "studio"} ${type.toLowerCase()} in ${details.area}, ${details.sqft} sq ft.`} kind="sell" label={`form: ${type} ${details.area}`} />
                <p className="text-[11.5px] text-muted">We only use your number for this valuation.</p>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}
