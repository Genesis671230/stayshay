import { XMLParser } from "fast-xml-parser";
import type { Area, ListingType } from "@stayshay/core";

const normalizeText = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, " ").trim();

/**
 * Reads the XML file agencies already make for the big portals (Property Finder style and Bayut / dubizzle style) and
 * turns each long rent into the fields we show. Sales, daily rents, offices and shops are left out.
 */
export interface FeedHome {
  ref: string;
  type: ListingType;
  title: string;
  description: string;
  areaSlug: string;
  areaName: string;
  city: string;
  building: string;
  /** Per month. A yearly rent is divided by 12 and `yearlyAed` keeps the real figure. */
  priceAed: number;
  yearlyAed: number | null;
  furnished: boolean;
  photos: string[];
}
export interface FeedResult {
  homes: FeedHome[];
  /** Every reference in the file, also the ones we could not use, so a home is never called taken by mistake. */
  refs: string[];
  skipped: { sale: number; daily: number; notHome: number; noArea: number; noPrice: number; noRef: number };
}

type Node = Record<string, unknown>;
const text = (v: unknown): string => {
  if (Array.isArray(v)) return text(v[0]);
  if (v && typeof v === "object") return text((v as Node)["#text"]);
  return v == null ? "" : String(v).replace(/<[^>]+>/g, " ").replace(/[ \t]+/g, " ").trim();
};
/** First field that has text. Names are compared without case, spaces or underscores. */
function pick(n: Node, ...names: string[]): string {
  const keys = new Map(Object.keys(n).map((k) => [k.toLowerCase().replace(/[^a-z0-9]/g, ""), k]));
  for (const x of names) {
    const k = keys.get(x);
    const t = k ? text(n[k]) : "";
    if (t) return t;
  }
  return "";
}
const num = (s: string) => Number(s.replace(/[^\d.]/g, "")) || 0;

/** Smallest place first. Exact names only: a wrong area is worse than no area. */
function areaFinder(areas: Area[]) {
  const index = new Map<string, Area>();
  for (const a of areas) for (const t of [a.name, a.slug.replace(/-/g, " "), ...a.aliases]) if (!index.has(normalizeText(t))) index.set(normalizeText(t), a);
  return (...names: string[]) => {
    for (const n of names) {
      for (const t of [n, n.replace(/\(.*?\)/g, ""), n.match(/\((.*?)\)/)?.[1] ?? ""]) {
        const hit = t && index.get(normalizeText(t));
        if (hit) return hit;
      }
    }
  };
}

function urls(v: unknown, out: string[] = []): string[] {
  if (typeof v === "string") {
    const u = v.trim();
    if (/^https?:\/\/\S+$/i.test(u)) out.push(u);
  } else if (Array.isArray(v)) v.forEach((x) => urls(x, out));
  else if (v && typeof v === "object") Object.values(v).forEach((x) => urls(x, out));
  return out;
}

const NOT_HOME = /\b(office|shop|retail|warehouse|showroom|land|plot|labou?r|factory|commercial|clinic|business cent|whole building|full floor|bulk)/i;
/** Two-letter property types some portals use for things people do not live in. */
const NOT_HOME_CODE = new Set(["of", "re", "wh", "lp", "sh", "lc", "bu", "fa", "cd", "sr", "bw", "ff", "hf"]);

export function parseFeed(xml: string, areas: Area[]): FeedResult {
  const findArea = areaFinder(areas);
  const doc = new XMLParser({ ignoreAttributes: true, parseTagValue: false, trimValues: true }).parse(xml) as Node;
  const rows: Node[] = [];
  const walk = (v: unknown) => {
    if (Array.isArray(v)) return v.forEach(walk);
    if (!v || typeof v !== "object") return;
    for (const [k, x] of Object.entries(v as Node)) {
      if (/^(property|listing|unit)$/i.test(k)) (Array.isArray(x) ? x : [x]).forEach((r) => r && typeof r === "object" && rows.push(r as Node));
      else walk(x);
    }
  };
  walk(doc);
  const skipped = { sale: 0, daily: 0, notHome: 0, noArea: 0, noPrice: 0, noRef: 0 };
  const homes: FeedHome[] = [];
  const refs: string[] = [];
  const seen = new Set<string>();
  for (const r of rows) {
    const ref = pick(r, "referencenumber", "propertyrefno", "unitreferenceno", "reference", "refno", "ref").slice(0, 60);
    if (!ref) { skipped.noRef++; continue; }
    const status = pick(r, "propertystatus", "status").toLowerCase();
    const gone = /^(deleted?|off ?market|rented|inactive|archived|unpublished)$/.test(status);
    if (gone || seen.has(ref)) continue;
    seen.add(ref);
    refs.push(ref);
    const purpose = pick(r, "offeringtype", "propertypurpose", "purpose", "adtype").toLowerCase();
    if (/sale|buy|^(rs|cs)$/.test(purpose)) { skipped.sale++; continue; }
    const kind = pick(r, "propertytype", "unittype", "type", "category");
    if (/^cr$|commercial/.test(purpose) || NOT_HOME.test(kind) || NOT_HOME_CODE.has(kind.toLowerCase())) { skipped.notHome++; continue; }

    const priceKey = Object.keys(r).find((k) => k.toLowerCase() === "price");
    const priceNode = priceKey ? (Array.isArray(r[priceKey]) ? (r[priceKey] as unknown[])[0] : r[priceKey]) : undefined;
    let monthly = 0;
    let yearly = 0;
    if (priceNode && typeof priceNode === "object") {
      monthly = num(pick(priceNode as Node, "monthly", "month"));
      yearly = num(pick(priceNode as Node, "yearly", "year"));
      if (!monthly && !yearly && (pick(priceNode as Node, "daily", "day") || pick(priceNode as Node, "weekly", "week"))) { skipped.daily++; continue; }
    } else {
      const p = num(text(priceNode));
      const every = pick(r, "rentfrequency", "frequency", "rentalperiod", "priceperiod").toLowerCase();
      if (/dai|day|week|night/.test(every)) { skipped.daily++; continue; }
      // No period given: UAE portals mean a year.
      if (/month/.test(every)) monthly = p;
      else yearly = p;
    }
    const priceAed = Math.round(monthly || yearly / 12);
    if (!(priceAed >= 300 && priceAed <= 100_000)) { skipped.noPrice++; continue; }

    const tower = pick(r, "propertyname", "towername", "buildingname", "building");
    const sub = pick(r, "subcommunity", "sublocality");
    const community = pick(r, "community", "locality", "area");
    const area = findArea(sub, community, tower);
    if (!area) { skipped.noArea++; continue; }

    const beds = pick(r, "bedroom", "bedrooms", "nobedrooms", "noofrooms").toLowerCase();
    const isRoom = /\broom\b|partition|bed ?space/i.test(kind);
    const type: ListingType = /bed ?space/i.test(kind) ? "bed_space" : /partition/i.test(kind) ? "partition" : isRoom ? "room" : "studio";
    const size = /studio|^0$/.test(beds) ? "Studio" : num(beds) ? `${num(beds)}BHK apartment` : "";
    let title = pick(r, "titleen", "propertytitle", "title").slice(0, 100);
    // Our search reads the size from the title, so the title must say it.
    if (type === "studio" && size && !new RegExp(size === "Studio" ? "studio" : `\\b${num(beds)}\\s*-?\\s*(bhk|br\\b|bed)`, "i").test(title)) title = `${size}${title ? `: ${title}` : ` in ${area.name}`}`.slice(0, 100);
    if (title.length < 6) title = `${size || "Home"} in ${area.name}`;
    const body = pick(r, "descriptionen", "propertydescription", "description").slice(0, 2800);
    const yearlyAed = monthly ? null : Math.round(yearly);
    const photoKey = Object.keys(r).filter((k) => /^(photos?|images?|imageurl|photourl)$/i.test(k.replace(/_/g, "")));
    homes.push({
      ref, type, title, areaSlug: area.slug, areaName: area.name, city: area.emirate, building: tower || sub || area.name, priceAed, yearlyAed,
      description: [yearlyAed ? `AED ${yearlyAed.toLocaleString("en-US")} a year, which is about AED ${priceAed.toLocaleString("en-US")} a month.` : "", body].filter(Boolean).join("\n"),
      furnished: /^(yes|y|true|1|furnished|fully furnished)$/i.test(pick(r, "furnished", "furnishing")),
      photos: [...new Set(photoKey.flatMap((k) => urls(r[k])))].slice(0, 8),
    });
  }
  return { homes, refs, skipped };
}
