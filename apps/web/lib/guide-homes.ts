import { AREA_BY_SLUG, acceptsHousehold, bedroomsIn, type Listing } from "@stayshay/core";
import type { Guide } from "./guides";

export interface HomeGroup {
  title: string;
  note?: string;
  homes: Listing[];
}

const NORTH = /sharjah|ajman|abu dhabi|ras al khaimah|umm al quwain|fujairah/i;
/** Some Sharjah and Ajman areas carry a Dubai emirate in the merged list, so the name has a say too. */
export const isDubai = (l: Listing) => {
  const a = AREA_BY_SLUG.get(l.areaSlug);
  return a ? a.emirate === "Dubai" && !NORTH.test(a.name) && !NORTH.test(a.slug) : !NORTH.test(`${l.areaName ?? ""} ${l.city ?? ""}`);
};
/** 0 = three or more photos and open to anyone, 1 = one of those, 2 = neither. Cheapest first inside each step. */
const step = (l: Listing) => Number(l.photos.length < 3) + Number(l.gender === "male");
export const byPrice = (a: Listing, b: Listing) => step(a) - step(b) || a.priceAed - b.priceAed;

/**
 * The live homes a guide page opens with, best match first, each home once. Family pages only ever show homes that say
 * they take families. When nothing matches exactly the title says so, and the closest homes follow under their own name.
 */
export function homesFor(g: Guide, all: Listing[]): { groups: HomeGroup[]; exact: number } {
  const family = g.path.startsWith("/family");
  const pool = all.filter((l) => l.type !== "roommate" && l.priceAed > 0 && l.photos.length > 0 && (!family || acceptsHousehold(l, "family"))).sort(byPrice);
  const area = g.live?.area ?? g.form.area;
  const areaName = area ? AREA_BY_SLUG.get(area)?.name : undefined;
  const used = new Set<string>();
  const take = (f: (l: Listing) => boolean) => {
    const out = pool.filter((l) => !used.has(l.id) && f(l));
    out.forEach((l) => used.add(l.id));
    return out;
  };
  const own = (l: Listing) => l.type === "studio";
  const room = (l: Listing) => l.type === "room" || l.type === "partition";
  const groups: HomeGroup[] = [];
  const add = (title: string, homes: Listing[], note?: string) => homes.length && groups.push({ title, homes, note });
  let exact = 0;
  const lead = (title: string, homes: Listing[]) => {
    exact = homes.length;
    add(title, homes);
  };

  if (area) {
    lead(`In ${areaName ?? "this area"}`, take((l) => l.areaSlug === area));
    const emirate = AREA_BY_SLUG.get(area)?.emirate;
    const dubai = emirate === "Dubai" && !NORTH.test(area);
    add(family ? "Family homes in other areas" : "Homes in other areas", take((l) => isDubai(l) === dubai && (own(l) || (family && l.type === "room"))));
  } else if (family && g.form.home === "sharing") {
    lead("Family rooms in Dubai", take((l) => isDubai(l) && l.type === "room"));
    add("Rooms in Sharjah and Ajman", take((l) => l.type === "room"), "Lower rent, longer commute");
    add("Partitions that accept families", take((l) => l.type === "partition"));
  } else if (family && g.form.metro) {
    lead("Near a metro station", take((l) => (l.nearMetroMinutes != null && l.nearMetroMinutes <= 15) || /\bmetro\b/i.test(l.title)));
    add("More family homes in Dubai", take((l) => isDubai(l) && (own(l) || l.type === "room")));
  } else if (family && /^[123]bhk$/.test(g.form.home) && /bhk-apartment/.test(g.path)) {
    const n = Number(g.form.home[0]);
    const here = /sharjah/.test(g.path) ? (l: Listing) => /sharjah/i.test(`${l.areaSlug} ${AREA_BY_SLUG.get(l.areaSlug)?.name ?? ""}`) : isDubai;
    lead(`${n}BHK homes`, take((l) => own(l) && here(l) && bedroomsIn(l) === n));
    add("Other apartments", take((l) => own(l) && here(l) && bedroomsIn(l) != null));
    add("Studios that accept families", take((l) => own(l) && here(l)));
    add("Family rooms", take((l) => l.type === "room" && here(l)));
  } else {
    const furnished = /furnished/.test(g.path);
    lead(furnished ? "Furnished studios and apartments" : "Studios and apartments", take((l) => own(l) && isDubai(l) && (!furnished || l.furnished)));
    add("Studios in Sharjah and Ajman", take(own));
    if (family) add("Family rooms", take((l) => l.type === "room"));
    else add("Private rooms", take((l) => l.type === "room" && isDubai(l)).slice(0, 12));
  }
  return { groups, exact };
}
