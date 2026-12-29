/**
 * The one place that knows which city the site is talking about. Safe for the browser (no file access).
 * "" means the whole country. The team sets the starting city in Admin → City & region (lib/city.ts); a visitor's own
 * pick (header, menu) wins over it. Pages about one place (an area, an airport, a guide to Dubai rules) keep their name.
 */
export const COUNTRY = { short: "UAE", name: "the UAE" };
export const CITIES = [
  { id: "", name: COUNTRY.name, label: "All UAE" },
  { id: "dubai", name: "Dubai", label: "Dubai" },
  { id: "abu-dhabi", name: "Abu Dhabi", label: "Abu Dhabi" },
  { id: "sharjah", name: "Sharjah", label: "Sharjah" },
  { id: "ajman", name: "Ajman", label: "Ajman" },
  { id: "ras-al-khaimah", name: "Ras Al Khaimah", label: "Ras Al Khaimah" },
  { id: "fujairah", name: "Fujairah", label: "Fujairah" },
  { id: "umm-al-quwain", name: "Umm Al Quwain", label: "Umm Al Quwain" },
] as const;
export type CityId = (typeof CITIES)[number]["id"];
export const CITY_COOKIE = "ss_city";

export const isCity = (x: unknown): x is CityId => CITIES.some((c) => c.id === x);
export const cityOf = (id: CityId) => CITIES.find((c) => c.id === id) ?? CITIES[0];
/** Location services spell the emirates in several ways ("Ash Shariqah", "Ra's al Khaymah"). Region first; "" when unclear. */
const SPELLINGS: [Exclude<CityId, "">, RegExp][] = [
  ["ras-al-khaimah", /ra.?s al.?kha(i|y)mah?/],
  ["umm-al-quwain", /umm al.?q(u|a)[yw]?w?ain|umm al.?qaywayn/],
  ["fujairah", /fuja(i|y)rah?/],
  ["sharjah", /sharjah|shariqah/],
  ["ajman", /ajman/],
  ["abu-dhabi", /abu (dhabi|zaby|zabi)|al.?ain\b/],
  ["dubai", /dubai|dubayy/],
];
export function emirateFrom(g: { city?: string; region?: string; country?: string }): CityId {
  if (g.country && !/^(UAE|AE|United Arab Emirates)$/i.test(g.country)) return "";
  for (const v of [g.region, g.city]) {
    const t = (v ?? "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
    const hit = SPELLINGS.find(([, re]) => re.test(t));
    if (hit) return hit[0];
  }
  return "";
}
/** The emirate name used by areas and listings, or null for the whole country. */
export const emirateOf = (id: CityId): string | null => (id ? cityOf(id).name : null);

/** "Dubai" on its own, never inside a proper name: Dubai Marina, Bur Dubai, Dubai Metro stay as they are. */
const PROPER = "Marina|Hills|Silicon|South|Creek|Mall|Metro|Municipality|Land|Investment|Internet|Media|Sports?|Studio City|Production|Science|Healthcare|International|Airport|Frame|Opera|Islands?|Harbour|Festival|Maritime|Courts|Police|Tram|Islamic|DXB|Eye|Design|Industrial|World|Autodrome|Knowledge|Residence|Expo|Parks|Fountain|Aquarium|Rental";
const ALONE = new RegExp(`(?<!\\b(?:Bur|Downtown|Al Nahda \\(|Sharjah to|Ajman to|Dhabi to)\\s?)\\bDubai\\b(?! (?:${PROPER})\\b)(?!(?:,| &| and| or| to| ↔) (?:Sharjah|Ajman|Abu Dhabi|the UAE|across the UAE|Al Maktoum))`, "g");

/** Text written for Dubai, said for another city: "Massage at home in Dubai" → "Massage at home in Abu Dhabi". */
export function cityText(text: string, id: CityId): string {
  if (id === "dubai") return text;
  const c = cityOf(id);
  return text
    .replace(ALONE, (_m, at: number, all: string) => (id ? c.name : /\b(?:in|across|around|to|of|from|over|within)\s$/i.test(all.slice(0, at)) ? COUNTRY.name : COUNTRY.short))
    .replace(/\b(the )?UAE (?:and|&) (?:the )?UAE\b/g, "$1UAE");
}
