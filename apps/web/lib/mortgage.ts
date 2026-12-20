/**
 * UAE home-loan maths (Dec 21). Limits follow the UAE Central Bank mortgage regulation (loan-to-value caps, 25-year
 * maximum term, debt-burden cap of 50% of income). Fees are the usual Dubai purchase costs. Rates are an input:
 * banks quoted roughly 3.75%–5.8% fixed in late 2026 depending on salary transfer and lender, so we default to the
 * middle and let people change it.
 */
export type Buyer = "expat" | "national" | "nonresident";

export interface MortgageInput {
  price: number;
  buyer: Buyer;
  firstHome: boolean;
  offPlan: boolean;
  downPct: number;
  ratePct: number;
  years: number;
}

export const DEFAULT_RATE = 4.5;
export const MAX_YEARS = 25;

/** Maximum loan as a share of the price (Central Bank caps; non-residents: what most UAE banks lend). */
export function maxLtv(i: Pick<MortgageInput, "price" | "buyer" | "firstHome" | "offPlan">): number {
  if (i.offPlan) return 0.5;
  if (i.buyer === "nonresident") return 0.5;
  if (!i.firstHome) return i.buyer === "national" ? 0.65 : 0.6;
  if (i.buyer === "national") return i.price <= 5_000_000 ? 0.85 : 0.75;
  return i.price <= 5_000_000 ? 0.8 : 0.7;
}

export function monthlyPayment(loan: number, ratePct: number, years: number): number {
  const r = ratePct / 100 / 12;
  const n = years * 12;
  if (loan <= 0 || n <= 0) return 0;
  return r === 0 ? loan / n : (loan * r) / (1 - (1 + r) ** -n);
}

const VAT = 1.05;

export function mortgage(i: MortgageInput) {
  const ltv = maxLtv(i);
  const minDownPct = Math.round((1 - ltv) * 100);
  const downPct = Math.min(100, Math.max(minDownPct, i.downPct));
  const down = Math.round((i.price * downPct) / 100);
  const loan = i.price - down;
  const years = Math.min(MAX_YEARS, Math.max(5, i.years));
  const monthly = monthlyPayment(loan, i.ratePct, years);
  const fees: [string, number][] = [
    ["DLD transfer fee (4%)", i.price * 0.04],
    ["DLD title deed fee", 580],
    ...(loan > 0 ? ([["Mortgage registration (0.25% of loan + AED 290)", loan * 0.0025 + 290], ["Bank arrangement fee (up to 1% + VAT)", loan * 0.01 * VAT], ["Property valuation", 3150]] as [string, number][]) : []),
    ...(!i.offPlan ? ([["Agent commission (2% + VAT)", i.price * 0.02 * VAT], ["Registration trustee", (i.price >= 500_000 ? 4000 : 2000) * VAT]] as [string, number][]) : []),
  ];
  const feeTotal = fees.reduce((s, [, v]) => s + v, 0);
  return {
    ltv,
    minDownPct,
    downPct,
    down,
    loan,
    years,
    monthly,
    totalInterest: monthly * years * 12 - loan,
    fees: fees.map(([k, v]) => [k, Math.round(v)] as [string, number]),
    feeTotal: Math.round(feeTotal),
    cashNeeded: Math.round(down + feeTotal),
    /** Banks cap all loan repayments at 50% of monthly income. */
    incomeNeeded: Math.round(monthly / 0.5),
  };
}
