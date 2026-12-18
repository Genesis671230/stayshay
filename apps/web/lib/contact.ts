import { BRAND, whatsappLink } from "@stayshay/core/src/client.ts";

/**
 * WhatsApp routing (founder, 2026-12-19):
 * - Homes (SS listings, HB ref listings, buy listings, area pages, home searches) are shared across five agents.
 *   Each listing always goes to the same agent (a stable hash of its ref), so a renter keeps one contact.
 *   The lead agent carries a double share and also takes every general home inquiry that has no listing or area.
 * - Rides and cars: 050 259 8096.
 * - Home services and care (salon, massage, spa, cleaning, repairs, interiors): 055 312 0046.
 */
type Agent = { number: string; display: string; weight: number; lead?: boolean };

export const HOME_AGENTS: Agent[] = [
  { number: "971543797054", display: "+971 54 379 7054", weight: 1 },
  { number: "971527212472", display: "+971 52 721 2472", weight: 1 },
  { number: "971589882110", display: "+971 58 988 2110", weight: 1 },
  { number: "971545566952", display: "+971 54 556 6952", weight: 1 },
  { number: "971507082411", display: "+971 50 708 2411", weight: 2, lead: true },
];

export const LEAD_AGENT = HOME_AGENTS.find((a) => a.lead)!;
export const RIDES_LINE = { number: "971502598096", display: "+971 50 259 8096" };
export const CARE_LINE = { number: "971553120046", display: "+971 55 312 0046" };

/** Main line for general questions: the lead home agent (BRAND.whatsapp), unless the env overrides it. */
export const STAYSHAY_WHATSAPP = (process.env.NEXT_PUBLIC_STAYSHAY_WHATSAPP || BRAND.whatsapp).replace(/\D/g, "");

export const hasWhatsapp = STAYSHAY_WHATSAPP.length >= 10;

/** Footer / contact lists: one row per line. */
export const WHATSAPP_LINES: { number: string; display: string; label: string }[] = [
  { number: LEAD_AGENT.number, display: LEAD_AGENT.display, label: "Homes" },
  { number: RIDES_LINE.number, display: RIDES_LINE.display, label: "Rides & cars" },
  { number: CARE_LINE.number, display: CARE_LINE.display, label: "Home services & care" },
];

/** FNV-1a: small, stable and identical on server and client, so a listing never flips between agents. */
function hash(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

const TOTAL_WEIGHT = HOME_AGENTS.reduce((a, b) => a + b.weight, 0);

/** The home agent for a key (listing ref like SS1008 / HB123, or an area slug). No key: the lead agent. */
export function homeAgentFor(key?: string | null): Agent {
  if (!key) return LEAD_AGENT;
  let n = hash(key.trim().toUpperCase()) % TOTAL_WEIGHT;
  for (const a of HOME_AGENTS) {
    if (n < a.weight) return a;
    n -= a.weight;
  }
  return LEAD_AGENT;
}

export type WaRoute = "home" | "rides" | "care";
/** Where a WhatsApp link should go. A plain string is treated as an area slug (homes). */
export type WaTarget = string | null | undefined | { listing?: string | null; area?: string | null; line?: WaRoute };

/** The WhatsApp number (digits) for a target. */
export function whatsappFor(target?: WaTarget): string {
  if (target && typeof target === "object") {
    if (target.line === "rides") return RIDES_LINE.number;
    if (target.line === "care") return CARE_LINE.number;
    if (target.listing) return homeAgentFor(target.listing).number;
    if (target.area) return homeAgentFor(target.area).number;
    return STAYSHAY_WHATSAPP;
  }
  return target ? homeAgentFor(target).number : STAYSHAY_WHATSAPP;
}

export function displayFor(number: string): string {
  return [...HOME_AGENTS, RIDES_LINE, CARE_LINE].find((l) => l.number === number)?.display ?? `+${number}`;
}

export function stayshayWhatsapp(text: string, target?: WaTarget): string {
  const n = whatsappFor(target);
  return n.length >= 10 ? whatsappLink(n, text) : `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export const ridesWhatsapp = (text: string) => stayshayWhatsapp(text, { line: "rides" });
export const careWhatsapp = (text: string) => stayshayWhatsapp(text, { line: "care" });
