/**
 * Airport transfers, city-to-city rides and car rental: every route is its own page (/transfers/<slug>),
 * every car-rental need its own page (/car-rental/<slug>). Each page books into the normal lead inbox
 * (kind "ride") with a Telegram alert, and offers one-tap WhatsApp to confirm.
 *
 * Fares are ESTIMATES from road distance (see fare()). The team confirms the exact fixed price on WhatsApp
 * before the ride. Change the rates in RATE to change every page at once.
 */

import areasJson from "@stayshay/core/src/data/areas.json";
import { AIRPORT_PINS, type Pin } from "./trips";

export type PlaceKind = "airport" | "area" | "city";
export interface Place {
  key: string;
  name: string;
  /** Short name for titles: "DXB", "Dubai Marina". */
  short: string;
  kind: PlaceKind;
  emirate: "Dubai" | "Abu Dhabi" | "Sharjah" | "Ajman" | "Ras Al Khaimah" | "Fujairah" | "Umm Al Quwain";
  /** Stayshay area slug, for rooms nearby. */
  area?: string;
  /** URL part when it is not the key ("dxb-terminal-3"). */
  slug?: string;
  /** Nearest metro station, for the area guide. */
  metro?: string | null;
  /** Coordinates, for distances on generated routes. */
  lat?: number;
  lng?: number;
  /** Where the car really stops, when that is not lat/lng: airport doors and city centres. Prices on pages never read it. */
  at?: [number, number];
  /** Other names people and our own links use for it. */
  aliases?: string[];
}

export const PLACES: Record<string, Place> = {
  dxb: { key: "dxb", name: "Dubai International Airport (DXB)", short: "Dubai Airport (DXB)", kind: "airport", emirate: "Dubai", aliases: ["Dubai Airport", "DXB"] },
  dwc: { key: "dwc", name: "Al Maktoum International Airport (DWC)", short: "Al Maktoum Airport (DWC)", kind: "airport", emirate: "Dubai", aliases: ["Al Maktoum Airport", "DWC"] },
  auh: { key: "auh", name: "Zayed International Airport, Abu Dhabi (AUH)", short: "Abu Dhabi Airport (AUH)", kind: "airport", emirate: "Abu Dhabi", aliases: ["Abu Dhabi Airport", "AUH", "Zayed International Airport"] },
  shj: { key: "shj", name: "Sharjah International Airport (SHJ)", short: "Sharjah Airport (SHJ)", kind: "airport", emirate: "Sharjah", aliases: ["Sharjah Airport", "SHJ"] },
  rkt: { key: "rkt", slug: "rak-airport", name: "Ras Al Khaimah International Airport (RKT)", short: "RAK Airport (RKT)", kind: "airport", emirate: "Ras Al Khaimah", aliases: ["Ras Al Khaimah Airport", "RAK Airport", "RKT"] },
  fjr: { key: "fjr", slug: "fujairah-airport", name: "Fujairah International Airport (FJR)", short: "Fujairah Airport (FJR)", kind: "airport", emirate: "Fujairah", aliases: ["Fujairah Airport", "FJR"] },
  aan: { key: "aan", slug: "al-ain-airport", name: "Al Ain International Airport (AAN)", short: "Al Ain Airport (AAN)", kind: "airport", emirate: "Abu Dhabi", aliases: ["Al Ain Airport", "AAN"] },
  dubai: { key: "dubai", name: "Dubai", short: "Dubai", kind: "city", emirate: "Dubai", at: [25.2647, 55.2924] },
  "abu-dhabi": { key: "abu-dhabi", name: "Abu Dhabi city", short: "Abu Dhabi", kind: "city", emirate: "Abu Dhabi", at: [24.4538, 54.3774] },
  sharjah: { key: "sharjah", name: "Sharjah", short: "Sharjah", kind: "city", emirate: "Sharjah", at: [25.3462, 55.4211] },
  ajman: { key: "ajman", name: "Ajman", short: "Ajman", kind: "city", emirate: "Ajman", at: [25.3937, 55.4451] },
  "al-ain": { key: "al-ain", name: "Al Ain", short: "Al Ain", kind: "city", emirate: "Abu Dhabi", at: [24.2249, 55.7452] },
  rak: { key: "rak", name: "Ras Al Khaimah", short: "Ras Al Khaimah", kind: "city", emirate: "Ras Al Khaimah", at: [25.7738, 55.9382] },
  fujairah: { key: "fujairah", name: "Fujairah", short: "Fujairah", kind: "city", emirate: "Fujairah", at: [25.1245, 56.3355] },
  uaq: { key: "uaq", name: "Umm Al Quwain", short: "Umm Al Quwain", kind: "city", emirate: "Umm Al Quwain", at: [25.552, 55.5475] },
  hatta: { key: "hatta", name: "Hatta", short: "Hatta", kind: "city", emirate: "Dubai", at: [24.7976, 56.1206] },
  "yas-island": { key: "yas-island", name: "Yas Island", short: "Yas Island", kind: "area", emirate: "Abu Dhabi", at: [24.4911, 54.5986], aliases: ["Yas Island, Abu Dhabi"] },
  saadiyat: { key: "saadiyat", name: "Saadiyat Island", short: "Saadiyat", kind: "area", emirate: "Abu Dhabi", at: [24.5457, 54.4353], aliases: ["Saadiyat Island, Abu Dhabi"] },
  "al-reem": { key: "al-reem", name: "Al Reem Island", short: "Al Reem Island", kind: "area", emirate: "Abu Dhabi", area: "al-reem-island" },
  deira: { key: "deira", name: "Deira", short: "Deira", kind: "area", emirate: "Dubai", area: "deira" },
  "al-nahda": { key: "al-nahda", name: "Al Nahda, Dubai", short: "Al Nahda", kind: "area", emirate: "Dubai", area: "al-nahda-dubai" },
  "bur-dubai": { key: "bur-dubai", name: "Bur Dubai", short: "Bur Dubai", kind: "area", emirate: "Dubai", area: "bur-dubai" },
  karama: { key: "karama", name: "Al Karama", short: "Karama", kind: "area", emirate: "Dubai", area: "al-karama" },
  "international-city": { key: "international-city", name: "International City", short: "International City", kind: "area", emirate: "Dubai", area: "international-city" },
  downtown: { key: "downtown", name: "Downtown Dubai", short: "Downtown Dubai", kind: "area", emirate: "Dubai", area: "downtown-dubai" },
  "business-bay": { key: "business-bay", name: "Business Bay", short: "Business Bay", kind: "area", emirate: "Dubai", area: "business-bay" },
  "al-barsha": { key: "al-barsha", name: "Al Barsha", short: "Al Barsha", kind: "area", emirate: "Dubai", area: "al-barsha-1" },
  jvc: { key: "jvc", name: "Jumeirah Village Circle (JVC)", short: "JVC", kind: "area", emirate: "Dubai", area: "jvc", aliases: ["Jumeirah Village Circle"] },
  jlt: { key: "jlt", name: "Jumeirah Lakes Towers (JLT)", short: "JLT", kind: "area", emirate: "Dubai", area: "jlt", aliases: ["Jumeirah Lakes Towers", "Jumeirah Lake Towers"] },
  marina: { key: "marina", name: "Dubai Marina", short: "Dubai Marina", kind: "area", emirate: "Dubai", area: "dubai-marina" },
  palm: { key: "palm", name: "Palm Jumeirah", short: "Palm Jumeirah", kind: "area", emirate: "Dubai", area: "palm-jumeirah" },
  // Places people ride to outside Dubai. Rides only: no `area`, so no empty housing pages.
  "al-marjan-island": { key: "al-marjan-island", name: "Al Marjan Island, Ras Al Khaimah", short: "Al Marjan Island", kind: "area", emirate: "Ras Al Khaimah", at: [25.6811, 55.7433], lat: 25.6811, lng: 55.7433 },
  "al-hamra-rak": { key: "al-hamra-rak", name: "Al Hamra Village, Ras Al Khaimah", short: "Al Hamra Village", kind: "area", emirate: "Ras Al Khaimah", at: [25.6905, 55.779], lat: 25.6905, lng: 55.779 },
  "mina-al-arab": { key: "mina-al-arab", name: "Mina Al Arab, Ras Al Khaimah", short: "Mina Al Arab", kind: "area", emirate: "Ras Al Khaimah", at: [25.7203, 55.8353], lat: 25.7203, lng: 55.8353 },
  "al-nakheel-rak": { key: "al-nakheel-rak", name: "Al Nakheel, Ras Al Khaimah", short: "Al Nakheel", kind: "area", emirate: "Ras Al Khaimah", at: [25.7933, 55.9671], lat: 25.7933, lng: 55.9671 },
  "jebel-jais": { key: "jebel-jais", name: "Jebel Jais, Ras Al Khaimah", short: "Jebel Jais", kind: "area", emirate: "Ras Al Khaimah", at: [25.9472, 56.1404], lat: 25.9472, lng: 56.1404 },
  "khor-fakkan": { key: "khor-fakkan", name: "Khor Fakkan, Sharjah", short: "Khor Fakkan", kind: "area", emirate: "Sharjah", at: [25.3492, 56.3478], lat: 25.3492, lng: 56.3478 },
  "dibba": { key: "dibba", name: "Dibba, Fujairah", short: "Dibba", kind: "area", emirate: "Fujairah", at: [25.5993, 56.2843], lat: 25.5993, lng: 56.2843 },
  "kalba": { key: "kalba", name: "Kalba, Sharjah", short: "Kalba", kind: "area", emirate: "Sharjah", at: [25.0513, 56.3542], lat: 25.0513, lng: 56.3542 },
  "al-aqah": { key: "al-aqah", name: "Al Aqah, Fujairah", short: "Al Aqah", kind: "area", emirate: "Fujairah", at: [25.4974, 56.3465], lat: 25.4974, lng: 56.3465 },
  "al-jimi": { key: "al-jimi", name: "Al Jimi, Al Ain", short: "Al Jimi", kind: "area", emirate: "Abu Dhabi", at: [24.251, 55.7355], lat: 24.251, lng: 55.7355 },
  "mbz-city": { key: "mbz-city", name: "Mohammed Bin Zayed City, Abu Dhabi", short: "Mohammed Bin Zayed City", kind: "area", emirate: "Abu Dhabi", at: [24.334, 54.5536], lat: 24.334, lng: 54.5536, aliases: ["MBZ City"] },
  "al-raha-beach": { key: "al-raha-beach", name: "Al Raha Beach, Abu Dhabi", short: "Al Raha Beach", kind: "area", emirate: "Abu Dhabi", at: [24.4465, 54.5902], lat: 24.4465, lng: 54.5902 },
  "abu-dhabi-corniche": { key: "abu-dhabi-corniche", name: "Abu Dhabi Corniche", short: "Abu Dhabi Corniche", kind: "area", emirate: "Abu Dhabi", at: [24.4844, 54.3485], lat: 24.4844, lng: 54.3485 },
  // DXB terminals: people search "terminal 3 to marina", and each terminal has its own meeting point and airlines.
  "dxb-t1": { key: "dxb-t1", slug: "dxb-terminal-1", name: "Dubai Airport Terminal 1 (DXB T1)", short: "DXB Terminal 1", kind: "airport", emirate: "Dubai", lat: 25.2486, lng: 55.3523, aliases: ["DXB T1", "Dubai Airport Terminal 1"] },
  "dxb-t2": { key: "dxb-t2", slug: "dxb-terminal-2", name: "Dubai Airport Terminal 2 (DXB T2)", short: "DXB Terminal 2", kind: "airport", emirate: "Dubai", lat: 25.264, lng: 55.375, aliases: ["DXB T2", "Dubai Airport Terminal 2"] },
  "dxb-t3": { key: "dxb-t3", slug: "dxb-terminal-3", name: "Dubai Airport Terminal 3 (DXB T3, Emirates)", short: "DXB Terminal 3", kind: "airport", emirate: "Dubai", lat: 25.2441, lng: 55.364, aliases: ["DXB T3", "Dubai Airport Terminal 3"] },
};

/** Airport coordinates for generated routes. */
const AIRPORT_AT: Record<string, [number, number]> = { dxb: [25.2532, 55.3657], dwc: [24.8963, 55.1614], auh: [24.433, 54.6511], shj: [25.3286, 55.5172], rkt: [25.613, 55.9404], fjr: [25.1127, 56.3337], aan: [24.2608, 55.6138] };
for (const [k, [lat, lng]] of Object.entries(AIRPORT_AT)) Object.assign(PLACES[k]!, { lat, lng });
for (const [k, p] of Object.entries(AIRPORT_PINS)) PLACES[k]!.at = [p.lat, p.lng];

/* ---------- Every Stayshay area becomes a pick-up / drop-off point ---------- */

type CoreArea = { slug: string; name: string; emirate: string; lat: number; lng: number; nearMetro: string | null };
const CORE_AREAS = areasJson as CoreArea[];
/** Areas that already have a hand-made place (keep their URLs). */
const PLACE_OF_AREA = new Map(Object.values(PLACES).filter((p) => p.area).map((p) => [p.area!, p]));
const shortName = (n: string) => n.replace(/\s*\(.*?\)\s*/g, " ").trim();
for (const a of CORE_AREAS) {
  const known = PLACE_OF_AREA.get(a.slug);
  if (known) {
    Object.assign(known, { lat: a.lat, lng: a.lng, metro: a.nearMetro });
    continue;
  }
  if (PLACES[a.slug]) continue;
  // "Al Nahda" exists in Dubai and Sharjah: keep the emirate when the short name is already taken.
  const short = Object.values(PLACES).some((x) => x.short === shortName(a.name)) ? `${shortName(a.name)} (${a.emirate})` : shortName(a.name);
  PLACES[a.slug] = { key: a.slug, name: a.emirate === "Dubai" || a.name.includes(a.emirate) ? a.name : `${a.name}, ${a.emirate}`, short, kind: "area", emirate: a.emirate as Place["emirate"], area: a.slug, metro: a.nearMetro, lat: a.lat, lng: a.lng };
}
/** Every area place (hand-made and generated) with coordinates. */
export const AREA_PLACES: Place[] = Object.values(PLACES).filter((p) => p.kind === "area" && p.area && p.lat != null);
export const PLACE_BY_AREA = new Map(AREA_PLACES.map((p) => [p.area!, p]));

/** Road distance estimate: straight line × 1.3, and drive time from it. */
export function roadKm(a: Place, b: Place): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat! - a.lat!);
  const dLng = toRad(b.lng! - a.lng!);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat!)) * Math.cos(toRad(b.lat!)) * Math.sin(dLng / 2) ** 2;
  return Math.max(5, Math.round(2 * R * Math.asin(Math.sqrt(h)) * 1.3));
}
export const driveMinutes = (km: number) => Math.max(10, Math.round((km <= 60 ? 10 + km * 0.8 : 15 + km * 0.6) / 5) * 5);

export type Vehicle = "sedan" | "suv" | "van" | "luxury";
export const VEHICLES: { key: Vehicle; name: string; seats: string; bags: string; examples: string; mult: number }[] = [
  { key: "sedan", name: "Sedan", seats: "Up to 3", bags: "2 large bags", examples: "Toyota Camry or similar", mult: 1 },
  { key: "suv", name: "SUV", seats: "Up to 4", bags: "4 large bags", examples: "Nissan Patrol / Kia Sorento or similar", mult: 1.4 },
  { key: "van", name: "Van (7 seats)", seats: "Up to 7", bags: "6 large bags", examples: "Toyota Innova / Hiace or similar", mult: 1.65 },
  { key: "luxury", name: "Luxury", seats: "Up to 3", bags: "2 large bags", examples: "Mercedes E or S class or similar", mult: 2.6 },
];

/**
 * Sedan fare from road distance, rounded up to AED 10. Minimum AED 200 (airport pick-up includes 60 min waiting,
 * Salik and parking). Set 14 Dec 2026 by the founder: Dubai Airport to Al Ain is AED 450 in a sedan, and every
 * other route is scaled from the same per-km rate. 20 Dec 2026: the founder raised the floor to AED 200 and asked
 * that pages show "starting from" prices, never an exact fare (the exact price is confirmed on WhatsApp).
 */
export const PRICE_FLOOR = 200;
const RATE = { base: 80, perKm: 2.65, min: PRICE_FLOOR };
/** Fixed sedan prices that override the formula, keyed "from>to" (place keys). */
const FIXED: Record<string, number> = { "dxb>al-ain": 450, "dubai>al-ain": 450, "al-ain>dxb": 450, "al-ain>dubai": 450 };
export function fare(km: number, v: Vehicle = "sedan", key?: string): number {
  const sedan = (key && FIXED[key]) || Math.max(RATE.min, RATE.base + RATE.perKm * km);
  const m = VEHICLES.find((x) => x.key === v)?.mult ?? 1;
  return Math.max(PRICE_FLOOR, Math.ceil((sedan * m) / 10) * 10);
}
/** How every public page shows a ride price: a starting price, never an exact fare. */
export const fromAed = (n: number) => `from AED ${Math.max(PRICE_FLOOR, n).toLocaleString("en-US")}`;
export const startingAed = (n: number) => `Starting from AED ${Math.max(PRICE_FLOOR, n).toLocaleString("en-US")}`;
/** schema.org price for a starting price (minPrice, so engines don't read it as the exact fare). */
export const fromOffer = (name: string, n: number, extra: Record<string, unknown> = {}) => ({
  "@type": "Offer",
  name,
  priceCurrency: "AED",
  priceSpecification: { "@type": "PriceSpecification", minPrice: Math.max(PRICE_FLOOR, n), priceCurrency: "AED" },
  ...extra,
});
/** The fare of a route (uses the fixed price when the founder set one). */
export const routeFare = (r: { from: { key: string }; to: { key: string }; km: number }, v: Vehicle = "sedan") => fare(r.km, v, `${r.from.key}>${r.to.key}`);

export interface Route {
  slug: string;
  from: Place;
  to: Place;
  km: number;
  minutes: number;
}

// [from, to, km, minutes]
const RAW: [string, string, number, number][] = [
  // Dubai International (DXB)
  ["dxb", "deira", 7, 15], ["dxb", "al-nahda", 8, 15], ["dxb", "bur-dubai", 11, 20], ["dxb", "karama", 10, 18], ["dxb", "international-city", 15, 20],
  ["dxb", "downtown", 16, 22], ["dxb", "business-bay", 17, 22], ["dxb", "al-barsha", 29, 30], ["dxb", "jvc", 34, 35], ["dxb", "jlt", 36, 35],
  ["dxb", "marina", 38, 40], ["dxb", "palm", 37, 40], ["dxb", "sharjah", 18, 25], ["dxb", "ajman", 32, 35], ["dxb", "uaq", 55, 45],
  ["dxb", "rak", 105, 75], ["dxb", "fujairah", 125, 90], ["dxb", "hatta", 125, 85], ["dxb", "abu-dhabi", 150, 100], ["dxb", "al-ain", 140, 95],
  ["dxb", "yas-island", 125, 85],
  // Al Maktoum (DWC)
  ["dwc", "marina", 32, 30], ["dwc", "jlt", 30, 28], ["dwc", "jvc", 28, 28], ["dwc", "downtown", 52, 40], ["dwc", "deira", 62, 50],
  ["dwc", "abu-dhabi", 110, 75], ["dwc", "sharjah", 75, 60],
  // Abu Dhabi (AUH)
  ["auh", "abu-dhabi", 30, 30], ["auh", "yas-island", 12, 15], ["auh", "saadiyat", 27, 25], ["auh", "al-reem", 32, 30], ["auh", "al-ain", 165, 105],
  ["auh", "dubai", 140, 95], ["auh", "marina", 120, 80], ["auh", "jlt", 118, 80], ["auh", "downtown", 145, 95], ["auh", "deira", 160, 105],
  ["auh", "sharjah", 180, 120],
  // Sharjah (SHJ)
  ["shj", "sharjah", 13, 20], ["shj", "deira", 22, 30], ["shj", "al-nahda", 16, 25], ["shj", "bur-dubai", 28, 35], ["shj", "marina", 58, 55],
  ["shj", "ajman", 20, 25], ["shj", "abu-dhabi", 175, 120],
  // City to city
  ["dubai", "abu-dhabi", 140, 95], ["abu-dhabi", "dubai", 140, 95], ["dubai", "sharjah", 25, 30], ["sharjah", "dubai", 25, 30], ["dubai", "ajman", 35, 40],
  ["dubai", "al-ain", 130, 90], ["dubai", "rak", 110, 75], ["dubai", "fujairah", 125, 90], ["dubai", "hatta", 130, 85], ["dubai", "uaq", 60, 45],
  ["abu-dhabi", "al-ain", 160, 100], ["abu-dhabi", "sharjah", 170, 115], ["sharjah", "abu-dhabi", 170, 115], ["dubai", "yas-island", 120, 80],
  // Ras Al Khaimah (RKT), Fujairah (FJR), Al Ain (AAN) and the other emirates: measured on our own road map, Dec 2026
  ["rkt", "rak", 24, 30], ["rkt", "al-marjan-island", 44, 50], ["rkt", "al-hamra-rak", 34, 40], ["rkt", "mina-al-arab", 28, 35], ["rkt", "al-nakheel-rak", 24, 25], ["rkt", "jebel-jais", 59, 65], ["rkt", "uaq", 75, 65], ["rkt", "ajman", 86, 70], ["rkt", "sharjah", 88, 70], ["rkt", "dubai", 106, 85], ["rkt", "deira", 102, 80], ["rkt", "downtown", 113, 90], ["rkt", "marina", 133, 105], ["rkt", "dxb", 101, 80], ["rkt", "abu-dhabi", 250, 180], ["rkt", "fujairah", 89, 80],
  ["fjr", "fujairah", 2, 10], ["fjr", "khor-fakkan", 30, 30], ["fjr", "kalba", 12, 15], ["fjr", "dibba", 70, 65], ["fjr", "al-aqah", 48, 50], ["fjr", "dubai", 120, 95], ["fjr", "sharjah", 107, 80], ["fjr", "ajman", 114, 90], ["fjr", "rak", 111, 105], ["fjr", "abu-dhabi", 263, 190],
  ["aan", "al-ain", 19, 25], ["aan", "al-jimi", 18, 30], ["aan", "dubai", 145, 115], ["aan", "downtown", 141, 110], ["aan", "marina", 156, 125], ["aan", "abu-dhabi", 149, 115], ["aan", "sharjah", 159, 120],
  ["dxb", "al-marjan-island", 78, 75], ["dxb", "al-hamra-rak", 74, 70], ["dxb", "mina-al-arab", 95, 75], ["dxb", "jebel-jais", 139, 120], ["dxb", "khor-fakkan", 125, 105], ["dxb", "dibba", 135, 110], ["dxb", "kalba", 131, 105], ["dxb", "al-aqah", 144, 125], ["dxb", "saadiyat", 144, 105], ["dxb", "mbz-city", 146, 105], ["dxb", "al-raha-beach", 127, 90], ["dxb", "abu-dhabi-corniche", 154, 110],
  ["shj", "rak", 82, 60], ["shj", "al-marjan-island", 73, 65], ["shj", "uaq", 38, 40], ["shj", "fujairah", 95, 80], ["shj", "khor-fakkan", 99, 85], ["shj", "dibba", 109, 90], ["shj", "kalba", 105, 90], ["shj", "al-ain", 150, 110], ["shj", "dubai", 31, 30], ["shj", "downtown", 39, 35], ["shj", "jlt", 59, 50],
  ["auh", "mbz-city", 32, 35], ["auh", "al-raha-beach", 10, 15], ["auh", "abu-dhabi-corniche", 39, 40], ["auh", "ajman", 149, 115], ["auh", "rak", 219, 160], ["auh", "fujairah", 244, 180],
  ["dwc", "ajman", 87, 75], ["dwc", "rak", 152, 120], ["dwc", "fujairah", 176, 140], ["dwc", "al-ain", 153, 120], ["dwc", "yas-island", 88, 80],
  ["dubai", "al-marjan-island", 81, 80], ["dubai", "jebel-jais", 144, 125], ["dubai", "khor-fakkan", 128, 110], ["dubai", "dibba", 138, 115], ["dubai", "al-aqah", 147, 130],
  ["abu-dhabi", "rak", 243, 175], ["abu-dhabi", "fujairah", 269, 195], ["abu-dhabi", "ajman", 173, 130],
  ["sharjah", "rak", 81, 65], ["sharjah", "fujairah", 105, 85], ["sharjah", "ajman", 10, 15],
  ["rak", "dubai", 102, 90], ["rak", "sharjah", 83, 70], ["rak", "abu-dhabi", 246, 180],
  ["fujairah", "dubai", 119, 95], ["fujairah", "sharjah", 106, 80], ["fujairah", "abu-dhabi", 262, 185],
  ["al-ain", "dubai", 136, 100], ["al-ain", "abu-dhabi", 157, 115],
  ["ajman", "dubai", 28, 35],
  ["uaq", "dubai", 49, 50],
];

/** Busiest areas for terminal pages (where newcomers move first). */
const TERMINAL_AREAS = ["deira", "al-rigga", "al-nahda-dubai", "al-qusais", "bur-dubai", "al-karama", "al-satwa", "international-city", "dso", "downtown-dubai", "business-bay", "al-barsha-1", "al-barsha-heights", "al-quoz", "jvc", "jlt", "dubai-marina", "discovery-gardens", "al-nahda-sharjah", "mirdif"];
const serves: Record<string, (p: Place) => boolean> = {
  dxb: () => true,
  dwc: (p) => p.emirate === "Dubai" || p.emirate === "Abu Dhabi",
  shj: (p) => p.emirate === "Sharjah" || p.emirate === "Ajman" || (p.emirate === "Dubai" && p.lng! > 55.3),
  auh: (p) => p.emirate === "Abu Dhabi" || (p.emirate === "Dubai" && p.lng! < 55.22),
};
const rawSeen = new Set(RAW.map(([f, t]) => `${f}>${t}`));
const GEN: [string, string, number, number][] = [];
const addPair = (air: Place, p: Place, back: boolean) => {
  const km = roadKm(air, p);
  const m = driveMinutes(km);
  for (const [f, t] of back ? [[air.key, p.key], [p.key, air.key]] : [[air.key, p.key]]) {
    if (rawSeen.has(`${f}>${t}`)) continue;
    rawSeen.add(`${f}>${t}`);
    GEN.push([f, t, km, m]);
  }
};
for (const air of ["dxb", "dwc", "shj", "auh"]) for (const p of AREA_PLACES) if (serves[air]!(p)) addPair(PLACES[air]!, p, true);
for (const t of ["dxb-t1", "dxb-t2", "dxb-t3"]) for (const a of TERMINAL_AREAS) { const p = PLACE_BY_AREA.get(a); if (p) addPair(PLACES[t]!, p, true); }

const slugOf = (p: Place) => p.slug ?? (p.kind === "airport" ? `${p.key}-airport` : p.key);

const FORWARD: Route[] = [...RAW, ...GEN].map(([f, t, km, minutes]) => {
  const from = PLACES[f]!;
  const to = PLACES[t]!;
  return { slug: `${slugOf(from)}-to-${slugOf(to)}`, from, to, km, minutes };
});
/** Every airport pick-up also exists as a drop-off ("Dubai Marina to DXB"), the other half of the searches. */
const seen = new Set<string>();
for (const r of FORWARD.splice(0)) if (!seen.has(r.slug)) (seen.add(r.slug), FORWARD.push(r));
const RETURNS: Route[] = FORWARD.filter((r) => r.from.kind === "airport")
  .map((r) => ({ slug: `${slugOf(r.to)}-to-${slugOf(r.from)}`, from: r.to, to: r.from, km: r.km, minutes: r.minutes }))
  .filter((r) => !seen.has(r.slug));
export const ROUTES: Route[] = [...FORWARD, ...RETURNS];
export const ROUTE_BY_SLUG = new Map(ROUTES.map((r) => [r.slug, r]));

const PLACE_BY_NAME = new Map(Object.values(PLACES).flatMap((p) => [p.name, p.short, ...(p.aliases ?? [])].map((n): [string, Place] => [n.toLowerCase(), p])));
/** A place exactly as the booking form names it ("Dubai Marina", "Dubai International Airport (DXB)"). */
export const placeByName = (name: string) => PLACE_BY_NAME.get(name.trim().toLowerCase());
/** The point a trip to or from this place is measured from. */
export const pointOf = (p: Place): { lat: number; lng: number } | null => (p.at ? { lat: p.at[0], lng: p.at[1] } : p.lat != null && p.lng != null ? { lat: p.lat, lng: p.lng } : null);
/** What a page hands its booking form: the place id and its point, so the price never depends on matching a name. */
export function spotFor(p: Place): Pin & { ok: true } {
  const at = pointOf(p);
  if (!at) throw new Error(`Place without coordinates: ${p.key}`);
  return { id: p.key, name: p.name, ...at, ok: true };
}
/** Names offered as suggestions in the booking forms. */
export const PLACE_NAMES = Object.values(PLACES).map((p) => p.name);

/**
 * The fare for two typed places, or undefined when we don't know both exactly. The form and the server both use this,
 * so an edited address never keeps another route's price and the browser never decides what a card is charged.
 */
export function quoteFare(from: string, to: string, v: Vehicle = "sedan"): number | undefined {
  const a = placeByName(from);
  const b = placeByName(to);
  if (!a || !b || a.key === b.key) return undefined;
  const r = ROUTES.find((x) => x.from.key === a.key && x.to.key === b.key);
  if (r) return routeFare(r, v);
  if (a.lat == null || b.lat == null) return undefined;
  return fare(roadKm(a, b), v, `${a.key}>${b.key}`);
}

/** A shared seat, monthly: about AED 400 + 6/km, the range widening with distance. */
export function commuteRange(km: number): [number, number] {
  const to50 = (n: number) => Math.round(n / 50) * 50;
  const low = Math.max(450, to50(400 + 6 * km));
  return [low, to50(low + 250 + 3 * km)];
}

export const routeTitle = (r: Route) => `${r.from.short} to ${r.to.short}`;
export const isAirport = (r: Route) => r.from.kind === "airport" || r.to.kind === "airport";

export function routeH1(r: Route): string {
  if (r.from.kind === "airport") return `${r.from.short} to ${r.to.short} transfer by private car`;
  if (r.to.kind === "airport") return `${r.from.short} to ${r.to.short} drop-off by private car`;
  return `${r.from.short} to ${r.to.short} car service with a private driver`;
}

export function routeAnswer(r: Route): string {
  const p = routeFare(r);
  const air = r.from.kind === "airport";
  return `A private ${air ? "airport pick-up" : "car"} from ${r.from.name} to ${r.to.name} takes about ${r.minutes} minutes (${r.km} km). Fares start from AED ${p} for a sedan, and we confirm the final price on WhatsApp before you travel.${air ? " Your driver tracks the flight and waits at arrivals with a name sign." : ""}`;
}

export const ROUTE_GROUPS: { title: string; pick: (r: Route) => boolean }[] = [
  { title: "Dubai Airport (DXB) transfers", pick: (r) => r.from.key === "dxb" },
  { title: "DXB by terminal (T1, T2, T3)", pick: (r) => r.from.key.startsWith("dxb-t") },
  { title: "Abu Dhabi Airport (AUH) transfers", pick: (r) => r.from.key === "auh" },
  { title: "Al Maktoum Airport (DWC) transfers", pick: (r) => r.from.key === "dwc" },
  { title: "Sharjah Airport (SHJ) transfers", pick: (r) => r.from.key === "shj" },
  { title: "Ras Al Khaimah Airport (RKT) transfers", pick: (r) => r.from.key === "rkt" },
  { title: "Fujairah Airport (FJR) transfers", pick: (r) => r.from.key === "fjr" },
  { title: "Al Ain Airport (AAN) transfers", pick: (r) => r.from.key === "aan" },
  { title: "To the airport (drop-off)", pick: (r) => r.to.kind === "airport" && !r.to.key.startsWith("dxb-t") },
  { title: "To DXB Terminal 1, 2 or 3", pick: (r) => r.to.key.startsWith("dxb-t") },
  { title: "City to city", pick: (r) => r.from.kind !== "airport" && r.to.kind !== "airport" },
];

export function relatedRoutes(r: Route, n = 8): Route[] {
  // Ties go round from this route, so the same first eight do not take every link.
  const at = ROUTES.indexOf(r);
  return [...ROUTES.slice(at + 1), ...ROUTES.slice(0, Math.max(0, at))]
    .map((x) => ({ x, s: (x.from.key === r.from.key ? 0 : 2) + (x.to.key === r.to.key ? 0 : 1) + (x.to.emirate === r.to.emirate ? 0 : 1) }))
    .sort((a, b) => a.s - b.s)
    .slice(0, n)
    .map((v) => v.x);
}

export const RIDE_FAQ: [string, string][] = [
  ["Is the price on the page final?", "It is a starting estimate. We confirm the final price on WhatsApp before you book, with Salik tolls and airport parking included."],
  ["What if my flight is late?", "Your driver tracks the flight number and adjusts. Waiting time at arrivals is included for 60 minutes after landing."],
  ["How do I pay?", "Pay the driver in cash or by card, or get a secure card payment link on WhatsApp before the ride."],
  ["Can I book for tonight?", "Usually yes. Send the request and we confirm a car within minutes when one is free. For early-morning airport runs, book the day before."],
  ["Do you have child seats?", "Yes, on request at no extra charge. Mention the child's age in the note."],
  ["Can I cancel?", "Free cancellation up to 6 hours before pick-up. Tell us on WhatsApp."],
];

/* ---------------- Car rental ---------------- */

export interface Rental {
  slug: string;
  name: string;
  h1: string;
  title: string;
  description: string;
  answer: string;
  /** Typical market price line shown on the page (an estimate, confirmed with the quote). */
  priceLine: string;
  city: string;
  period: "day" | "week" | "month" | "driver";
  points: string[];
  keywords: string[];
  photo: string;
}

const CAR_PHOTO = "/visuals/pickdrop.webp";

export const RENTALS: Rental[] = [
  { slug: "monthly-transport-dubai", name: "Monthly transport to work in Dubai", h1: "Monthly transport in Dubai: daily pick-up and drop to work", title: "Monthly transport Dubai: daily office pick & drop from AED 450", description: "Daily pick-up from your building to work and back, paid monthly. Shared van seats or a private car, Dubai, Sharjah and Ajman. Get a monthly price on WhatsApp.", answer: "Monthly transport is a fixed seat in a van or car that picks you up at the same time every working day and brings you home. A shared seat usually starts from AED 450 a month depending on distance; a private car route costs more. Tell us your building, your office and your hours and we send a monthly price.", priceLine: "Starting from AED 450 / month for a shared seat", city: "Dubai", period: "month", points: ["Same driver, same time every day", "Shared van seat or private car", "Paid monthly, no car to own", "Pairs with your room: live near your route"], keywords: ["monthly transport dubai", "pick and drop service dubai monthly", "office transport dubai", "monthly car lift dubai"], photo: "/visuals/gen/office-commute.webp" },
  { slug: "sharjah-to-dubai-monthly-transport", name: "Sharjah to Dubai monthly transport", h1: "Sharjah to Dubai daily transport, paid monthly", title: "Sharjah to Dubai monthly pick & drop from AED 550", description: "Daily commute from Sharjah or Ajman to your office in Dubai and back, one monthly payment. Shared van or private car. Quotes on WhatsApp.", answer: "Living in Sharjah and working in Dubai is the most common commute in the UAE. A shared seat from Al Nahda, Al Taawun or Al Majaz to Deira, Bur Dubai or Business Bay usually starts from AED 550 a month. Send your pick-up area, office and hours for a price.", priceLine: "Starting from AED 550 / month for a shared seat", city: "Sharjah", period: "month", points: ["Morning pick-up, evening drop", "Avoid parking and Salik costs", "Shared van seat or private car", "One monthly payment"], keywords: ["sharjah to dubai monthly transport", "sharjah to dubai pick and drop", "car lift sharjah to dubai"], photo: "/visuals/gen/office-commute.webp" },
  { slug: "monthly-car-rental-dubai", name: "Monthly car rental in Dubai", h1: "Monthly car rental in Dubai: no deposit options, insurance included", title: "Monthly car rental Dubai from AED 1,100: insurance included", description: "Rent a car monthly in Dubai with insurance and maintenance included. Sedans, SUVs and 7-seaters, delivered to your door. Get quotes on WhatsApp in minutes.", answer: "Monthly rental is usually the cheapest way to have a car in Dubai if you can't buy yet. An economy car (Nissan Sunny, Toyota Yaris or similar) typically starts from AED 1,100 a month and a mid sedan from AED 2,000 with insurance and servicing included. Most plans include about 4,500 km a month. Tell us the car, start date and your area and we send you quotes from licensed rental companies.", priceLine: "Starting from AED 1,100 / month for economy", city: "Dubai", period: "month", points: ["Insurance and maintenance included", "Delivered to your building", "Low or no deposit options", "Swap the car if it breaks down"], keywords: ["monthly car rental dubai", "cheap monthly car rental dubai", "car rental dubai monthly no deposit"], photo: CAR_PHOTO },
  { slug: "cheap-car-rental-dubai", name: "Cheap car rental in Dubai", h1: "Cheap car rental in Dubai by the day, week or month", title: "Cheap car rental in Dubai: daily, weekly, monthly", description: "Budget car rental in Dubai from AED 200 a day. Compare quotes from licensed companies on WhatsApp. Delivery to your door.", answer: "Budget cars (Nissan Sunny, Toyota Yaris or similar) start from AED 200 a day, from AED 450 a week, or from AED 1,100 a month. Send your dates and we reply with the best live quotes.", priceLine: "Starting from AED 200 / day", city: "Dubai", period: "day", points: ["Economy cars from licensed companies", "Daily, weekly and monthly", "Free delivery in most areas", "Clear deposit and mileage terms"], keywords: ["cheap car rental dubai", "car rental dubai daily", "budget car hire dubai"], photo: CAR_PHOTO },
  { slug: "weekly-car-rental-dubai", name: "Weekly car rental in Dubai", h1: "Weekly car rental in Dubai: delivered and insured", title: "Weekly car rental Dubai from AED 450", description: "Rent a car for a week in Dubai. Economy, SUV and 7-seater, insurance included, delivered to you. Quotes on WhatsApp.", answer: "A week's rental usually starts from AED 450 for an economy car and AED 900+ for an SUV. Tell us the dates and pick-up point and we confirm a car the same day.", priceLine: "Starting from AED 450 / week for economy", city: "Dubai", period: "week", points: ["Insurance included", "Pick-up at the airport or your building", "Unlimited or high-mileage options", "Same-day delivery"], keywords: ["weekly car rental dubai", "car hire one week dubai"], photo: CAR_PHOTO },
  { slug: "car-rental-with-driver-dubai", name: "Car with driver in Dubai", h1: "Car with driver in Dubai: hourly, daily or monthly chauffeur", title: "Car with driver Dubai: hourly, full day, monthly", description: "Hire a car with a driver in Dubai by the hour, the day or the month. Office runs, shopping, viewings, family days out. Price on WhatsApp.", answer: "A car with a driver usually starts from AED 200 an hour (minimum 3–4 hours) or from AED 450 for a full day in a sedan. Monthly office and school routes are quoted per route.", priceLine: "Starting from AED 450 / full day (sedan)", city: "Dubai", period: "driver", points: ["Hourly, half day and full day", "Monthly office or school route", "Airport and city to city", "Professional licensed drivers"], keywords: ["car with driver dubai", "chauffeur service dubai", "hire driver dubai per hour"], photo: CAR_PHOTO },
  { slug: "suv-rental-dubai", name: "SUV rental in Dubai", h1: "SUV rental in Dubai: family SUVs and 4x4s", title: "SUV rental Dubai: daily, weekly, monthly", description: "Rent an SUV or 4x4 in Dubai for family trips, desert drives or a month. Delivered to you, insurance included.", answer: "Mid-size SUVs usually start from AED 300 a day or from AED 3,000 a month; big 4x4s cost more. Send the dates and we send quotes.", priceLine: "Starting from AED 300 / day", city: "Dubai", period: "day", points: ["Family SUVs and 4x4s", "Child seats on request", "Delivered to your door", "Insurance included"], keywords: ["suv rental dubai", "4x4 rental dubai", "rent suv dubai monthly"], photo: CAR_PHOTO },
  { slug: "7-seater-van-rental-dubai", name: "7-seater and van rental", h1: "7-seater and van rental in Dubai, with or without driver", title: "7-seater car and van rental in Dubai", description: "Rent a 7-seater or a van in Dubai for families, groups and moving day. With or without a driver.", answer: "A 7-seater (Toyota Innova or similar) usually rents for from AED 200 a day. With a driver, groups and families get one price per trip or per day.", priceLine: "Starting from AED 350 / day", city: "Dubai", period: "day", points: ["7 seats and big boot", "With or without a driver", "Airport group pick-ups", "Moving day vans"], keywords: ["7 seater rental dubai", "van rental dubai", "van with driver dubai"], photo: CAR_PHOTO },
  { slug: "car-rental-dubai-airport", name: "Car rental at Dubai Airport", h1: "Car rental at Dubai Airport (DXB): collect when you land", title: "Car rental at Dubai Airport DXB", description: "Rent a car and collect it at Dubai International Airport when you land. Or take a private transfer to your room. Quotes on WhatsApp.", answer: "Book before you fly and the car is waiting at DXB arrivals. If you don't drive yet in the UAE, take a private transfer to your room instead.", priceLine: "Starting from AED 200 / day", city: "Dubai", period: "day", points: ["Meet at arrivals", "Daily, weekly, monthly", "Return anywhere in Dubai", "Or a private transfer"], keywords: ["car rental dubai airport", "dxb car hire", "rent a car dubai airport"], photo: CAR_PHOTO },
  { slug: "car-rental-abu-dhabi", name: "Car rental in Abu Dhabi", h1: "Car rental in Abu Dhabi: daily, weekly and monthly", title: "Car rental Abu Dhabi: daily, weekly, monthly quotes", description: "Rent a car in Abu Dhabi or at Abu Dhabi Airport (AUH). Economy to SUV, delivered, insurance included.", answer: "Economy cars in Abu Dhabi start from AED 200 a day or from AED 1,600 a month. We send live quotes from licensed companies.", priceLine: "Starting from AED 200 / day", city: "Abu Dhabi", period: "day", points: ["Collect at AUH or your building", "Daily, weekly, monthly", "Drive to Dubai allowed", "Insurance included"], keywords: ["car rental abu dhabi", "monthly car rental abu dhabi", "auh airport car hire"], photo: CAR_PHOTO },
  { slug: "car-rental-sharjah", name: "Car rental in Sharjah", h1: "Car rental in Sharjah: cheap daily and monthly cars", title: "Car rental Sharjah: daily and monthly", description: "Cheap car rental in Sharjah and Sharjah Airport. Daily, weekly and monthly, delivered to you.", answer: "Sharjah rentals are often a little cheaper than Dubai: economy cars from AED 200 a day or from AED 1,100 a month.", priceLine: "Starting from AED 200 / day", city: "Sharjah", period: "day", points: ["Delivered in Sharjah and Ajman", "Daily, weekly, monthly", "Drive in Dubai allowed", "Insurance included"], keywords: ["car rental sharjah", "monthly car rental sharjah", "cheap car hire sharjah"], photo: CAR_PHOTO },
  { slug: "car-rental-ras-al-khaimah", name: "Car rental in Ras Al Khaimah", h1: "Car rental in Ras Al Khaimah: by the day, week or month", title: "Car rental Ras Al Khaimah: daily, weekly and monthly", description: "Rent a car in Ras Al Khaimah by the day, week or month. Send your dates and we ask rental companies for a price, with deposit and kilometres in writing.", answer: "Al Marjan Island, Jebel Jais and the old town are far apart and buses are few, so most visitors want a car. Send your dates, the kind of car and where you want it. We ask rental companies and reply with the price, the deposit and the kilometres included.", priceLine: "Your quote comes next, once we know your dates", city: "Ras Al Khaimah", period: "day", points: ["Daily, weekly and monthly", "Ask for delivery in Ras Al Khaimah or at RAK Airport (RKT)", "Deposit and kilometres in writing", "Or a car with a driver"], keywords: ["car rental ras al khaimah", "rent a car ras al khaimah", "monthly car rental ras al khaimah"], photo: CAR_PHOTO },
  { slug: "car-rental-al-ain", name: "Car rental in Al Ain", h1: "Car rental in Al Ain: by the day, week or month", title: "Car rental Al Ain: daily, weekly and monthly", description: "Rent a car in Al Ain by the day, week or month. Send your dates and we ask rental companies for a price, with deposit and kilometres in writing.", answer: "Jebel Hafeet, the oasis and the zoo are spread across the city, so a car saves waiting between them. Send your dates, the kind of car and where you want it. We ask rental companies and reply with the price, the deposit and the kilometres included.", priceLine: "Your quote comes next, once we know your dates", city: "Al Ain", period: "day", points: ["Daily, weekly and monthly", "Ask for delivery in Al Ain or at Al Ain Airport (AAN)", "Deposit and kilometres in writing", "Or a car with a driver"], keywords: ["car rental al ain", "rent a car al ain", "monthly car rental al ain"], photo: CAR_PHOTO },
  { slug: "car-rental-fujairah", name: "Car rental in Fujairah", h1: "Car rental in Fujairah: by the day, week or month", title: "Car rental Fujairah: daily, weekly and monthly", description: "Rent a car in Fujairah by the day, week or month. Send your dates and we ask rental companies for a price, with deposit and kilometres in writing.", answer: "The beaches at Al Aqah and Dibba are 45 to 65 minutes from Fujairah city, so most weekend visitors want a car. Send your dates, the kind of car and where you want it. We ask rental companies and reply with the price, the deposit and the kilometres included.", priceLine: "Your quote comes next, once we know your dates", city: "Fujairah", period: "day", points: ["Daily, weekly and monthly", "Ask for delivery in Fujairah or at Fujairah Airport (FJR)", "Deposit and kilometres in writing", "Or a car with a driver"], keywords: ["car rental fujairah", "rent a car fujairah", "monthly car rental fujairah"], photo: CAR_PHOTO },
  { slug: "car-rental-ajman", name: "Car rental in Ajman", h1: "Car rental in Ajman: by the day, week or month", title: "Car rental Ajman: daily, weekly and monthly", description: "Rent a car in Ajman by the day, week or month. Send your dates and we ask rental companies for a price, with deposit and kilometres in writing.", answer: "A car makes sense if you cross into Sharjah or Dubai several times a week. For one daily commute, compare it with a monthly car lift first. Send your dates, the kind of car and where you want it. We ask rental companies and reply with the price, the deposit and the kilometres included.", priceLine: "Your quote comes next, once we know your dates", city: "Ajman", period: "day", points: ["Daily, weekly and monthly", "Ask for delivery in Ajman or at Sharjah Airport (SHJ)", "Deposit and kilometres in writing", "Or a car with a driver"], keywords: ["car rental ajman", "rent a car ajman", "monthly car rental ajman"], photo: CAR_PHOTO },
  { slug: "luxury-car-rental-dubai", name: "Luxury car rental in Dubai", h1: "Luxury car rental in Dubai: Mercedes, BMW, Range Rover", title: "Luxury car rental Dubai", description: "Rent a luxury car in Dubai by the day or week, or book a chauffeur in a Mercedes S class. Quotes on WhatsApp.", answer: "On our list a BMW 530Li is AED 600 a day, a Range Rover Sport AED 1,400 and a Mercedes S 500 AED 1,200, before VAT. Chauffeur service is quoted per trip or per day.", priceLine: "Starting from AED 600 / day", city: "Dubai", period: "day", points: ["Mercedes, BMW, Range Rover", "With or without a chauffeur", "Delivered to your hotel or home", "Insurance included"], keywords: ["luxury car rental dubai", "rent mercedes dubai", "chauffeur s class dubai"], photo: CAR_PHOTO },
  { slug: "ajman-to-dubai-monthly-transport", name: "Ajman to Dubai monthly transport", h1: "Ajman to Dubai daily pick & drop, one monthly price", title: "Ajman to Dubai monthly transport & car lift from AED 650", description: "Daily commute from Ajman to Dubai and back in a shared van or private car. One monthly payment, same driver every day. Quotes on WhatsApp.", answer: "Ajman is where many Dubai workers live to save rent, and the commute is the catch. A shared seat from Ajman (Al Nuaimiya, Al Rashidiya, Al Jurf) to Deira, Bur Dubai, Al Quoz or Business Bay usually starts from AED 650 a month. Send your building, office and hours for a price.", priceLine: "Starting from AED 650 / month for a shared seat", city: "Ajman", period: "month", points: ["Morning pick-up, evening drop", "Skip the Ittihad Road taxi bill", "Shared van seat or private car", "One monthly payment"], keywords: ["ajman to dubai monthly transport", "car lift ajman to dubai", "ajman to dubai pick and drop"], photo: "/visuals/gen/office-commute.webp" },
  { slug: "dubai-to-abu-dhabi-car-lift", name: "Car lift Dubai to Abu Dhabi", h1: "Car lift from Dubai to Abu Dhabi, paid monthly", title: "Car lift Dubai to Abu Dhabi: monthly pick & drop", description: "Live in Dubai, work in Abu Dhabi? Send your areas and hours for a shared seat or a private car. Your quote comes next, on WhatsApp.", answer: "The drive is about 140 km each way, so leaving early matters more than on any other commute. Send your pick-up area, your office area (the island, Mussafah, Yas or Khalifa City) and your hours. We look for a shared seat first and quote a private car if there is none.", priceLine: "Your quote comes next, once we know your route and hours", city: "Dubai", period: "month", points: ["Shared seat or private car", "Every working day, or only your office days", "Door pick-up on request", "One monthly payment"], keywords: ["car lift dubai to abu dhabi", "dubai to abu dhabi car lift", "dubai to abu dhabi monthly transport", "dubai to abu dhabi pick and drop"], photo: "/visuals/rides/abudhabi.webp" },
  { slug: "abu-dhabi-to-dubai-monthly-transport", name: "Abu Dhabi to Dubai daily commute", h1: "Abu Dhabi to Dubai daily commute, paid monthly", title: "Abu Dhabi to Dubai monthly transport & car lift", description: "Daily or weekly commute between Abu Dhabi and Dubai in a shared van or private car. One monthly payment. Quotes on WhatsApp.", answer: "The Abu Dhabi–Dubai commute is about 140 km each way, so most people share. A shared seat usually starts from AED 1,500 a month depending on the pick-up area and office; a private car is quoted per route. Send your areas, days and hours for a price.", priceLine: "Starting from AED 1,500 / month for a shared seat", city: "Abu Dhabi", period: "month", points: ["Long-distance shared vans", "Weekday or weekly-return options", "No fuel, tolls or tired driving", "One monthly payment"], keywords: ["abu dhabi to dubai daily transport", "car lift abu dhabi to dubai", "abu dhabi dubai commute monthly"], photo: "/visuals/gen/office-commute.webp" },
  { slug: "ladies-car-lift-dubai", name: "Ladies car lift in Dubai", h1: "Ladies car lift in Dubai and Sharjah: safe daily transport, paid monthly", title: "Ladies car lift Dubai & Sharjah: monthly pick & drop", description: "Women-only shared transport to work in Dubai and Sharjah, or a private car. Same driver every day, one monthly payment. Quotes on WhatsApp.", answer: "A ladies car lift is a shared ride for women only, or a private car, that picks you up at the same time each working day. Prices are similar to a normal shared seat, from AED 500 a month depending on distance. Tell us your building, office and hours.", priceLine: "Starting from AED 500 / month", city: "Dubai", period: "month", points: ["Women-only shared rides on request", "Same driver every day", "Driver details before the first ride", "One monthly payment"], keywords: ["ladies car lift dubai", "ladies pick and drop dubai", "car lift for ladies sharjah to dubai"], photo: "/visuals/gen/office-commute.webp" },
  { slug: "school-transport-dubai", name: "Private school transport in Dubai", h1: "Private school pick-up and drop in Dubai, paid monthly", title: "Private school transport Dubai: monthly pick & drop", description: "A private car or shared van for school runs in Dubai and Sharjah. Same driver every day, paid monthly or by term. Quotes on WhatsApp.", answer: "When the school bus doesn't fit your timings or area, a private school run takes your children door to door. A shared route usually starts from AED 700 a month; a private car more. Tell us home, school, timings and the children's ages.", priceLine: "Starting from AED 700 / month shared", city: "Dubai", period: "month", points: ["Door-to-door, same driver", "Child seats for younger kids", "Morning and afternoon runs", "Monthly or per term"], keywords: ["school transport dubai private", "school pick and drop dubai", "private school bus alternative dubai"], photo: "/visuals/gen/office-commute.webp" },
  { slug: "car-rental-no-deposit-dubai", name: "Car rental with no deposit in Dubai", h1: "Car rental in Dubai with low or no deposit", title: "No deposit car rental Dubai: low-deposit daily & monthly cars", description: "Rent a car in Dubai with no or low security deposit. Economy and SUV, daily and monthly, delivered. Live quotes on WhatsApp.", answer: "Most Dubai rental companies hold AED 1,000–1,500 on a credit card, which is hard when you've just arrived. Some licensed companies offer low or zero-deposit plans, usually with a small daily or monthly fee instead. Tell us the car and dates and we send only the no or low-deposit quotes.", priceLine: "Economy from AED 200 / day, low or no deposit", city: "Dubai", period: "day", points: ["Zero or low deposit options", "Debit card or cash options on some plans", "Insurance included", "Delivered to your building"], keywords: ["car rental dubai no deposit", "rent a car without deposit dubai", "monthly car rental no deposit dubai"], photo: "/visuals/pickdrop.webp" },
  { slug: "monthly-car-rental-sharjah", name: "Monthly car rental in Sharjah", h1: "Monthly car rental in Sharjah: cheap cars, insurance included", title: "Monthly car rental Sharjah from AED 1,100", description: "Rent a car monthly in Sharjah and Ajman, insurance and service included, delivered to you. Drive to Dubai allowed. Quotes on WhatsApp.", answer: "Monthly rental in Sharjah is often a little cheaper than in Dubai: an economy car typically starts from AED 1,100 a month with insurance and servicing. Send your area, the car and start date for live quotes.", priceLine: "Starting from AED 1,100 / month", city: "Sharjah", period: "month", points: ["Insurance and servicing included", "Delivered in Sharjah and Ajman", "Drive to Dubai allowed", "Low-deposit options"], keywords: ["monthly car rental sharjah", "cheap monthly car rental sharjah", "car rent sharjah monthly"], photo: "/visuals/pickdrop.webp" },
  { slug: "monthly-car-rental-abu-dhabi", name: "Monthly car rental in Abu Dhabi", h1: "Monthly car rental in Abu Dhabi: economy to SUV", title: "Monthly car rental Abu Dhabi from AED 1,600", description: "Rent a car monthly in Abu Dhabi with insurance and servicing included, delivered to you. Quotes from licensed companies on WhatsApp.", answer: "A small sedan in Abu Dhabi typically starts from AED 1,600 a month, SUVs from AED 3,000. Tell us your area, the car and the start date.", priceLine: "Starting from AED 1,600 / month", city: "Abu Dhabi", period: "month", points: ["Insurance and servicing included", "Delivered in Abu Dhabi city, Yas, Reem", "Drive to Dubai allowed", "Swap if it breaks down"], keywords: ["monthly car rental abu dhabi", "cheap car rental abu dhabi monthly"], photo: "/visuals/pickdrop.webp" },
  { slug: "chauffeur-service-dubai", name: "Chauffeur service in Dubai", h1: "Chauffeur service in Dubai: Mercedes S class, V class and SUVs", title: "Chauffeur service Dubai: S class by the hour or day", description: "Book a professional chauffeur in Dubai in a Mercedes E, S or V class by the hour, day or trip. Airport arrivals, meetings, weddings. Price on WhatsApp.", answer: "A chauffeur in a Mercedes E class usually starts from AED 200 an hour and an S class from AED 250 an hour, with a minimum of a few hours; airport arrivals are priced per trip. Tell us the date, the plan for the day and the car you want.", priceLine: "Starting from AED 200 / hour", city: "Dubai", period: "driver", points: ["Suited, licensed chauffeurs", "Mercedes E, S and V class", "Meet & greet at DXB arrivals", "Hourly, daily or per trip"], keywords: ["chauffeur service dubai", "s class chauffeur dubai", "luxury chauffeur dubai hourly", "vip airport transfer dubai"], photo: "/visuals/ride-airport.webp" },
  { slug: "rolls-royce-rental-dubai", name: "Rolls-Royce rental in Dubai", h1: "Rolls-Royce rental in Dubai: Cullinan, Ghost and Phantom", title: "Rolls-Royce rental Dubai: self-drive or with chauffeur", description: "Rent a Rolls-Royce Cullinan, Ghost or Phantom in Dubai by the day, or book one with a chauffeur for a wedding or arrival. Quotes on WhatsApp.", answer: "A Rolls-Royce Ghost is AED 2,800 a day on our list and a Cullinan Black Badge AED 3,600, before VAT, to drive yourself. With a chauffeur the whole trip is quoted. Tell us the model, date and whether you want to drive.", priceLine: "Starting from AED 2,800 / day", city: "Dubai", period: "day", points: ["Cullinan, Ghost, Phantom, Spectre", "Self-drive or chauffeur", "Delivered to your hotel or villa", "Weddings and VIP arrivals"], keywords: ["rolls royce rental dubai", "rent rolls royce dubai with driver", "rolls royce cullinan rent dubai"], photo: "/visuals/ride-airport.webp" },
  { slug: "lamborghini-rental-dubai", name: "Lamborghini rental in Dubai", h1: "Lamborghini rental in Dubai: Urus, Huracán and Revuelto", title: "Lamborghini rental Dubai: Urus & Huracán by the day", description: "Rent a Lamborghini Urus or Huracán in Dubai by the day or the week, delivered to your hotel. Exact deposit and mileage in your quote. WhatsApp for prices.", answer: "A Lamborghini Urus S is AED 3,000 a day on our list and a Huracán EVO Spyder AED 3,100, before VAT. Pick the car and the days and the page shows your total.", priceLine: "Starting from AED 3,000 / day", city: "Dubai", period: "day", points: ["Urus, Huracán and more", "Delivered to your hotel", "Deposit and mileage in writing", "Minimum age usually 25"], keywords: ["lamborghini rental dubai", "rent lamborghini urus dubai", "lamborghini huracan rent dubai price"], photo: "/visuals/gen/office-commute.webp" },
  { slug: "ferrari-rental-dubai", name: "Ferrari rental in Dubai", h1: "Ferrari rental in Dubai: Roma, F8, 296 and SF90", title: "Ferrari rental Dubai", description: "Rent a Ferrari in Dubai by the day or week. See the day rate and your total at once.", answer: "The lowest Ferrari price on our list is the Roma at AED 3,000 a day, before VAT. Pick the car and the days and the page shows your total.", priceLine: "Starting from AED 3,000 / day", city: "Dubai", period: "day", points: ["Day rates for every model", "Your total before you book", "Delivered to your hotel", "Self-drive or with a driver"], keywords: ["ferrari rental dubai", "rent ferrari dubai", "ferrari rental dubai price per day", "ferrari f8 rent dubai"], photo: "/visuals/cars/ferrari-f8-tributo.webp" },
  { slug: "mclaren-rental-dubai", name: "McLaren rental in Dubai", h1: "McLaren rental in Dubai: Artura, 720S and 750S", title: "McLaren rental Dubai", description: "Rent a McLaren in Dubai by the day or week. See the day rate and your total at once.", answer: "The lowest McLaren price on our list is the Artura Spider at AED 3,400 a day, before VAT. Pick the car and the days and the page shows your total.", priceLine: "Starting from AED 3,400 / day", city: "Dubai", period: "day", points: ["Day rates for every model", "Your total before you book", "Delivered to your hotel", "Self-drive or with a driver"], keywords: ["mclaren rental dubai", "rent mclaren dubai", "mclaren 720s rental dubai"], photo: "/visuals/cars/mclaren-720s-spider.webp" },
  { slug: "porsche-rental-dubai", name: "Porsche rental in Dubai", h1: "Porsche rental in Dubai: 911, Panamera and Cayenne", title: "Porsche rental Dubai", description: "Rent a Porsche in Dubai by the day or week. See the day rate and your total at once.", answer: "The lowest Porsche price on our list is the Cayenne at AED 1,200 a day, before VAT. Pick the car and the days and the page shows your total.", priceLine: "Starting from AED 1,200 / day", city: "Dubai", period: "day", points: ["Day rates for every model", "Your total before you book", "Delivered to your hotel", "Self-drive or with a driver"], keywords: ["porsche rental dubai", "rent porsche dubai", "porsche 911 rental dubai"], photo: "/visuals/cars/porsche-911-turbo-s.webp" },
  { slug: "bentley-rental-dubai", name: "Bentley rental in Dubai", h1: "Bentley rental in Dubai: Bentayga and Continental GTC", title: "Bentley rental Dubai", description: "Rent a Bentley in Dubai by the day or week. See the day rate and your total at once.", answer: "The lowest Bentley price on our list is the Bentayga at AED 2,400 a day, before VAT. Pick the car and the days and the page shows your total.", priceLine: "Starting from AED 2,400 / day", city: "Dubai", period: "day", points: ["Day rates for every model", "Your total before you book", "Delivered to your hotel", "Self-drive or with a driver"], keywords: ["bentley rental dubai", "rent bentley dubai", "bentley convertible rental dubai"], photo: "/visuals/cars/bentley-continental-gtc.webp" },
  { slug: "g-class-rental-dubai", name: "Mercedes G-Class rental in Dubai", h1: "Mercedes G-Class (G 63) rental in Dubai", title: "G-Class rental Dubai: G 63 by the day or week", description: "Rent a Mercedes G 63 in Dubai, self-drive or with a driver, delivered to you. Quotes with exact deposit and mileage on WhatsApp.", answer: "A Mercedes-AMG G 63 is AED 1,600 a day on our list, before VAT. Pick the days and the page shows your total.", priceLine: "Starting from AED 1,600 / day", city: "Dubai", period: "day", points: ["G 63 AMG", "Daily, weekly, monthly", "With or without driver", "Delivered to you"], keywords: ["g class rental dubai", "rent g63 dubai", "mercedes g wagon rental dubai price"], photo: "/visuals/gen/office-commute.webp" },
  { slug: "range-rover-rental-dubai", name: "Range Rover rental in Dubai", h1: "Range Rover rental in Dubai: Sport, Vogue and Velar", title: "Range Rover rental Dubai: daily, weekly, monthly", description: "Rent a Range Rover Sport, Vogue or Velar in Dubai, delivered and insured. Monthly deals available. Quotes on WhatsApp.", answer: "A Range Rover Sport P530 is AED 1,400 a day on our list, before VAT. Pick the days and the page shows your total.", priceLine: "Starting from AED 1,400 / day", city: "Dubai", period: "day", points: ["Sport, Vogue, Velar", "Monthly luxury SUV deals", "Insurance included", "Delivered to you"], keywords: ["range rover rental dubai", "rent range rover sport dubai", "luxury suv rental dubai monthly"], photo: "/visuals/gen/office-commute.webp" },
  { slug: "wedding-car-rental-dubai", name: "Wedding car rental in Dubai", h1: "Wedding car rental in Dubai with chauffeur", title: "Wedding car Dubai: Rolls-Royce, S class & classic cars with chauffeur", description: "Book a wedding car with a chauffeur in Dubai: Rolls-Royce, Mercedes S class, Maybach or a white SUV convoy. Price on WhatsApp.", answer: "A chauffeur-driven wedding car in Dubai is usually booked for 3–5 hours, from AED 1,500 for an S class and more for a Rolls-Royce. Tell us the date, venues and the car you dream of.", priceLine: "Starting from AED 1,500 per event", city: "Dubai", period: "driver", points: ["Rolls-Royce, Maybach, S class", "Suited chauffeur", "Ribbons and flowers on request", "Convoy for the family"], keywords: ["wedding car rental dubai", "rolls royce wedding car dubai", "bridal car dubai chauffeur"], photo: "/visuals/ride-airport.webp" },
];
export const RENTAL_BY_SLUG = new Map(RENTALS.map((r) => [r.slug, r]));

export const RENTAL_FAQ: [string, string][] = [
  ["What do I need to rent a car in the UAE?", "A valid UAE driving licence, or for visitors an international driving permit or a licence from an accepted country, plus your passport or Emirates ID and a credit card for the deposit."],
  ["Is there a deposit?", "Usually AED 1,000–1,500 held on a card and released after the rental, minus any fines or Salik tolls. Some monthly offers have low or no deposit."],
  ["Who is the rental company?", "Licensed UAE rental companies we work with. You get the company name, the car and the full terms before you pay."],
  ["Are tolls and fines included?", "Salik tolls and traffic fines are charged at cost after the rental, as with every UAE rental company."],
];
