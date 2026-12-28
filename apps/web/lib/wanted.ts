import { AREA_BY_SLUG, fitsHome, openTenants, toWanted, type Gender, type ListingType, type Wanted } from "@stayshay/core";
import { readLeads } from "./store";

/** Open renter requests without names or numbers, newest first. */
export async function getWanted(): Promise<Wanted[]> {
  return openTenants(await readLeads()).map(toWanted).filter((w) => w.types.length && w.areaSlugs.some((a) => AREA_BY_SLUG.has(a)));
}
/** Everyone still looking, including those who did not name an area. */
export const countLooking = async () => openTenants(await readLeads()).length;

/** For the team only (names and numbers): renters to tell when this home goes live. */
export async function rentersFor(h: { type: ListingType; areaSlug: string; rent?: number; household?: Gender | "couple" }) {
  return openTenants(await readLeads()).filter((l) => fitsHome(toWanted(l), h));
}
