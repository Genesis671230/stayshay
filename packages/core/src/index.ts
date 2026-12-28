import areasJson from "./data/areas.json";
import homebookJson from "./data/homebook.json";
import type { Area, Listing } from "./types.ts";
import { fromHomebook, mergeAreas, type HomebookFile } from "./homebook.ts";
import { pointIn } from "./util.ts";

export * from "./types.ts";
export * from "./brand.ts";
export * from "./search.ts";
export * from "./household.ts";
export * from "./inquiry.ts";
export * from "./lead.ts";
export * from "./parse-message.ts";
export * from "./query.ts";
export * from "./split.ts";
export * from "./match.ts";
export * from "./deals.ts";
export * from "./referral.ts";
export * from "./manager.ts";
export * from "./insights.ts";
export * from "./wanted.ts";
export { PHOTOS, freshDate, similarListings, coverFor, median, type PhotoSet } from "./util.ts";
export { publicListerName, stripPhones } from "./text.ts";
export { cleanTitle, looksRaw } from "./title.ts";
export { checkContact, type ContactCheck, type ContactReason } from "./contact-guard.ts";

const homebook = homebookJson as unknown as HomebookFile;
// Outside this range the rent is a typing mistake at the source (AED 1, AED 12,001,300).
const imported = homebook.listings.filter((l) => l.priceAed >= 200 && l.priceAed <= 50_000 && l.photos.length > 0).map(fromHomebook);
const merged = mergeAreas(areasJson as Area[], homebook, imported);

export const AREAS: Area[] = merged.areas;
/** Test catalogue: homebook listings, area slugs folded onto the curated area list. Server only. */
export const LISTINGS: Listing[] = imported.map((l) => ({ ...l, areaSlug: merged.remap.get(l.areaSlug) ?? l.areaSlug }));
export const IMPORTED_AT = homebook.importedAt;

export const AREA_BY_SLUG: ReadonlyMap<string, Area> = new Map(AREAS.map((a) => [a.slug, a]));
export const LISTING_BY_ID: ReadonlyMap<string, Listing> = new Map(LISTINGS.map((l) => [l.id.toLowerCase(), l]));

/** Exact pin when the source has one, else the area centre. */
export const listingPoint = (l: Listing) => pointIn(AREA_BY_SLUG, l);
