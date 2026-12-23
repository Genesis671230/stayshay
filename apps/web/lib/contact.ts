import { BRAND, whatsappLink } from "@stayshay/core/src/client.ts";

/**
 * WhatsApp routing (founder, 2026-12-21): ONE number for everything (homes, buying, selling, rides, care):
 * +971 50 259 8096. The founder answers it and adds people to the "Stayshay Dubai" WhatsApp group.
 * The per-agent split of 2026-12-19 is retired; the helpers below are kept so callers don't change.
 */
type Agent = { number: string; display: string; weight: number; lead?: boolean };

const ONE = { number: "971502598096", display: "+971 50 259 8096" };

export const HOME_AGENTS: Agent[] = [{ ...ONE, weight: 1, lead: true }];

export const LEAD_AGENT = HOME_AGENTS[0];
export const RIDES_LINE = ONE;
export const CARE_LINE = ONE;

/** Main line (BRAND.whatsapp), unless the env overrides it. */
export const STAYSHAY_WHATSAPP = (process.env.NEXT_PUBLIC_STAYSHAY_WHATSAPP || BRAND.whatsapp).replace(/\D/g, "");

export const hasWhatsapp = STAYSHAY_WHATSAPP.length >= 10;

/** Footer / contact lists: one row. */
export const WHATSAPP_LINES: { number: string; display: string; label: string }[] = [{ number: ONE.number, display: ONE.display, label: "WhatsApp" }];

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
