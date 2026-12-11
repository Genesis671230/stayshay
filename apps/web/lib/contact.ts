import { BRAND, whatsappLink } from "@stayshay/core/src/client.ts";

/** Stayshay's main WhatsApp line. Inquiries route through it until listers get verified numbers. */
export const STAYSHAY_WHATSAPP = (process.env.NEXT_PUBLIC_STAYSHAY_WHATSAPP || BRAND.whatsapp).replace(/\D/g, "");

export const hasWhatsapp = STAYSHAY_WHATSAPP.length >= 10;

/**
 * Team lines. Each area team answers its own neighbourhoods; everything else goes to the main line.
 * A line matches an area by its slug in `areas`, or by `match` (for areas added later, e.g. from imports).
 */
type Line = { number: string; display: string; label: string; areas: string[]; match?: RegExp };

// Bur Dubai side of the Creek and everything south and west of it, down to Marina, JLT and Dubai South.
const SOUTH_OF_CREEK =
  /bur-dubai|mankhool|raffa|fahidi|karama|oud-metha|umm-hurair|jaddaf|satwa|jumeirah|jafiliya|hudaiba|al-wasl|al-safa|zabeel|trade-cent|difc|downtown|business-bay|al-quoz|barsha|tecom|internet-city|media-city|knowledge|sufouh|greens|palm|umm-suqeim|al-manara|dubai-hills|meydan|marina|jlt|jbr|jvc|jvt|sports-city|motor-city|arjan|discovery-gardens|furjan|jebel-ali|dubai-south|dubailand|production-city|impz|damac-hills|al-khail|city-walk/;

/** One line for every area since 2026-12-12: Patricia, +971 56 264 9262. Keep the table so area teams can return. */
export const WHATSAPP_LINES: Line[] = [{ number: STAYSHAY_WHATSAPP, display: BRAND.whatsappDisplay, label: "All areas", areas: [], match: SOUTH_OF_CREEK }];

/** The WhatsApp number that handles an area (main line when the area has no team line). */
export function whatsappFor(areaSlug?: string | null): string {
  if (!areaSlug) return STAYSHAY_WHATSAPP;
  const line = WHATSAPP_LINES.find((l) => l.areas.includes(areaSlug) || (l.match && !/sharjah|ajman/.test(areaSlug) && l.match.test(areaSlug)));
  return line?.number ?? STAYSHAY_WHATSAPP;
}

export function stayshayWhatsapp(text: string, areaSlug?: string | null): string {
  const n = whatsappFor(areaSlug);
  return n.length >= 10 ? whatsappLink(n, text) : `https://wa.me/?text=${encodeURIComponent(text)}`;
}
