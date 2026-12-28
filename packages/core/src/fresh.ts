import type { Listing } from "./types.ts";

/** The last day we really know something about a home: posted, renewed by its lister, or confirmed by us. Never "today" by default. */
export function freshDate(l: Pick<Listing, "postedAt" | "updatedAt" | "confirmedAt">): Date | null {
  const t = [l.postedAt, l.updatedAt, l.confirmedAt].map((d) => (d ? Date.parse(d) : NaN)).filter((n) => n > 0 && n <= Date.now() + 86400_000);
  return t.length ? new Date(Math.max(...t)) : null;
}
/** 0 for a home renewed today, up to 0.6 at two months or no date: enough to lift a fresh one over an equal old one. */
const stale = (l: Listing) => {
  const d = freshDate(l);
  return d ? Math.min(Math.max(0, (Date.now() - d.getTime()) / 86400_000) / 60, 1) * 0.6 : 0.6;
};

/** Same area first, then same type, closest price, and the more recently renewed of two equals. */
export function similarListings(listings: Listing[], l: Listing, n = 4): Listing[] {
  return listings.filter((x) => x.id !== l.id)
    .map((x) => ({ x, s: (x.areaSlug === l.areaSlug ? 0 : 2) + (x.type === l.type ? 0 : 1) + Math.abs(x.priceAed - l.priceAed) / 2000 + stale(x) }))
    .sort((a, b) => a.s - b.s)
    .slice(0, n)
    .map((r) => r.x);
}
