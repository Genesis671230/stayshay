import type { Area, ListingType } from "./types.ts";
import { parseListingMessage } from "./parse-message.ts";

/** What a renter or buyer typed in plain words, turned into search filters. */
export interface ParsedQuery {
  intent: "rent" | "buy";
  type?: Exclude<ListingType, "roommate">;
  areaSlug?: string;
  maxPrice?: number;
  beds?: number;
  gender?: "male" | "female";
  billsIncluded?: boolean;
  /** True when at least one filter was understood. */
  understood: boolean;
}

const money = (raw: string): number | null => {
  const m = raw.toLowerCase().replace(/,/g, "").match(/^(\d+(?:\.\d+)?)\s*(k|m|mn|million)?$/);
  if (!m) return null;
  const n = Number(m[1]) * (m[2] === "k" ? 1_000 : m[2] ? 1_000_000 : 1);
  return Number.isFinite(n) ? Math.round(n) : null;
};

/**
 * "ladies partition near burjuman under 1.5k bills included" → { type: partition, areaSlug: burjuman, maxPrice: 1500, ... }.
 * "buy 1 bed off plan under 900k" → { intent: buy, beds: 1, maxPrice: 900000 }.
 */
export function parseSearchQuery(text: string, areas: Area[]): ParsedQuery {
  const low = ` ${text.toLowerCase()} `;
  const p = parseListingMessage(text, areas);
  const intent: ParsedQuery["intent"] = /\b(buy|buying|own|purchase|off[\s-]?plan|invest(ment)?|for sale|mortgage|payment plan)\b/.test(low) ? "buy" : "rent";
  const out: ParsedQuery = { intent, understood: false };

  if (p.type && p.type !== "roommate") out.type = p.type;
  if (p.areaSlug) out.areaSlug = p.areaSlug;
  if (p.gender && p.gender !== "any") out.gender = p.gender;
  if (p.billsIncluded) out.billsIncluded = true;

  const priceRe = /(?:under|below|max(?:imum)?|up\s*to|upto|budget(?:\s*of|\s*is)?|less than|within|around|about|<|aed|dhs?)\s*(?:aed|dhs?)?\s*(\d[\d,]*(?:\.\d+)?\s*(?:k|m|mn|million)?)\b/;
  const loose = /\b(\d[\d,]*(?:\.\d+)?\s*(?:k|m|mn|million)?)\s*(?:aed|dhs?|dirhams?|\/\s*m(?:onth)?|a month|per month|monthly)?/g;
  let price = money(low.match(priceRe)?.[1]?.trim() ?? "") ?? p.priceAed ?? null;
  if (price == null) {
    for (const m of low.matchAll(loose)) {
      const n = money(m[1].trim());
      if (n != null && n >= 300) {
        price = n;
        break;
      }
    }
  }
  if (price != null) {
    const ok = intent === "buy" ? price >= 100_000 && price <= 100_000_000 : price >= 300 && price <= 100_000;
    if (ok) out.maxPrice = price;
  }

  const beds = low.match(/\b(\d)\s*(?:bed(?:room)?s?|br|bhk)\b/);
  if (beds) out.beds = Number(beds[1]);
  else if (/\bstudio\b/.test(low) && intent === "buy") out.beds = 0;
  if (intent === "rent" && out.beds && out.beds >= 1 && !out.type) out.type = "studio";

  out.understood = !!(out.type || out.areaSlug || out.maxPrice || out.gender || out.beds != null || intent === "buy");
  return out;
}
