import type { Listing } from "@stayshay/core/src/client.ts";

/**
 * One headline badge per listing card, always backed by data:
 *   deal       ≥10% below the median price for the same type in the same area (or city-wide when the area is thin)
 *   limited    shared rooms with only 1–2 beds left
 *   exclusive  listed directly on Stayshay by the owner's own account
 */
export type Badge = { kind: "deal" | "limited" | "exclusive"; text: string };

const cache = new WeakMap<Listing[], { area: Map<string, number>; type: Map<string, number> }>();
const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
function medians(all: Listing[]) {
  let m = cache.get(all);
  if (m) return m;
  const byArea = new Map<string, number[]>();
  const byType = new Map<string, number[]>();
  for (const l of all) {
    if (!(l.priceAed > 0)) continue;
    const k = `${l.type}|${l.areaSlug}`;
    byArea.set(k, [...(byArea.get(k) ?? []), l.priceAed]);
    byType.set(l.type, [...(byType.get(l.type) ?? []), l.priceAed]);
  }
  m = {
    area: new Map([...byArea].filter(([, v]) => v.length >= 3).map(([k, v]) => [k, median(v)])),
    type: new Map([...byType].filter(([, v]) => v.length >= 3).map(([k, v]) => [k, median(v)])),
  };
  cache.set(all, m);
  return m;
}

export function featureBadge(l: Listing, all: Listing[]): Badge | null {
  if (all.length >= 5 && l.priceAed > 0) {
    const m = medians(all);
    const typical = m.area.get(`${l.type}|${l.areaSlug}`) ?? m.type.get(l.type);
    if (typical) {
      const below = Math.round(((typical - l.priceAed) / typical) * 100);
      if (below >= 10) return { kind: "deal", text: `Deal · ${below}% below area` };
    }
  }
  if ((l.type === "bed_space" || l.type === "partition") && l.bedsInRoom > 1 && l.bedsAvailable >= 1 && l.bedsAvailable <= 2) {
    return { kind: "limited", text: l.bedsAvailable === 1 ? "Last spot left" : "Only 2 spots left" };
  }
  if (l.ownerUserId) return { kind: "exclusive", text: "Stayshay exclusive" };
  return null;
}
