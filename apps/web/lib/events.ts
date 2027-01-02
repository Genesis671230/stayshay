import { appendFile, mkdir, readFile, readdir, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { DATA_DIR } from "./store";

/**
 * First-party revenue events: which offer, upsell, category, rail card or sponsor slot was seen and tapped.
 * One JSON line per event in events/YYYY-MM-DD.jsonl (no names, phones or IPs). Kept 90 days.
 * This is what tells us where indirect sales come from, and what we show partners when we bill a sponsorship.
 */

export type EventKind = "view" | "click" | "wa" | "lead" | "tap";
export interface SiteEvent {
  t: number;
  ev: EventKind;
  /** Where on the site: "home_offers", "home_types", "rail_offers", "rail_upsell", "sponsor", "strip_upsell", … */
  slot: string;
  /** What: an offer key, service slug, type, sponsor id or WhatsApp label. */
  label: string;
  page: string;
  sid?: string;
  /** Taps only: where in the section, 0–100 from its left and top edges (for the click map). */
  x?: number;
  y?: number;
  /** Taps only: phone or desktop. */
  dev?: "m" | "d";
  /** Leads only: where the person first came from (ss_src), because a saved form has no session id. */
  src?: string;
  /** WhatsApp taps and leads from a paid ad: the campaign name. */
  ad?: string;
  /** Taps only: 2 = real taps (down + up in place). Older taps also counted scroll starts. */
  v?: 2;
}

/** One short name for a paid ad: its campaign, or "no-name" when the link only carried Google's click id. */
export const adKey = (a: { campaign?: string }) => a.campaign || "no-name";

const DIR = join(DATA_DIR, "events");
const day = (t: number) => new Date(t).toISOString().slice(0, 10);

export async function appendEvent(e: SiteEvent) {
  await mkdir(DIR, { recursive: true });
  await appendFile(join(DIR, `${day(e.t)}.jsonl`), JSON.stringify(e) + "\n");
}

let lastPrune = 0;
async function prune() {
  if (Date.now() - lastPrune < 86_400_000) return;
  lastPrune = Date.now();
  const cutoff = day(Date.now() - 90 * 86_400_000);
  for (const f of await readdir(DIR).catch(() => [] as string[])) if (f.endsWith(".jsonl") && f.slice(0, 10) < cutoff) await unlink(join(DIR, f)).catch(() => {});
}

export async function readEvents(days: number): Promise<SiteEvent[]> {
  void prune();
  const out: SiteEvent[] = [];
  for (let i = 0; i < days; i++) {
    const raw = await readFile(join(DIR, `${day(Date.now() - i * 86_400_000)}.jsonl`), "utf8").catch(() => "");
    for (const line of raw.split("\n")) {
      if (!line) continue;
      try {
        out.push(JSON.parse(line) as SiteEvent);
      } catch {}
    }
  }
  return out;
}

export interface SlotRow {
  slot: string;
  label: string;
  views: number;
  clicks: number;
  wa: number;
  leads: number;
}

/** Views, clicks and WhatsApp taps per slot + label, most clicked first. */
export function summarize(events: SiteEvent[]): SlotRow[] {
  const m = new Map<string, SlotRow>();
  for (const e of events) {
    const k = `${e.slot}|${e.label}`;
    const r = m.get(k) ?? { slot: e.slot, label: e.label, views: 0, clicks: 0, wa: 0, leads: 0 };
    if (e.ev === "view") r.views++;
    else if (e.ev === "click") r.clicks++;
    else if (e.ev === "lead") r.leads++;
    else if (e.ev === "wa") r.wa++;
    m.set(k, r);
  }
  return [...m.values()].sort((a, b) => b.leads + b.clicks + b.wa - (a.leads + a.clicks + a.wa) || b.views - a.views);
}

/* ---------------- Sponsors (other brands' ads, sold as fixed monthly slots) ---------------- */

export interface Sponsor {
  id: string;
  name: string;
  title: string;
  line: string;
  /** Their landing page or WhatsApp link. */
  href: string;
  /** Image path or https URL. */
  photo?: string;
  /** Short offer tag, e.g. "10% off for Stayshay renters". */
  tag?: string;
  /** ISO date; the ad stops showing after it. */
  until: string;
  /** AED per month agreed, for the admin revenue view only (never public). */
  priceAed?: number;
}

const SPONSORS = join(DATA_DIR, "sponsors.json");

export async function readSponsors(): Promise<Sponsor[]> {
  try {
    return JSON.parse(await readFile(SPONSORS, "utf8")) as Sponsor[];
  } catch {
    return [];
  }
}

export async function writeSponsors(list: Sponsor[]) {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(SPONSORS, JSON.stringify(list, null, 2));
}

export const activeSponsors = (list: Sponsor[], now = new Date().toISOString().slice(0, 10)) => list.filter((s) => s.until >= now);

/* ---------------- Click map: every tap on the site, by section and element ---------------- */

export interface TapRow {
  section: string;
  label: string;
  taps: number;
  people: number;
}

/** Taps per section and per element, most tapped first; plus a 10×10 grid of where in each section people tap. */
export function tapReport(events: SiteEvent[], page?: string) {
  const all = events.filter((e) => e.ev === "tap" && (!page || e.page === page));
  // Once real-tap data (v 2, Dec 21) exists in the range, ignore the older "(no link)" taps: those were mostly
  // the start of a scroll on phones, not missed clicks.
  const hasReal = all.some((e) => e.v === 2);
  const taps = hasReal ? all.filter((e) => e.v === 2 || !e.label.startsWith("(no link)")) : all;
  const sec = new Map<string, { taps: number; sids: Set<string>; grid: number[] }>();
  const el = new Map<string, { row: TapRow; sids: Set<string> }>();
  const pages = new Map<string, number>();
  for (const e of taps) {
    pages.set(e.page, (pages.get(e.page) ?? 0) + 1);
    const s = sec.get(e.slot) ?? { taps: 0, sids: new Set<string>(), grid: Array(100).fill(0) };
    s.taps++;
    if (e.sid) s.sids.add(e.sid);
    if (typeof e.x === "number" && typeof e.y === "number") s.grid[Math.min(9, Math.floor(e.y / 10)) * 10 + Math.min(9, Math.floor(e.x / 10))]++;
    sec.set(e.slot, s);
    const k = `${e.slot}|${e.label}`;
    const r = el.get(k) ?? { row: { section: e.slot, label: e.label, taps: 0, people: 0 }, sids: new Set<string>() };
    r.row.taps++;
    if (e.sid) r.sids.add(e.sid);
    el.set(k, r);
  }
  return {
    total: taps.length,
    pages: [...pages.entries()].sort((a, b) => b[1] - a[1]).slice(0, 30),
    sections: [...sec.entries()].map(([section, s]) => ({ section, taps: s.taps, people: s.sids.size, grid: s.grid })).sort((a, b) => b.taps - a.taps),
    elements: [...el.values()].map((r) => ({ ...r.row, people: r.sids.size })).sort((a, b) => b.taps - a.taps).slice(0, 150),
  };
}
