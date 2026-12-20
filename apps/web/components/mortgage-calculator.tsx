"use client";

import { useMemo, useState } from "react";
import { DEFAULT_RATE, MAX_YEARS, mortgage, type Buyer } from "@/lib/mortgage";
import { stayshayWhatsapp } from "@/lib/contact";
import { track } from "./analytics";
import { Icon } from "./ui";

const fmt = (n: number) => `AED ${Math.round(n).toLocaleString("en-US")}`;

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-[12.5px] font-semibold text-ink-2">{label}</span>
      <div className="mt-1">{children}</div>
    </label>
  );
}

function Seg<T extends string>({ value, options, onChange }: { value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div className="flex rounded-full bg-surface p-1 ring-1 ring-line">
      {options.map(([v, l]) => (
        <button key={v} type="button" onClick={() => onChange(v)} className={`h-9 flex-1 rounded-full px-2 text-[13px] font-semibold transition ${v === value ? "bg-white text-ink shadow ring-1 ring-line" : "text-muted hover:text-ink"}`}>
          {l}
        </button>
      ))}
    </div>
  );
}

/**
 * UAE mortgage calculator: monthly payment, cash needed on day one (down payment + DLD and bank fees) and the
 * income a bank will want to see. `price` and `offPlan` come from the home's page when embedded there.
 */
export function MortgageCalculator({ price: initial = 1_500_000, offPlan: initialOffPlan = false, title, compact = false }: { price?: number; offPlan?: boolean; title?: string; compact?: boolean }) {
  const [price, setPrice] = useState(initial);
  const [buyer, setBuyer] = useState<Buyer>("expat");
  const [first, setFirst] = useState<"first" | "second">("first");
  const [stage, setStage] = useState<"ready" | "offplan">(initialOffPlan ? "offplan" : "ready");
  const [downPct, setDownPct] = useState(initialOffPlan ? 50 : 20);
  const [rate, setRate] = useState(DEFAULT_RATE);
  const [years, setYears] = useState(25);

  const m = useMemo(() => mortgage({ price, buyer, firstHome: first === "first", offPlan: stage === "offplan", downPct, ratePct: rate, years }), [price, buyer, first, stage, downPct, rate, years]);
  const share = m.down + m.loan > 0 ? m.down / (m.down + m.loan) : 0;

  const ask = () => {
    track("mortgage_ask", { price, buyer, monthly: Math.round(m.monthly) });
    const text = `Hi, I'd like help with a mortgage${title ? ` for ${title}` : ""}. Price: ${fmt(price)}. Down payment: ${m.downPct}% (${fmt(m.down)}). ${buyer === "nonresident" ? "Non-resident" : buyer === "national" ? "UAE national" : "UAE resident"}, ${first === "first" ? "first home" : "not my first home"}. Estimated monthly: ${fmt(m.monthly)}.`;
    window.open(stayshayWhatsapp(text, { line: "home" }), "_blank", "noopener");
  };

  return (
    <div className={`rounded-[24px] border border-line bg-white ${compact ? "p-5" : "p-5 md:p-7"}`}>
      <div className="grid gap-6 md:grid-cols-[1.1fr_1fr]">
        <div className="grid content-start gap-4">
          <Field label="Home price">
            <div className="flex h-12 items-center rounded-[14px] border border-line px-3 focus-within:border-brand">
              <span className="text-[14px] font-semibold text-muted">AED</span>
              <input
                inputMode="numeric"
                value={price ? price.toLocaleString("en-US") : ""}
                onChange={(e) => setPrice(Math.min(200_000_000, Number(e.target.value.replace(/\D/g, "")) || 0))}
                className="ml-2 w-full bg-transparent text-[17px] font-bold text-ink outline-none"
                aria-label="Home price in AED"
              />
            </div>
          </Field>
          <Field label="You are">
            <Seg value={buyer} onChange={setBuyer} options={[["expat", "UAE resident"], ["national", "UAE national"], ["nonresident", "Non-resident"]]} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Home">
              <Seg value={first} onChange={setFirst} options={[["first", "First"], ["second", "Second+"]]} />
            </Field>
            <Field label="Status">
              <Seg value={stage} onChange={setStage} options={[["ready", "Ready"], ["offplan", "Off-plan"]]} />
            </Field>
          </div>
          <Field label={`Down payment: ${m.downPct}% · ${fmt(m.down)}`}>
            <input type="range" min={m.minDownPct} max={90} step={1} value={m.downPct} onChange={(e) => setDownPct(Number(e.target.value))} className="w-full accent-[#123d2e]" aria-label="Down payment percent" />
            <p className="text-[11.5px] text-muted">Banks lend up to {Math.round(m.ltv * 100)}% here, so at least {m.minDownPct}% down.</p>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label={`Interest rate: ${rate.toFixed(2)}%`}>
              <input type="range" min={2.5} max={8} step={0.05} value={rate} onChange={(e) => setRate(Number(e.target.value))} className="w-full accent-[#123d2e]" aria-label="Interest rate" />
            </Field>
            <Field label={`Term: ${m.years} years`}>
              <input type="range" min={5} max={MAX_YEARS} step={1} value={years} onChange={(e) => setYears(Number(e.target.value))} className="w-full accent-[#123d2e]" aria-label="Loan term in years" />
            </Field>
          </div>
        </div>

        <div className="rounded-[20px] bg-[#f2faf5] p-5 ring-1 ring-[#d7eee0]">
          <p className="text-[13px] font-semibold text-ink-2">Monthly payment</p>
          <p className="font-display text-[40px] leading-none text-brand">{m.loan > 0 ? fmt(m.monthly) : "No loan"}</p>
          <div className="mt-3 flex h-2.5 overflow-hidden rounded-full bg-white ring-1 ring-line" aria-hidden>
            <span className="bg-brand" style={{ width: `${share * 100}%` }} />
            <span className="bg-[#6cc58c]" style={{ width: `${(1 - share) * 100}%` }} />
          </div>
          <p className="mt-1.5 flex justify-between text-[12px] text-ink-2">
            <span>Down {fmt(m.down)}</span>
            <span>Loan {fmt(m.loan)}</span>
          </p>
          <dl className="mt-4 grid gap-1.5 text-[13.5px]">
            <div className="flex justify-between">
              <dt className="text-ink-2">Cash needed on day one</dt>
              <dd className="font-bold text-ink">{fmt(m.cashNeeded)}</dd>
            </div>
            {m.loan > 0 && (
              <>
                <div className="flex justify-between">
                  <dt className="text-ink-2">Income banks look for</dt>
                  <dd className="font-bold text-ink">{fmt(m.incomeNeeded)}/month</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-2">Interest over {m.years} years</dt>
                  <dd className="font-semibold text-ink">{fmt(m.totalInterest)}</dd>
                </div>
              </>
            )}
          </dl>
          <details className="mt-3 rounded-[14px] bg-white px-3 py-2 ring-1 ring-line">
            <summary className="cursor-pointer text-[13px] font-semibold text-ink">Fees: {fmt(m.feeTotal)}</summary>
            <ul className="mt-2 grid gap-1 pb-1 text-[12.5px] text-ink-2">
              {m.fees.map(([k, v]) => (
                <li key={k} className="flex justify-between gap-3">
                  <span>{k}</span>
                  <span className="shrink-0 font-semibold text-ink">{fmt(v)}</span>
                </li>
              ))}
            </ul>
          </details>
          <button onClick={ask} className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-brand text-[15px] font-bold text-white hover:brightness-110">
            <Icon name="whatsapp" size={17} /> Get free mortgage help
          </button>
          <p className="mt-2 text-[11px] leading-snug text-muted">
            An estimate, not an offer. Limits follow UAE Central Bank rules (max 25 years, repayments up to 50% of income). Rates vary by bank and salary transfer.
          </p>
        </div>
      </div>
    </div>
  );
}
