import { TYPE_SLUG, type ListingType } from "@stayshay/core/src/client.ts";
import { STATION_BY_SLUG } from "./collections";

/**
 * What a visitor wanted, read from the page they were on: the place type and the area. Used to tag every
 * page view, WhatsApp tap and form lead so the admin can see conversion per intent ("studio · al-quoz").
 */

export type Intent = { type: string; area?: string };

const TYPE_FROM_SLUG = new Map(Object.entries(TYPE_SLUG).map(([t, s]) => [s, t as ListingType]));

export function intentOf(rawPath: string, listing?: (id: string) => { type: string; areaSlug: string } | undefined): Intent {
  const [path, query = ""] = rawPath.split("?");
  const seg = path.split("/").filter(Boolean);
  const q = new URLSearchParams(query);
  switch (seg[0]) {
    case undefined:
      return { type: "home" };
    case "rent": {
      const type = TYPE_FROM_SLUG.get(seg[1] ?? "") ?? "any";
      return { type, area: seg[2] };
    }
    case "areas":
      return { type: "any", area: seg[1] };
    case "metro": {
      const s = seg[1] ? STATION_BY_SLUG.get(seg[1]) : undefined;
      return { type: "any", area: s ? `metro:${s.slug}` : undefined };
    }
    case "listing": {
      const l = seg[1] && listing?.(seg[1].toUpperCase());
      return l ? { type: l.type, area: l.areaSlug } : { type: "listing" };
    }
    case "search":
      return { type: q.get("type") ?? "any", area: q.get("area") ?? undefined };
    case "transfers":
    case "car-rental":
      return { type: "ride", area: seg[1] };
    case "buy":
    case "own-a-studio":
      return { type: "buy" };
    case "services":
      return { type: "service", area: seg[1] };
    case "roommates":
    case "swipe":
      return { type: "roommate" };
    case "landlords":
    case "list":
    case "advertise":
      return { type: "owner" };
    case "move":
      return { type: "move", area: seg[1] };
    case "blog":
      return { type: "guide", area: seg[1] };
    default:
      return { type: seg[0] };
  }
}

export const intentLabel = (i: Intent) => (i.area ? `${i.type} · ${i.area}` : i.type);

/** For leads, what they asked for beats the page they were on. */
export function leadIntent(kind: string, data: Record<string, unknown>, page: string): Intent {
  const types = Array.isArray(data.types) ? (data.types as string[]) : [];
  const areas = Array.isArray(data.areaSlugs) ? (data.areaSlugs as string[]) : typeof data.areaSlug === "string" ? [data.areaSlug] : [];
  if (kind === "ride") return { type: "ride", area: String(data.mode === "rental" ? data.what ?? "" : `${data.from ?? ""} → ${data.to ?? ""}`).slice(0, 60) || undefined };
  if (kind === "service") return { type: "service", area: typeof data.area === "string" ? data.area.slice(0, 60) : undefined };
  if (kind === "supplier") return { type: "supplier", area: typeof data.city === "string" && data.city ? data.city : undefined };
  if (kind === "owner") return { type: "owner", area: areas[0] };
  if (kind === "buyer" || kind === "sale") return { type: "buy" };
  if (kind === "family") return { type: "family", area: areas[0] };
  if (types.length || areas.length) return { type: types[0] ?? "any", area: areas[0] };
  return intentOf(page);
}
