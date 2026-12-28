import type { Gender, ListingType } from "./types.ts";

/** A renter's request as an owner may see it: what they want, never who they are. */
export interface Wanted {
  types: ListingType[];
  areaSlugs: string[];
  budget: number;
  household: Gender | "couple";
  moveIn: string;
  askedAt: string;
}
interface TenantLead {
  kind: string;
  status: string;
  createdAt: string;
  phone: string;
  name: string;
  data: Record<string, unknown>;
}

const DAY = 86_400_000;
const TYPES: ListingType[] = ["bed_space", "partition", "room", "studio"];

/** Renters still looking: asked in the last 30 days, move-in not long past, not closed, one request per person (the newest). */
export function openTenants<T extends TenantLead>(leads: T[], now = Date.now()): T[] {
  const seen = new Set<string>();
  return leads
    .filter((l) => {
      const budget = Number(l.data.budget);
      const move = Date.parse(String(l.data.moveIn));
      return l.kind === "tenant" && l.status !== "closed" && l.status !== "matched" && now - Date.parse(l.createdAt) < 30 * DAY && !(move < now - 14 * DAY) && budget >= 300 && budget <= 30_000 && !/\b(test|stayshay)\b/i.test(l.name);
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .filter((l) => !seen.has(l.phone) && seen.add(l.phone));
}

/** Only these fields ever leave the server. */
export const toWanted = (l: TenantLead): Wanted => ({
  types: ((l.data.types as ListingType[]) ?? []).filter((t) => TYPES.includes(t)),
  areaSlugs: ((l.data.areaSlugs as string[]) ?? []).map(String),
  budget: Number(l.data.budget),
  household: (["male", "female", "couple"].includes(String(l.data.household)) ? l.data.household : "any") as Wanted["household"],
  moveIn: String(l.data.moveIn),
  askedAt: l.createdAt.slice(0, 10),
});

/** Renters a home could suit: same kind and area, who can stretch to the rent, and fit who the home is for. */
export function fitsHome(w: Wanted, h: { type: ListingType; areaSlug: string; rent?: number; household?: Gender | "couple" }): boolean {
  if (!w.types.includes(h.type) || !w.areaSlugs.includes(h.areaSlug)) return false;
  if (h.rent && w.budget < h.rent * 0.9) return false;
  if (!h.household || h.household === "any" || w.household === "any") return true;
  return h.household === w.household;
}
