"use client";
/* eslint-disable @next/next/no-img-element -- partner photos are hot-linked from their CDN as supplied */

import { PhoneField } from "@/components/phone-field";
import { trackLead } from "@/components/analytics";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Bath, BedDouble, CalendarClock, Camera, Flame, Info, Mail, MapPin, Phone, Ruler, ShieldCheck, Sparkles, Timer, X, Zap } from "lucide-react";
import type { PublicSale } from "@/lib/sales";
import { aed, aedShort, bedLabel, handoverLabel, place, saleAreas, saleYears } from "@/lib/sales-format";
export { place };
import { Icon } from "./ui";
import { FormSuccess } from "./form-success";

export const SALES_EMAIL = "hello@stayshay.com";

export function track(id: string, k: "views" | "whatsapp" | "call" | "email" | "costs") {
  try {
    const body = JSON.stringify({ id, k });
    if (!navigator.sendBeacon?.("/api/sales/event", new Blob([body], { type: "application/json" }))) void fetch("/api/sales/event", { method: "POST", body, keepalive: true });
  } catch {}
}

function beds(x: PublicSale) {
  if (x.kind === "unit") return bedLabel(x.beds);
  const o = x.bedOptions;
  if (!o.length) return null;
  const lo = bedLabel(o[0]);
  const hi = o.at(-1)!;
  return o[0] === hi ? lo : `${lo} – ${hi} Beds`;
}

/** Live countdown text; null once it has passed. */
export function useCountdown(endsAt: string | null) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!endsAt) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [endsAt]);
  if (!endsAt) return null;
  const ms = Date.parse(endsAt) - now;
  if (ms <= 0) return null;
  const d = Math.floor(ms / 864e5);
  const h = Math.floor((ms % 864e5) / 36e5);
  const m = Math.floor((ms % 36e5) / 6e4);
  const s = Math.floor((ms % 6e4) / 1e3);
  return d > 0 ? `${d}d ${h}h ${m}m` : `${h}h ${String(m).padStart(2, "0")}m ${String(s).padStart(2, "0")}s`;
}

export function HotStrip({ x, compact = false }: { x: PublicSale; compact?: boolean }) {
  const left = useCountdown(x.endsAt);
  if (!x.hot) return null;
  return (
    <div className={`flex flex-wrap items-center gap-1.5 ${compact ? "" : "mt-1"}`}>
      <span className="inline-flex items-center gap-1 rounded-full bg-[linear-gradient(90deg,#ff6a3d,#ff2e63)] px-2.5 py-1 text-[11.5px] font-extrabold uppercase tracking-[0.06em] text-white shadow-[0_6px_18px_-6px_rgb(255_46_99/0.8)]">
        <Flame size={12} strokeWidth={2.6} /> {x.hotLabel || "Hot launch"}
      </span>
      {typeof x.spotsLeft === "number" && (
        <span className="inline-flex items-center gap-1 rounded-full bg-[#fff1e6] px-2.5 py-1 text-[11.5px] font-bold text-[#b4400b] ring-1 ring-[#ffd2b3]">
          <Zap size={12} /> {x.spotsLeft === 1 ? "Last unit at this price" : `Only ${x.spotsLeft} left`}
        </span>
      )}
      {left && (
        <span suppressHydrationWarning className="inline-flex items-center gap-1 rounded-full bg-ink px-2.5 py-1 font-figure text-[11.5px] font-bold text-white">
          <Timer size={12} /> Ends in {left}
        </span>
      )}
    </div>
  );
}

export function SaleCard({ x }: { x: PublicSale }) {
  const b = beds(x);
  return (
    <Link href={`/buy/${x.id}`} className="group block overflow-hidden rounded-[22px] border border-line bg-white shadow-[0_10px_30px_-18px_rgb(9_44_34/0.35)] transition hover:-translate-y-0.5 hover:shadow-[0_24px_50px_-22px_rgb(9_44_34/0.45)]">
      <div className="relative aspect-[4/3] overflow-hidden bg-surface">
        <img src={x.photos[0]} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]" />
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11.5px] font-bold text-brand-deep shadow">
          {x.status === "ready" ? "Ready to move" : x.kind === "project" ? "Off-plan project" : "Off-plan"}
        </span>
        {!x.isPublic && <span className="absolute right-3 top-3 rounded-full bg-ink/85 px-2.5 py-1 text-[11px] font-bold text-white">Hidden</span>}
        <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 text-[11.5px] text-white backdrop-blur">
          <Camera size={12} /> {x.photos.length}
        </span>
      </div>
      <div className="p-4">
        {x.hot && (
          <div className="mb-2">
            <HotStrip x={x} compact />
          </div>
        )}
        <p className="font-figure text-[21px] font-extrabold tracking-tight text-ink">
          {x.kind === "project" && x.price ? <span className="mr-1 text-[12px] font-semibold text-muted">from</span> : null}
          {x.price ? aed(x.price) : "Price on request"}
        </p>
        <p className="mt-0.5 line-clamp-1 text-[14.5px] font-bold text-ink-2">{x.kind === "project" ? x.title : x.community || x.title}</p>
        <p className="line-clamp-1 text-[12.5px] text-muted">
          {x.kind === "project" && x.developer ? `by ${x.developer} · ` : ""}
          {x.area}
        </p>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[12.5px] text-ink-2">
          {b && (
            <span className="inline-flex items-center gap-1">
              <BedDouble size={14} /> {b}
            </span>
          )}
          {x.baths ? (
            <span className="inline-flex items-center gap-1">
              <Bath size={14} /> {x.baths}
            </span>
          ) : null}
          {x.sqft ? (
            <span className="inline-flex items-center gap-1">
              <Ruler size={14} /> {x.sqft.toLocaleString()} sqft
            </span>
          ) : null}
          {x.handover && (
            <span className="inline-flex items-center gap-1">
              <CalendarClock size={14} /> {handoverLabel(x.handover)}
            </span>
          )}
        </div>
        {x.paymentPlan && (
          <p className="mt-2 text-[12px] font-semibold text-brand">
            {x.paymentPlan.down + x.paymentPlan.during}/{x.paymentPlan.handover + x.paymentPlan.post} payment plan
          </p>
        )}
      </div>
    </Link>
  );
}

type Tab = "all" | "offplan" | "projects" | "ready";
export function BuyBrowser({ items, initial = {} }: { items: PublicSale[]; initial?: { tab?: string; bed?: number | null; max?: number | null; area?: string; handover?: string } }) {
  const [tab, setTab] = useState<Tab>((["all", "offplan", "projects", "ready"] as Tab[]).includes(initial.tab as Tab) ? (initial.tab as Tab) : "all");
  const [bed, setBed] = useState<number | null>(initial.bed ?? null);
  const [max, setMax] = useState<number | null>(initial.max ?? null);
  const [n, setN] = useState(18);
  // From the homepage form: an area, and "ready" or the last acceptable handover year.
  const [area, setArea] = useState(initial.area ?? "");
  const [by, setBy] = useState(initial.handover ?? "");
  const areas = useMemo(() => saleAreas(items), [items]);
  const years = useMemo(() => saleYears(items), [items]);
  const shown = useMemo(
    () =>
      items.filter((x) => {
        if (tab === "projects" && x.kind !== "project") return false;
        if (tab === "offplan" && x.status !== "offplan") return false;
        if (tab === "ready" && x.status !== "ready") return false;
        if (bed !== null && !(x.kind === "unit" ? (bed === 4 ? (x.beds ?? 0) >= 4 : x.beds === bed) : x.bedOptions.includes(bed))) return false;
        if (max && x.price && x.price > max) return false;
        if (area && x.area !== area) return false;
        if (by === "ready" ? x.status !== "ready" : by && x.status !== "ready" && !(x.handover && x.handover.slice(0, 4) <= by)) return false;
        return true;
      }),
    [items, tab, bed, max, area, by],
  );
  const chip = (on: boolean) => `h-9 rounded-full px-4 text-[13.5px] font-semibold transition ${on ? "bg-brand-deep text-white" : "bg-white text-ink-2 ring-1 ring-line hover:ring-brand-deep"}`;
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            ["all", "All"],
            ["projects", "New projects"],
            ["offplan", "Off-plan"],
            ["ready", "Ready to move"],
          ] as [Tab, string][]
        ).map(([k, l]) => (
          <button key={k} className={chip(tab === k)} onClick={() => setTab(k)}>
            {l}
          </button>
        ))}
        <span className="mx-1 hidden h-6 w-px bg-line sm:block" />
        {[
          [null, "Any beds"],
          [0, "Studio"],
          [1, "1 Bed"],
          [2, "2 Beds"],
          [3, "3 Beds"],
          [4, "4+"],
        ].map(([v, l]) => (
          <button key={String(l)} className={chip(bed === v)} onClick={() => setBed(v as number | null)}>
            {l}
          </button>
        ))}
        <select aria-label="Max price" className="h-9 rounded-full bg-white px-3 text-[13.5px] font-semibold text-ink-2 ring-1 ring-line" value={max ?? ""} onChange={(e) => setMax(e.target.value ? Number(e.target.value) : null)}>
          <option value="">Any price</option>
          {[...new Set([500_000, 750_000, 1_000_000, 1_500_000, 2_000_000, 3_000_000, 5_000_000, 10_000_000, ...(max ? [max] : [])])].sort((a, b) => a - b).map((n) => (
            <option key={n} value={n}>
              Up to {aedShort(n)}
            </option>
          ))}
        </select>
        <select aria-label="Area" className="h-9 max-w-[190px] rounded-full bg-white px-3 text-[13.5px] font-semibold text-ink-2 ring-1 ring-line" value={area} onChange={(e) => setArea(e.target.value)}>
          <option value="">Any area</option>
          {[...new Set([...areas, ...(area ? [area] : [])])].map((a) => <option key={a}>{a}</option>)}
        </select>
        <select aria-label="Handover" className="h-9 rounded-full bg-white px-3 text-[13.5px] font-semibold text-ink-2 ring-1 ring-line" value={by} onChange={(e) => setBy(e.target.value)}>
          <option value="">Any handover</option>
          <option value="ready">Ready now</option>
          {[...new Set([...years, ...(/^\d{4}$/.test(by) ? [by] : [])])].map((y) => <option key={y} value={y}>By end of {y}</option>)}
        </select>
      </div>
      <p className="mt-4 text-[14px] text-ink-2" role="status">{shown.length ? `${shown.length} homes` : "Nothing matches all of that. Try a higher price or any area."}</p>
      <div className="mt-3 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((x, i) => (
          <div key={x.id} className={i < n ? "contents" : "hidden"}>
            <SaleCard x={x} />
          </div>
        ))}
      </div>
      {shown.length > n && (
        <button type="button" onClick={() => setN(n + 18)} className="mt-8 flex h-12 w-full items-center justify-center rounded-full border border-line-strong bg-white text-[15px] font-bold text-ink hover:border-ink md:mx-auto md:w-auto md:px-8">
          Show more homes ({shown.length - n} left)
        </button>
      )}
      {!shown.length && <p className="mt-10 rounded-[18px] bg-surface p-8 text-center text-muted">Nothing matches. Try fewer filters, or ask us on WhatsApp: we see more than what’s listed here.</p>}
    </div>
  );
}

/** Bayut-style hero: one big photo, two stacked, photo count; opens a full-screen viewer. */
export function SaleGallery({ x }: { x: PublicSale }) {
  const [open, setOpen] = useState<number | null>(null);
  const p = x.photos;
  useEffect(() => {
    if (open === null) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((i) => ((i ?? 0) + 1) % p.length);
      if (e.key === "ArrowLeft") setOpen((i) => ((i ?? 0) - 1 + p.length) % p.length);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, p.length]);
  return (
    <>
      <div className="grid h-[300px] gap-2 overflow-hidden rounded-[22px] sm:h-[420px] sm:grid-cols-[2.4fr_1fr]">
        <button className="relative h-full overflow-hidden bg-surface" onClick={() => setOpen(0)} aria-label="Open photos">
          <img src={p[0]} alt={x.title} className="h-full w-full object-cover transition duration-700 hover:scale-[1.02]" />
          {x.geo && (
            <a
              href={`https://www.google.com/maps?q=${x.geo.lat},${x.geo.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-ink/85 px-4 py-2 text-[14px] font-semibold text-white backdrop-blur"
            >
              <MapPin size={16} /> Map
            </a>
          )}
        </button>
        <div className="hidden grid-rows-2 gap-2 sm:grid">
          {[1, 2].map((i) => (
            <button key={i} className="relative overflow-hidden bg-surface" onClick={() => setOpen(Math.min(i, p.length - 1))}>
              {p[i] && <img src={p[i]} alt="" className="h-full w-full object-cover transition duration-700 hover:scale-[1.03]" />}
              {i === 2 && (
                <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-ink/80 px-3 py-1.5 text-[13px] font-semibold text-white">
                  <Camera size={14} /> {p.length}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
      {open !== null &&
        createPortal(
          <div className="fixed inset-0 z-[90] flex flex-col bg-black/95" onClick={() => setOpen(null)}>
            <div className="flex items-center justify-between p-4 text-white">
              <span className="text-[14px]">
                {open + 1} / {p.length}
              </span>
              <button aria-label="Close" className="rounded-full p-2 hover:bg-white/10">
                <X />
              </button>
            </div>
            <div className="flex flex-1 items-center justify-center px-4" onClick={(e) => e.stopPropagation()}>
              <button className="mr-3 hidden rounded-full bg-white/10 px-4 py-3 text-white sm:block" onClick={() => setOpen((open - 1 + p.length) % p.length)} aria-label="Previous">
                ‹
              </button>
              <img src={p[open].replace("800x600", "1200x900")} onError={(e) => ((e.target as HTMLImageElement).src = p[open])} alt="" className="max-h-[80vh] max-w-full rounded-[12px] object-contain" />
              <button className="ml-3 hidden rounded-full bg-white/10 px-4 py-3 text-white sm:block" onClick={() => setOpen((open + 1) % p.length)} aria-label="Next">
                ›
              </button>
            </div>
            <div className="flex gap-2 overflow-x-auto p-4" onClick={(e) => e.stopPropagation()}>
              {p.map((src, i) => (
                <button key={src} onClick={() => setOpen(i)} className={`h-16 w-24 shrink-0 overflow-hidden rounded-[8px] ${i === open ? "ring-2 ring-lime" : "opacity-60"}`}>
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

/* ---------- Upfront costs (Dubai Land Department and typical fees; estimates) ---------- */
const VAT = 1.05;
function costs(price: number, offplanNew: boolean, mortgage: boolean) {
  const rows: [string, number, string][] = [];
  rows.push(["Dubai Land Department fee", Math.round(price * 0.04 + 580), "4% of the price plus AED 580 admin and title deed fees, paid to DLD."]);
  if (!offplanNew) {
    rows.push(["Real estate agency fee", Math.round(price * 0.02 * VAT), "2% of the price plus 5% VAT, the usual Dubai broker fee on a resale."]);
    rows.push(["Registration trustee fee", price >= 500_000 ? 4200 : 2100, "AED 4,000 (AED 2,000 under AED 500K) plus VAT, for registering the transfer."]);
    rows.push(["Conveyancer fee", 8400, "Optional; typical fee for a conveyancer to handle the transfer."]);
  } else {
    rows.push(["Oqood registration (est.)", 1150, "Off-plan sales from the developer are registered with DLD (Oqood). Developer admin fees vary."]);
  }
  let down = 0;
  if (mortgage) {
    const ltv = price > 5_000_000 ? 0.7 : 0.8;
    const loan = Math.round(price * ltv);
    down = price - loan;
    rows.push(["Mortgage registration", Math.round(loan * 0.0025 + 290), "0.25% of the loan plus AED 290, paid to DLD."]);
    rows.push(["Bank arrangement fee (est.)", Math.round(loan * 0.01 * VAT), "Up to 1% of the loan plus VAT; many banks discount it."]);
    rows.push(["Valuation fee (est.)", 3150, "Bank valuation, usually AED 2,500–3,500 plus VAT."]);
    const r = 0.045 / 12;
    const n = 25 * 12;
    return { rows, base: down, baseLabel: `Down payment (${Math.round((1 - ltv) * 100)}%)`, monthly: Math.round((loan * r) / (1 - (1 + r) ** -n)), loan };
  }
  return { rows, base: price, baseLabel: "Property value", monthly: 0, loan: 0 };
}

export function UpfrontCosts({ x }: { x: PublicSale }) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"cash" | "mortgage">("cash");
  if (!x.price) return null;
  const offplanNew = x.status === "offplan" && x.saleType === "new";
  const c = costs(x.price, offplanNew, mode === "mortgage");
  const fees = c.rows.reduce((s, r) => s + r[1], 0);
  const total = c.base + fees;
  const pct = Math.max(4, Math.round((fees / total) * 100));
  return (
    <>
      <button
        onClick={() => {
          setOpen(true);
          track(x.id, "costs");
        }}
        className="inline-flex items-center gap-2 rounded-full bg-[#ecf8ee] px-4 py-2 text-[13.5px] font-bold text-brand-deep ring-1 ring-[#cfead6] transition hover:bg-[#dff3e4]"
      >
        <Sparkles size={15} /> Upfront costs: {aedShort(x.price + Math.round(x.price * 0.04))}+
      </button>
      {open &&
        createPortal(
          <div className="fixed inset-0 z-[90] flex items-end justify-center bg-black/50 p-0 backdrop-blur-sm sm:items-center sm:p-6" onClick={() => setOpen(false)}>
            <div className="max-h-[92vh] w-full max-w-[860px] overflow-y-auto rounded-t-[26px] bg-white p-6 shadow-2xl sm:rounded-[26px] sm:p-8" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-start justify-between">
                <h2 className="text-[26px] font-extrabold tracking-tight text-ink">Upfront costs</h2>
                <button aria-label="Close" onClick={() => setOpen(false)} className="rounded-full p-1.5 hover:bg-surface">
                  <X size={24} />
                </button>
              </div>
              <div className="mt-5 grid gap-6 sm:grid-cols-[180px_1fr]">
                <div className="flex gap-2 sm:flex-col">
                  {(["cash", "mortgage"] as const).map((m) => (
                    <button key={m} onClick={() => setMode(m)} className={`rounded-[12px] px-4 py-3 text-left text-[15px] font-semibold capitalize ${mode === m ? "bg-[#ecf8ee] text-brand-deep" : "text-ink-2 hover:bg-surface"}`}>
                      {m}
                    </button>
                  ))}
                </div>
                <div>
                  <div className="flex items-center justify-between gap-4 rounded-[20px] bg-[linear-gradient(135deg,#f3faf6,#e6f3ee)] p-6 ring-1 ring-[#d9ece3]">
                    <div>
                      <p className="text-[15px] font-semibold text-ink-2">Estimated upfront cost</p>
                      <p className="mt-1 font-figure text-[38px] font-extrabold tracking-tight text-brand-deep">
                        <span className="text-[24px]">AED</span> {total.toLocaleString("en-US")}
                      </p>
                      <p className="mt-2 inline-flex items-center gap-1.5 text-[13px] text-muted">
                        <Info size={14} /> {mode === "cash" ? "Includes property value and fees" : "Down payment plus fees"}
                      </p>
                    </div>
                    <svg viewBox="0 0 42 42" className="h-24 w-24 shrink-0 -rotate-90">
                      <circle cx="21" cy="21" r="15.9" fill="none" stroke="#1f5f57" strokeWidth="5" />
                      <circle cx="21" cy="21" r="15.9" fill="none" stroke="#6cc58c" strokeWidth="5" strokeDasharray={`${pct} ${100 - pct}`} />
                    </svg>
                  </div>
                  <dl className="mt-5 space-y-3 text-[15px]">
                    <div className="flex justify-between font-bold text-ink">
                      <dt className="flex items-center gap-2">
                        <span className="size-2.5 rounded-full bg-[#1f5f57]" /> {c.baseLabel}
                      </dt>
                      <dd>AED {c.base.toLocaleString("en-US")}</dd>
                    </div>
                    <div className="flex justify-between font-bold text-ink">
                      <dt className="flex items-center gap-2">
                        <span className="size-2.5 rounded-full bg-[#6cc58c]" /> Total fees
                      </dt>
                      <dd>AED {fees.toLocaleString("en-US")}</dd>
                    </div>
                    <div className="ml-1 space-y-2.5 border-l border-line pl-4">
                      {c.rows.map(([l, v, why]) => (
                        <div key={l} className="flex justify-between text-ink-2">
                          <dt className="flex items-center gap-1.5">
                            {l}
                            <span title={why} className="cursor-help text-muted">
                              <Info size={14} />
                            </span>
                          </dt>
                          <dd>AED {v.toLocaleString("en-US")}</dd>
                        </div>
                      ))}
                    </div>
                  </dl>
                  {mode === "mortgage" && (
                    <p className="mt-4 rounded-[14px] bg-surface p-3 text-[13.5px] text-ink-2">
                      Loan AED {c.loan.toLocaleString("en-US")} over 25 years at about 4.5%: roughly <b>AED {c.monthly.toLocaleString("en-US")} a month</b>. Banks lend expats up to 80% on a first home under AED 5M.
                    </p>
                  )}
                  <p className="mt-5 rounded-[14px] bg-surface p-4 text-[12.5px] leading-relaxed text-muted">
                    Estimates for general information. Actual fees depend on the developer, the bank and the transaction. We confirm every figure in writing before you commit.
                  </p>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

/** The contact card: every channel reaches Stayshay, never the listing agent. */
export function SaleContact({ x, wa, waDisplay }: { x: PublicSale; wa: string; waDisplay: string }) {
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  useEffect(() => track(x.id, "views"), [x.id]);
  const ref = `#${x.id}`;
  const msg = `Hi Stayshay, I'm interested in ${x.title} (${x.price ? aed(x.price) : "price on request"}) ${ref}. Please share details.`;
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    const f = Object.fromEntries(new FormData(e.currentTarget));
    const r = await fetch("/api/sales/inquiry", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...f, id: x.id }) }).catch(() => null);
    const j = await r?.json().catch(() => null);
    setBusy(false);
    if (j?.ok) {
      setSent(true);
      trackLead("buyer", { listing_id: x.id });
    }
    else setErrors(j?.errors ?? { name: "Something went wrong. Try WhatsApp instead." });
  };
  const btn = "flex h-12 items-center justify-center gap-2 rounded-[14px] text-[14.5px] font-bold transition";
  const input = "w-full rounded-[12px] border border-line bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-fresh focus:ring-[3px] focus:ring-[#1f9e6c]/20";
  return (
    <>
    <div id="ask" className="scroll-mt-24 overflow-hidden rounded-[22px] border border-line bg-white shadow-[0_20px_50px_-30px_rgb(9_44_34/0.5)]">
      <div className="relative bg-[linear-gradient(120deg,#0b2a20,#123d2e_45%,#1f6b52)] px-5 pb-5 pt-5 text-white">
        <span className="absolute right-4 top-4 text-[12px] font-bold uppercase tracking-[0.14em] text-lime">Stayshay Property Desk</span>
        <div className="mt-6 flex items-center gap-3">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-[22px] font-extrabold text-brand-deep ring-4 ring-white/20">S</span>
          <div>
            <p className="text-[18px] font-extrabold">Talk to a Stayshay advisor</p>
            <p className="text-[12.5px] text-white/70">Free for buyers · we handle the agent and developer</p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[12px] font-semibold ring-1 ring-white/15">
            <ShieldCheck size={13} /> Checked listing
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[12px] font-semibold ring-1 ring-white/15">
            <Zap size={13} /> Replies in minutes
          </span>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2 p-4">
        <a href={`mailto:${SALES_EMAIL}?subject=${encodeURIComponent(`${x.title} ${ref}`)}&body=${encodeURIComponent(msg)}`} onClick={() => track(x.id, "email")} className={`${btn} bg-[#eef3f1] text-brand-deep hover:bg-[#e2ebe7]`}>
          <Mail size={17} /> Email
        </a>
        <a href={`tel:+${wa}`} onClick={() => track(x.id, "call")} className={`${btn} bg-[#eef3f1] text-brand-deep hover:bg-[#e2ebe7]`}>
          <Phone size={17} /> Call
        </a>
        <a href={`https://wa.me/${wa}?text=${encodeURIComponent(msg)}`} target="_blank" rel="noopener noreferrer" onClick={() => track(x.id, "whatsapp")} className={`${btn} bg-[#e3f7ea] text-[#128c4a] hover:bg-[#d3f2de]`} aria-label="WhatsApp">
          <Icon name="whatsapp" size={20} />
        </a>
      </div>
      <div className="border-t border-line p-4">
        {sent ? (
          <FormSuccess className="py-2" title="Request received" wa={msg} kind="buy" label={`${ref} ${x.title}`}>
            An advisor will WhatsApp you shortly with availability, the latest price and the payment plan for {x.title}.
          </FormSuccess>
        ) : (
          <form onSubmit={submit} className="space-y-2.5">
            <p className="text-[14px] font-bold text-ink">Get the price list, floor plans and payment plan</p>
            <input name="name" placeholder="Your name" className={input} autoComplete="name" />
            {errors.name && <p className="text-[12px] text-red-600">{errors.name}</p>}
            <PhoneField value={phone} onChange={setPhone} invalid={!!errors.phone} />
            <input type="hidden" name="phone" value={phone} />
            {errors.phone && <p className="text-[12px] text-red-600">{errors.phone}</p>}
            <div className="grid grid-cols-2 gap-2">
              <select name="intent" className={input} defaultValue="">
                <option value="">Buying with…</option>
                <option>Cash</option>
                <option>Mortgage</option>
                <option>Payment plan</option>
              </select>
              <select name="when" className={input} defaultValue="">
                <option value="">When?</option>
                <option>This month</option>
                <option>1–3 months</option>
                <option>Just exploring</option>
              </select>
            </div>
            <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
            <button disabled={busy} className="h-12 w-full rounded-[14px] bg-brand-deep text-[15px] font-bold text-white transition hover:brightness-110 disabled:opacity-60">
              {busy ? "Sending…" : "Request details"}
            </button>
            <p className="text-center text-[11.5px] text-muted">Or WhatsApp {waDisplay}. Quote {ref}.</p>
          </form>
        )}
      </div>
    </div>
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-white/95 px-3 pb-[max(10px,env(safe-area-inset-bottom))] pt-2.5 backdrop-blur-md lg:hidden">
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <p className="truncate font-figure text-[16px] font-extrabold text-ink">{x.price ? aed(x.price) : "Price on request"}</p>
          <p className="truncate text-[11.5px] text-muted">{x.hot ? `🔥 ${x.hotLabel || "Hot"}${typeof x.spotsLeft === "number" ? ` · ${x.spotsLeft} left` : ""}` : x.area}</p>
        </div>
        <a href={`tel:+${wa}`} onClick={() => track(x.id, "call")} aria-label="Call Stayshay" className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-[#eef3f1] text-brand-deep">
          <Phone size={18} />
        </a>
        <a href={`https://wa.me/${wa}?text=${encodeURIComponent(msg)}`} target="_blank" rel="noopener noreferrer" onClick={() => track(x.id, "whatsapp")} className="flex h-11 items-center gap-1.5 rounded-[14px] bg-[#1fa855] px-3.5 text-[13.5px] font-bold text-white">
          <Icon name="whatsapp" size={17} /> WhatsApp
        </a>
        <a href="#ask" className="flex h-11 items-center rounded-[14px] bg-brand-deep px-3.5 text-[13.5px] font-bold text-white">
          Details
        </a>
      </div>
    </div>
    </>
  );
}

export function ReadMore({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  const paras = text.split("\n");
  const long = paras.length > 6 || text.length > 700;
  return (
    <div>
      <div className={`space-y-2 text-[15.5px] leading-relaxed text-ink-2 ${!open && long ? "line-clamp-[8]" : ""}`}>
        {paras.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
      {long && (
        <button onClick={() => setOpen(!open)} className="mt-3 text-[15px] font-bold text-brand">
          {open ? "Show less ⌃" : "Read more ⌄"}
        </button>
      )}
    </div>
  );
}

/* ---------- Header badge ---------- */
type Hot = { id: string; title: string; area: string | null; price: number | null; label: string | null; spotsLeft: number | null; endsAt: string | null; offer: string | null; photo: string | null; preview: boolean };

/** The top-bar "hot project" pill. Shows only when an admin features a real offer; hides itself once it expires. */
export function HotBadge({ mobile = false }: { mobile?: boolean }) {
  const [h, setH] = useState<Hot | null>(null);
  useEffect(() => {
    fetch("/api/sales/hot")
      .then((r) => r.json())
      .then((j) => setH(j.hot ?? null))
      .catch(() => {});
  }, []);
  const left = useCountdown(h?.endsAt ?? null);
  if (!h || (h.endsAt && !left)) return null;
  const sub = typeof h.spotsLeft === "number" ? (h.spotsLeft === 1 ? "Last unit" : `${h.spotsLeft} left`) : left ? `ends ${left}` : h.offer || (h.price ? `from ${aedShort(h.price)}` : "");
  if (mobile)
    return (
      <Link href={`/buy/${h.id}`} className="flex items-center gap-2 bg-[linear-gradient(90deg,#1a0b07,#3b1208_40%,#123d2e)] px-4 py-2 text-white lg:hidden">
        <span className="relative flex size-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#ff6a3d] opacity-75" />
          <span className="relative inline-flex size-2 rounded-full bg-[#ff6a3d]" />
        </span>
        <span className="min-w-0 flex-1 truncate text-[12.5px]">
          <b className="text-[#ffb08a]">{h.label || "Hot launch"}</b> · {h.title}
          {sub && <span className="text-white/70"> · {sub}</span>}
        </span>
        <span className="text-[12px] font-bold text-lime">View ↗</span>
      </Link>
    );
  return (
    <Link
      href={`/buy/${h.id}`}
      title={h.preview ? "Private preview: only admins see this until it's published" : h.title}
      className="group relative hidden h-10 max-w-[260px] items-center gap-2 overflow-hidden whitespace-nowrap rounded-full bg-[linear-gradient(100deg,#1a0b07,#5a1a0a_45%,#ff5a36)] py-1 pl-1 pr-3.5 text-white shadow-[0_10px_28px_-8px_rgb(255_90_54/0.75)] ring-1 ring-[#ff8a5c]/40 transition hover:-translate-y-0.5 xl:flex"
    >
      <span aria-hidden className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 skew-x-[-20deg] bg-white/25 blur-md animate-[hotSheen_3.2s_ease-in-out_infinite]" />
      {h.photo ? <img src={h.photo} alt="" className="size-8 shrink-0 rounded-full object-cover ring-2 ring-[#ffb08a]" /> : <Flame size={18} />}
      <span className="flex min-w-0 flex-col leading-[1.05]">
        <span className="flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#ffc7a8]">
          <Flame size={11} strokeWidth={2.8} /> {h.label || "Hot launch"}
          {h.preview && <span className="ml-1 rounded bg-white/20 px-1 text-[9px]">preview</span>}
        </span>
        <span className="truncate text-[13px] font-bold">
          {h.title}
          {sub && <span className="font-semibold text-[#ffd9c4]"> · {sub}</span>}
        </span>
      </span>
    </Link>
  );
}
