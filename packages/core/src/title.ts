import { TYPE_LABEL } from "./brand.ts";
import type { Listing } from "./types.ts";

/**
 * Titles pasted from WhatsApp or group posts ("available in al rigga solo 1200 rent…") read badly on cards.
 * Those get a clean, consistent title from the listing's own fields; titles someone wrote properly are kept.
 */
export function looksRaw(title: string): boolean {
  const t = title.trim();
  if (!t) return true;
  if (/^[a-z]/.test(t)) return true; // starts lowercase
  if (/^(available|urgent|vacant|now available|room available|bed ?space available|partition available)\b/i.test(t)) return true;
  if (/\b\d{3,}\b/.test(t) && !/AED/i.test(t)) return true; // bare prices / numbers
  if (/[\u{1F300}-\u{1FAFF}☀-➿]/u.test(t)) return true; // emoji
  if (t.length > 70) return true;
  return false;
}

export function cleanTitle(l: Pick<Listing, "title" | "type" | "gender" | "billsIncluded" | "occupancy">, areaName?: string | null): string {
  if (!looksRaw(l.title)) return l.title;
  const parts = [`${TYPE_LABEL[l.type]}${areaName ? ` in ${areaName}` : ""}`];
  if (l.occupancy === "couple") parts.push("couples");
  else if (l.gender === "female") parts.push("ladies");
  else if (l.gender === "male") parts.push("men");
  if (l.billsIncluded) parts.push("bills incl.");
  return parts.join(" · ");
}
