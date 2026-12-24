import { AREA_BY_SLUG, samePlace, type Listing } from "@stayshay/core";
import { getAllListings } from "@/lib/store";
import { liveDeals } from "@/lib/deals-config";
import { CARE_TREATMENTS } from "@/lib/services";
import type { DiscoverHome } from "@/lib/discover";

export const dynamic = "force-dynamic";

/** Neighbourhoods the founder wants up front. Counts and "from" prices are the live ones, or nothing. */
const TOP: [slug: string, short: string, photo: string][] = [
  ["downtown-dubai", "Downtown", "/visuals/places/downtown.webp"],
  ["dubai-marina", "Marina", "/visuals/places/marina.webp"],
  ["jvc", "JVC", "/photos/area-jvc.jpg"],
  ["jlt", "JLT", "/visuals/places/jlt.webp"],
  ["yas-island", "Yas Island", "/visuals/trips/yas-island.webp"],
  ["business-bay", "Business Bay", "/visuals/places/business-bay.webp"],
];

const card = (l: Listing): DiscoverHome => ({
  id: l.id,
  type: l.type,
  area: AREA_BY_SLUG.get(l.areaSlug)?.name ?? l.areaName ?? "",
  price: l.priceAed,
  below: l.usualAed ? Math.round((l.usualAed - l.priceAed) / 10) * 10 : 0,
  photo: l.photos[0],
});
const saving = (l: Listing) => (l.usualAed ? 1 - l.priceAed / l.usualAed : 0);

/**
 * What the search panel shows. No filters: neighbourhoods, best-value homes, offers, treatments.
 * With filters (area, type, max, gender, bills): how many live homes match, and the best few.
 */
export async function GET(req: Request) {
  const u = new URL(req.url).searchParams;
  const all = (await getAllListings()).filter((l) => l.priceAed > 0 && l.photos.length);
  const headers = { "cache-control": "public, max-age=120" };
  if (u.size) {
    const [area, type, gender, max] = [u.get("area"), u.get("type"), u.get("gender"), Number(u.get("max")) || Infinity];
    const hits = all.filter((l) => (!area || samePlace(l.areaSlug, area)) && (!type || l.type === type) && l.priceAed <= max && (!gender || l.gender === gender || l.gender === "any") && (!u.get("bills") || l.billsIncluded));
    return Response.json({ count: hits.length, homes: hits.sort((a, b) => saving(b) - saving(a) || a.priceAed - b.priceAed).slice(0, 4).map(card) }, { headers });
  }
  // Studios and apartments first: real savings, then the lowest rents. Rooms only fill what is left.
  const pool = [...all].sort((a, b) => Number(b.type === "studio") - Number(a.type === "studio") || saving(b) - saving(a) || a.priceAed - b.priceAed);
  return Response.json(
    {
      areas: TOP.map(([slug, name, photo]) => {
        const here = all.filter((l) => samePlace(l.areaSlug, slug));
        return { slug, name, photo, count: here.length, from: here.length ? Math.min(...here.map((l) => l.priceAed)) : 0 };
      }),
      homes: [...new Map(pool.map((l) => [l.photos[0], l])).values()].slice(0, 6).map(card),
      offers: liveDeals().map((d) => ({ key: d.key, tag: d.tag, title: d.title, href: d.href })),
      care: CARE_TREATMENTS.slice(0, 8).map((s) => ({ slug: s.slug, name: s.name.replace(/ at home$/i, ""), photo: s.photo })),
    },
    { headers },
  );
}
