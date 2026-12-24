import type { Listing, ListingType } from "./types.ts";

/** Who is moving in. Drives which homes a page may show: a family never sees a "male only" room. */
export type Household = "family" | "couple";

type Fit = Pick<Listing, "type" | "title" | "gender" | "preferredTenant" | "description">;

const ONLY = /\(([^)]*)\bonly\)/i;
const FAMILY = /\bfamil(?:y|ies)\b/i;
const COUPLE = /\bcouples?\b/i;

/**
 * True only when the listing says it takes this household. The title's "(… only)" wins over everything, because it is
 * what the renter reads first; then the lister's own tenant list; then a plain "suitable for families" in the text.
 * Beds in shared rooms are never for couples or families. Unknown means no: showing a wrong home costs more trust.
 */
export function acceptsHousehold(l: Fit, who: Household): boolean {
  if (l.type === "bed_space" || l.type === "roommate" || l.gender === "male") return false;
  const says = (s: string) => FAMILY.test(s) || (who === "couple" && COUPLE.test(s));
  const only = l.title.match(ONLY)?.[1];
  // "(Indian only)" limits nationality, not household, so it falls through to the tenant list.
  if (only && /\b(single|bachelors?|male|female|ladies|lady|girls?|couples?|family|families|professionals?)\b/i.test(only)) return says(only);
  const tenants = l.preferredTenant ?? [];
  if (tenants.some((t) => says(t))) return true;
  if (l.gender === "female") return false;
  const text = `${l.title}. ${l.description ?? ""}`;
  return who === "family"
    ? /\b(suitable|available|good|ideal|perfect) for (?:[a-z]+ )?famil(?:y|ies)\b/i.test(text)
    : COUPLE.test(text) || /\b(suitable|available|good|ideal|perfect) for (?:[a-z]+ )?famil(?:y|ies)\b/i.test(text);
}

/** Bedrooms named in the title ("1BHK", "2 BHK", "3-bedroom"); null when it doesn't say. */
export function bedroomsIn(l: Pick<Listing, "title">): number | null {
  const m = l.title.match(/\b([1-5])\s*-?\s*(?:bhk|br\b|bed\s*rooms?\b)/i);
  return m ? Number(m[1]) : null;
}

/** One short line for the card: who the home is for. Null when the listing doesn't narrow it. */
export function whoLabel(l: Fit): string | null {
  if (l.type === "bed_space") return l.gender === "female" ? "Ladies only" : l.gender === "male" ? "Men only" : null;
  const family = acceptsHousehold(l, "family");
  const couple = acceptsHousehold(l, "couple");
  if (l.gender === "male") return "Men only";
  if (l.gender === "female") return family ? "Ladies or families" : couple ? "Ladies or couples" : "Ladies only";
  return family ? "Families welcome" : couple ? "Couples welcome" : null;
}

/** A "studio" whose own title says it is a bedroom in a flat, or beds in a 2BHK, is filed as what it is. */
export function honestType(l: Pick<Listing, "type" | "title"> & { description?: string; descriptionLines?: string[] }): ListingType {
  if (l.type !== "studio") return l.type;
  if (/\bbed\s*spaces?\b/i.test(l.title)) return "bed_space";
  if (/\b(studio|bhk|apartment|flat|villa)\b|\d\s*bhk/i.test(l.title)) return "studio";
  if (/\bstudio\b/i.test([l.description, ...(l.descriptionLines ?? [])].join(" "))) return "studio"; // the lister calls it a studio in the text
  return /\b(master )?(bed)?room\b/i.test(l.title) ? "room" : "studio";
}
