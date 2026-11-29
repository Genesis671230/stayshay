import { BRAND, whatsappLink } from "@stayshay/core/src/client.ts";

/** Stayshay's main WhatsApp line. Inquiries route through it until listers get verified numbers. */
export const STAYSHAY_WHATSAPP = (process.env.NEXT_PUBLIC_STAYSHAY_WHATSAPP || BRAND.whatsapp).replace(/\D/g, "");

export const hasWhatsapp = STAYSHAY_WHATSAPP.length >= 10;

/**
 * Team lines. Each area team answers its own neighbourhoods; everything else goes to the main line.
 * Add a third line here (with its areas) and every listing in those areas switches to it.
 */
export const WHATSAPP_LINES: { number: string; display: string; label: string; areas: string[] }[] = [
  {
    number: "971529950190",
    display: "+971 52 995 0190",
    label: "BurJuman, Al Nahda & Al Barsha",
    areas: ["bur-dubai", "al-mankhool", "al-nahda-dubai", "al-nahda-sharjah", "al-barsha-1", "al-barsha-heights", "al-barsha-south-arjan"],
  },
  { number: STAYSHAY_WHATSAPP, display: BRAND.whatsappDisplay, label: "All other areas", areas: [] },
];

/** The WhatsApp number that handles an area (main line when the area has no team line). */
export function whatsappFor(areaSlug?: string | null): string {
  const line = areaSlug ? WHATSAPP_LINES.find((l) => l.areas.includes(areaSlug)) : undefined;
  return line?.number ?? STAYSHAY_WHATSAPP;
}

export function stayshayWhatsapp(text: string, areaSlug?: string | null): string {
  const n = whatsappFor(areaSlug);
  return n.length >= 10 ? whatsappLink(n, text) : `https://wa.me/?text=${encodeURIComponent(text)}`;
}
