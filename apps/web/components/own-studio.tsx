"use client";

import { useMemo, useState } from "react";
import { Check, Lock } from "lucide-react";
import { track } from "./analytics";
import { FormSuccess, WaInstead } from "./form-success";

const aed = (n: number) => `AED ${Math.round(n).toLocaleString("en-US")}`;

/** Payment-plan calculator: price, down payment and monthly % during construction → what you pay per month. */
export function PlanCalculator() {
  const [price, setPrice] = useState(450_000);
  const [down, setDown] = useState(10);
  const [monthly, setMonthly] = useState(1);
  const r = useMemo(() => {
    const downAed = (price * down) / 100;
    const perMonth = (price * monthly) / 100;
    const dld = price * 0.04;
    return { downAed, perMonth, dld, months: Math.floor((100 - down) / monthly) };
  }, [price, down, monthly]);
  const slider = "w-full accent-[#158256]";
  return (
    <div className="rounded-[26px] bg-white p-5 text-ink shadow-[0_30px_80px_-30px_rgb(0_0_0/0.55)] sm:p-6">
      <p className="text-[12px] font-bold uppercase tracking-[0.1em] text-[#158256]">Payment plan calculator</p>
      <p className="mt-2 font-figure text-[44px] font-extrabold leading-none tracking-[-0.03em]">
        {aed(r.perMonth)}
        <span className="text-[16px] font-semibold text-muted"> / month</span>
      </p>
      <p className="mt-1 text-[13px] text-muted">
        after {aed(r.downAed)} down · about {r.months} monthly payments
      </p>
      <div className="mt-5 space-y-4 text-[13.5px]">
        <label className="block">
          <span className="flex justify-between font-semibold">
            Studio price <span className="font-figure">{aed(price)}</span>
          </span>
          <input type="range" min={350_000} max={1_000_000} step={10_000} value={price} onChange={(e) => setPrice(+e.target.value)} className={slider} />
        </label>
        <label className="block">
          <span className="flex justify-between font-semibold">
            Down payment <span className="font-figure">{down}%</span>
          </span>
          <input type="range" min={5} max={30} step={5} value={down} onChange={(e) => setDown(+e.target.value)} className={slider} />
        </label>
        <label className="block">
          <span className="flex justify-between font-semibold">
            Paid monthly <span className="font-figure">{monthly}% of price</span>
          </span>
          <input type="range" min={0.5} max={2} step={0.25} value={monthly} onChange={(e) => setMonthly(+e.target.value)} className={slider} />
        </label>
      </div>
      <p className="mt-4 rounded-[14px] bg-surface p-3 text-[12px] leading-snug text-muted">
        Plus the Dubai Land Department fee of 4% ({aed(r.dld)}). Example only: real plans, prices and handover dates depend on the project and developer.
      </p>
    </div>
  );
}

const field = "h-12 w-full rounded-[12px] border border-line-strong bg-white px-3.5 text-[15px] text-ink outline-none focus:border-ink";

function Pick({ label, options, value, onChange }: { label: string; options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <p className="mb-1.5 text-[13px] font-semibold">{label}</p>
      <div className="flex flex-wrap gap-1.5">
        {options.map((o) => (
          <button type="button" key={o} onClick={() => onChange(o)} className={`h-9 rounded-full px-3.5 text-[13px] font-semibold ring-1 ${value === o ? "bg-ink text-white ring-ink" : "bg-white ring-line hover:ring-ink/40"}`}>
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Buyer lead form: we introduce them to developers and brokers with matching projects. */
export function BuyerForm() {
  const [f, setF] = useState({ name: "", phone: "", email: "", monthly: "AED 4,500", down: "AED 45k", purpose: "Live in it", when: "Off-plan is fine", website: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const set = (k: keyof typeof f) => (v: string) => setF((x) => ({ ...x, [k]: v }));
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const r = await fetch("/api/buyer", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(f) }).catch(() => null);
    const j = await r?.json().catch(() => null);
    setBusy(false);
    if (j?.ok) {
      setDone(true);
      track("generate_lead", { method: "buyer_studio" });
    } else setErrors(j?.errors ?? { form: "Something went wrong. Please WhatsApp us." });
  }
  if (done)
    return (
      <FormSuccess title="You’re on the shortlist" wa={`Hi Stayshay, I'd like to own a studio. Monthly: ${f.monthly}. Down payment: ${f.down}. ${f.purpose}. ${f.when}.`} kind="buy" label={`own a studio ${f.monthly}`}>
        We’ll WhatsApp you studios that fit {f.monthly} a month, with the payment plan, location and handover date. No obligation.
      </FormSuccess>
    );
  return (
    <form onSubmit={submit} className="space-y-4 rounded-[24px] bg-white p-5 shadow-[0_20px_60px_-30px_rgb(0_0_0/0.4)] ring-1 ring-line sm:p-6">
      <Pick label="Monthly you’re comfortable with" options={["AED 4,500", "AED 6,000", "AED 8,000", "AED 10,000+"]} value={f.monthly} onChange={set("monthly")} />
      <Pick label="Down payment you have" options={["AED 45k", "AED 90k", "AED 150k+", "Not sure"]} value={f.down} onChange={set("down")} />
      <Pick label="You’re buying to" options={["Live in it", "Rent it out", "Both"]} value={f.purpose} onChange={set("purpose")} />
      <Pick label="Handover" options={["Ready now", "Off-plan is fine"]} value={f.when} onChange={set("when")} />
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-[13px] font-semibold">Name</span>
          <input value={f.name} onChange={(e) => set("name")(e.target.value)} autoComplete="name" className={field} />
          {errors.name && <span className="mt-1 block text-[12px] text-red-600">{errors.name}</span>}
        </label>
        <label className="block">
          <span className="mb-1 block text-[13px] font-semibold">WhatsApp</span>
          <input value={f.phone} onChange={(e) => set("phone")(e.target.value)} type="tel" inputMode="tel" autoComplete="tel" placeholder="+971 50 123 4567" className={field} />
          {errors.phone && <span className="mt-1 block text-[12px] text-red-600">{errors.phone}</span>}
        </label>
      </div>
      <label className="block">
        <span className="mb-1 block text-[13px] font-semibold">Email (optional)</span>
        <input value={f.email} onChange={(e) => set("email")(e.target.value)} type="email" autoComplete="email" className={field} />
      </label>
      <input name="website" value={f.website} onChange={(e) => set("website")(e.target.value)} tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      {errors.form && <p className="text-[13px] text-red-600">{errors.form}</p>}
      <button disabled={busy} className="flex h-13 w-full items-center justify-center gap-2 rounded-[14px] bg-[#158256] py-3.5 text-[16px] font-bold text-white disabled:opacity-60">
        {busy ? "Sending…" : "Show me studios I can own"}
      </button>
      <WaInstead text={`Hi Stayshay, I'd like to own a studio. Monthly: ${f.monthly}. Down payment: ${f.down}. ${f.purpose}. ${f.when}.`} kind="buy" label="form: own a studio" />
      <ul className="space-y-1 text-[12.5px] text-muted">
        {["Free, no obligation", "Projects from licensed Dubai developers and RERA-registered brokers", "We never share your number without asking"].map((t) => (
          <li key={t} className="flex items-center gap-2">
            <Check className="size-3.5 text-[#158256]" /> {t}
          </li>
        ))}
      </ul>
      <p className="flex items-center gap-1.5 text-[11.5px] text-muted">
        <Lock className="size-3" /> Stayshay introduces buyers; it doesn’t sell property itself.
      </p>
    </form>
  );
}
