import { listSales, type PublicSale } from "./sales";

/**
 * "What's my home worth?" (Dec 21): a price range from the asking prices of similar homes Stayshay has for sale now
 * (same type, same area, then same type anywhere in Dubai), per square foot. Honest about what it is: asking
 * prices, not sold prices, and only as good as the number of comparables. A free valuation by the team follows.
 */
export interface ValuationInput {
  type: "Apartment" | "Villa" | "Townhouse";
  area: string;
  beds: number;
  sqft: number;
}

export interface Valuation {
  low: number;
  mid: number;
  high: number;
  perSqft: number;
  basis: "area" | "area-beds" | "dubai";
  count: number;
  comparables: { id: string; title: string; price: number; sqft: number; beds: number | null; area: string | null }[];
}

const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const norm = (s: string | null) => (s ?? "").toLowerCase().replace(/\(.*?\)/g, "").replace(/[^a-z0-9]/g, "");

export async function saleAreas(): Promise<string[]> {
  const all = await listSales();
  return [...new Set(all.map((s) => s.area).filter((a): a is string => !!a))].sort();
}

export async function estimate(i: ValuationInput): Promise<Valuation | null> {
  const units = (await listSales()).filter((s): s is PublicSale & { price: number; sqft: number } => s.kind === "unit" && !!s.price && !!s.sqft && s.sqft > 150);
  const sameType = units.filter((u) => u.propertyType === i.type || (i.type === "Apartment" && u.propertyType === "Apartment"));
  const inArea = sameType.filter((u) => norm(u.area) === norm(i.area) || norm(u.community) === norm(i.area));
  const sameBeds = inArea.filter((u) => u.beds === i.beds);
  const [pool, basis] = sameBeds.length >= 3 ? [sameBeds, "area-beds" as const] : inArea.length >= 3 ? [inArea, "area" as const] : sameType.length >= 3 ? [sameType, "dubai" as const] : [[], "dubai" as const];
  if (!pool.length || !(i.sqft > 0)) return null;
  const psf = pool.map((u) => u.price / u.sqft);
  const perSqft = median(psf);
  // Wider range when the comparables are few or not in the same area.
  const spread = basis === "dubai" ? 0.2 : pool.length < 6 ? 0.12 : 0.08;
  const mid = Math.round((perSqft * i.sqft) / 1000) * 1000;
  return {
    low: Math.round((mid * (1 - spread)) / 1000) * 1000,
    mid,
    high: Math.round((mid * (1 + spread)) / 1000) * 1000,
    perSqft: Math.round(perSqft),
    basis,
    count: pool.length,
    comparables: [...pool]
      .sort((a, b) => Math.abs(a.sqft - i.sqft) - Math.abs(b.sqft - i.sqft))
      .slice(0, 3)
      .map((u) => ({ id: u.id, title: u.title, price: u.price, sqft: u.sqft, beds: u.beds, area: u.area })),
  };
}
