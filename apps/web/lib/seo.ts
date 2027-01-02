import { SHARED_HOUSING_FAQ, leaseFaq } from "./market-facts";
import { AREAS, AREA_BY_SLUG, BRAND, TYPE_LABEL, TYPE_LABEL_PLURAL, TYPE_SLUG, freshDate, type Area, type Listing, type ListingType } from "@stayshay/core";

/** Search results show about 158 characters: end at a full sentence when one fits, else at a whole word. */
export function clip(text: string, max = 158): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const stop = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("? "));
  if (stop >= 120) return cut.slice(0, stop + 1);
  return `${cut.slice(0, cut.lastIndexOf(" ", max - 2)).replace(/[\s,;:(–-]+$/, "")}…`;
}

/** Canonical origin for links, sitemaps, JSON-LD, the MCP server and llms.txt. */
export const SITE = (process.env.PUBLIC_BASE_URL || `https://${BRAND.domain}`).replace(/\/$/, "");

export const GA_ID = process.env.NEXT_PUBLIC_GA_ID || "G-12X8446CFV";

/** Kinds of place with their own landing pages (/rent/bed-space, /rent/bed-space/deira …). */
export const RENT_TYPES: ListingType[] = ["bed_space", "partition", "room", "studio"];
export const TYPE_BY_SLUG = new Map(RENT_TYPES.map((t) => [TYPE_SLUG[t], t]));

/** Search phrases people actually type, per kind of place. Used in titles, intros and FAQ. */
export const TYPE_KEYWORDS: Record<ListingType, string[]> = {
  bed_space: ["bed space", "bedspace", "sharing bed space", "cheap bed space", "executive bed space"],
  partition: ["partition", "partition room", "partition for couples", "master partition", "cheap partition"],
  room: ["room for rent", "private room", "sharing room", "master room", "monthly room"],
  studio: ["studio for rent", "monthly studio", "cheap studio apartment", "furnished studio", "studio flat"],
  roommate: ["roommate", "flatmate"],
};

export const listingUrl = (l: Pick<Listing, "id">) => `${SITE}/listing/${l.id.toLowerCase()}`;
export const rentPath = (type: ListingType, area?: string) => `/rent/${TYPE_SLUG[type]}${area ? `/${area}` : ""}`;
export const absolute = (path: string) => (/^https?:\/\//.test(path) ? path : `${SITE}${path.startsWith("/") ? "" : "/"}${path}`);

export function areaName(l: Listing): string {
  return AREA_BY_SLUG.get(l.areaSlug)?.name ?? l.areaName ?? "UAE";
}

export interface PriceStats {
  count: number;
  min: number;
  median: number;
}

export function priceStats(listings: Listing[]): PriceStats | null {
  if (!listings.length) return null;
  const p = listings.map((l) => l.priceAed).sort((a, b) => a - b);
  return { count: p.length, min: p[0], median: p[p.length >> 1] };
}

/** Areas that have live listings, busiest first, with counts per type. */
export function liveAreas(listings: Listing[]): { area: Area; count: number; types: Partial<Record<ListingType, number>> }[] {
  const m = new Map<string, { count: number; types: Partial<Record<ListingType, number>> }>();
  for (const l of listings) {
    const cur = m.get(l.areaSlug) ?? { count: 0, types: {} };
    cur.count++;
    cur.types[l.type] = (cur.types[l.type] ?? 0) + 1;
    m.set(l.areaSlug, cur);
  }
  return AREAS.filter((a) => m.has(a.slug))
    .map((a) => ({ area: a, ...m.get(a.slug)! }))
    .sort((a, b) => b.count - a.count);
}

export const typeTitle = (t: ListingType, area?: Area) =>
  `${TYPE_LABEL_PLURAL[t]} for monthly rent in ${area ? `${area.name}, ${area.emirate}` : "Dubai & UAE"}`;

export const typeNoun = (t: ListingType) => TYPE_LABEL[t].toLowerCase();

/* ---------- JSON-LD ---------- */

export function organizationLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE}/#org`,
    name: BRAND.name,
    url: SITE,
    logo: { "@type": "ImageObject", url: `${SITE}/brand/icon-512.png`, width: 512, height: 512 },
    email: BRAND.supportEmail,
    description: "Everyday living in the UAE in one place: monthly rooms, bed spaces, partitions and studios, airport pick-ups and car lifts, cars and supercars, homes to buy, and salon, care and repairs at home.",
    areaServed: ["Dubai", "Sharjah", "Abu Dhabi", "Ajman", "United Arab Emirates"],
    contactPoint: [{ "@type": "ContactPoint", telephone: `+${BRAND.whatsapp}`, contactType: "customer support", availableLanguage: ["English", "Arabic", "Hindi", "Urdu"] }],
    sameAs: Object.values(BRAND.social).filter(Boolean),
  };
}

export function websiteLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE}/#website`,
    url: SITE,
    name: BRAND.name,
    publisher: { "@id": `${SITE}/#org` },
    potentialAction: { "@type": "SearchAction", target: `${SITE}/search?q={search_term_string}`, "query-input": "required name=search_term_string" },
  };
}

export function breadcrumbLd(items: [string, string][]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: absolute(path) })),
  };
}

/** "23 December 2026", or null when we have no real date. */
export function updatedOn(l: Listing): string | null {
  return freshDate(l)?.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Dubai" }) ?? null;
}

/**
 * The home in one short paragraph. ChatGPT shows single homes as cards with rent, bills, deposit, walk to the metro and
 * the date (seen Dec 28 2026), so those facts come first and in words.
 */
export function listingSummary(l: Listing): string {
  const n = (v: number) => `AED ${v.toLocaleString("en-US")}`;
  const area = areaName(l);
  const city = AREA_BY_SLUG.get(l.areaSlug)?.emirate ?? l.city;
  const on = updatedOn(l);
  return [
    `${l.typeName ?? TYPE_LABEL[l.type]} in ${area}${city && !area.includes(city) ? `, ${city}` : ""} for ${n(l.priceAed)}${l.priceMaxAed ? ` to ${n(l.priceMaxAed)}` : ""} a month${l.billsIncluded ? ", bills included" : ""}.`,
    l.deposit ? `${n(l.deposit)} deposit.` : l.termsAsk ? "" : "No deposit.",
    l.metro ? `${l.nearMetroMinutes ? `${l.nearMetroMinutes} min walk to` : "Near"} ${l.metro.replace(/\s*metro.*$/i, "")} metro.` : "",
    l.availability ? `${l.availability}.` : "",
    on ? `Updated ${on}.` : "",
  ].filter(Boolean).join(" ");
}

export function listingLd(l: Listing) {
  const area = areaName(l);
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: l.title,
    url: listingUrl(l),
    description: `${listingSummary(l)} ${l.description}`.trim().slice(0, 600),
    image: l.photos.slice(0, 6).map(absolute),
    datePosted: l.postedAt,
    dateModified: freshDate(l)?.toISOString(),
    about: {
      "@type": l.type === "studio" ? "Apartment" : "Room",
      name: l.title,
      address: { "@type": "PostalAddress", addressLocality: area, addressRegion: AREA_BY_SLUG.get(l.areaSlug)?.emirate ?? l.city ?? "Dubai", addressCountry: "AE" },
      ...(l.lat && l.lng ? { geo: { "@type": "GeoCoordinates", latitude: l.lat, longitude: l.lng } } : {}),
      ...(l.maxCapacity ? { occupancy: { "@type": "QuantitativeValue", maxValue: l.maxCapacity } } : {}),
    },
    offers: {
      "@type": "Offer",
      price: l.priceAed,
      priceCurrency: "AED",
      availability: "https://schema.org/InStock",
      businessFunction: "http://purl.org/goodrelations/v1#LeaseOut",
      priceSpecification: { "@type": "UnitPriceSpecification", price: l.priceAed, priceCurrency: "AED", unitCode: "MON", referenceQuantity: { "@type": "QuantitativeValue", value: 1, unitCode: "MON" } },
    },
  };
}

export function itemListLd(name: string, listings: Listing[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: listings.length,
    itemListElement: listings.slice(0, 30).map((l, i) => ({ "@type": "ListItem", position: i + 1, url: listingUrl(l), name: l.title })),
  };
}

export function faqLd(faq: [string, string][]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };
}

/** FAQ for programmatic pages, answered from live numbers only. */
export function landingFaq(listings: Listing[], type?: ListingType, area?: Area): [string, string][] {
  const s = priceStats(listings);
  const where = area ? area.name : "Dubai and the UAE";
  const what = type ? TYPE_LABEL_PLURAL[type].toLowerCase() : "rooms, bed spaces, partitions and studios";
  const one = type ? typeNoun(type) : "place";
  const faq: [string, string][] = [];
  if (s)
    faq.push([
      `How much does a ${one} cost in ${where}?`,
      `Right now ${s.count} ${s.count === 1 ? "listing is" : "listings are"} live on Stayshay in ${where}, from AED ${s.min.toLocaleString("en-US")} a month, with a typical price of AED ${s.median.toLocaleString("en-US")}. Every listing shows rent, deposit, upfront cost and whether bills are included.`,
    ]);
  const bills = listings.filter((l) => l.billsIncluded).length;
  if (s) faq.push([`Are bills included?`, `${bills} of ${s.count} live ${what} in ${where} include bills (DEWA/electricity, water and usually Wi-Fi). Filter by "Bills included" to see only those.`]);
  faq.push(
    [`Can I rent ${type ? `a ${one}` : "a place"} in ${where} monthly?`, `Yes. Stayshay lists monthly ${what} with no yearly contract. Minimum stay and notice period are shown on each listing.`],
    [`How do I book a viewing?`, `Open a listing and tap Book a viewing, or message Shay, our assistant. We'll WhatsApp you to fix a time. Never pay before you've seen the place.`],
    [`Is Stayshay free for renters?`, `Searching, asking and booking a viewing are free, and Stayshay charges no commission. Reserving online is optional: bed spaces are free to reserve, partitions and rooms have an AED 200 admin fee, and studios 10% of one month's rent. The fee counts toward your first month and is refunded in full if the place isn't available.`],
  );
  if (type === "studio") faq.splice(1, 0, ...leaseFaq(area ? area.name : "Dubai", area?.slug));
  if ((type === "bed_space" || type === "partition") && (!area || area.emirate === "Dubai")) faq.push(SHARED_HOUSING_FAQ);
  if (type === "partition") faq.push([`Are partitions allowed?`, `Partitions need landlord consent and a permit, and flats must not be overcrowded. Look for the Verified badge, which shows the lister provided both.`]);
  return faq;
}

/* ---------- Click-through titles: real counts and prices, or the 24h match promise ---------- */

const NOUN: Record<ListingType, [string, string]> = {
  studio: ["Monthly studio", "monthly studios"],
  room: ["Private room", "private rooms"],
  bed_space: ["Bed space", "bed spaces"],
  partition: ["Partition", "partitions"],
  roommate: ["Roommate", "roommates"],
};

/**
 * Areas where search demand for studios and rooms is proven (Search Console, Dec 2026). Their studio and room
 * pages stay indexed even with no live listing, promising a 24h match instead of listings they don't have.
 */
export const DEMAND_AREAS = new Set(["deira", "al-qusais", "al-karama", "al-quoz", "al-quoz-4", "international-city", "dubai-silicon-oasis-dso", "business-bay", "jvc", "jumeirah-village-circle", "dubai-south", "al-barsha-1", "al-nahda-dubai"]);
export const DEMAND_TYPES = new Set<ListingType>(["studio", "room"]);

const short = (n: number) => n.toLocaleString("en-US");

/**
 * "12 monthly studios in Al Quoz from AED 1,800" when there is supply (count only from 3 up),
 * "Monthly studio in Al Quoz from AED 1,800/month" for 1–2, and "Monthly studios in Al Quoz: matched in 24h" for none.
 */
export function ctrTitle(place: string, s: PriceStats | null, type?: ListingType, plural = "rooms, bed spaces & studios"): string {
  const [one, many] = type ? NOUN[type] : ["Room", plural];
  if (!s) return `${many[0].toUpperCase()}${many.slice(1)} in ${place}: matched in 24h, 0% commission`;
  if (s.count >= 3) return `${s.count} ${many} in ${place} from AED ${short(s.min)}`;
  return `${type ? one : many[0].toUpperCase() + many.slice(1)} for rent in ${place} from AED ${short(s.min)}/month`;
}

export function ctrDescription(place: string, s: PriceStats | null, type?: ListingType): string {
  const what = type ? NOUN[type][s?.count === 1 ? 0 : 1].toLowerCase() : "rooms, bed spaces and studios";
  if (!s) return `Looking for ${what} in ${place}? Tell us your budget and move-in date and we WhatsApp you options within 24 hours. No commission, real photos, viewings this week.`;
  return `${s.count} ${what} in ${place} from AED ${short(s.min)}/month${s.count > 2 ? ` (typical AED ${short(s.median)})` : ""}. Bills and deposit shown, 0% commission.`;
}

export const placeName = (a: Area) => (a.emirate === "Dubai" ? a.name : `${a.name}, ${a.emirate}`);
