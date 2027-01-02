import { readVisits } from "./live";
import { readEvents, type SiteEvent } from "./events";
import { intentOf, intentLabel } from "./intent";
import { getAllListings } from "./store";

/**
 * The conversion report: visitors (first-party beacon, admin excluded) → WhatsApp taps and form leads,
 * by day, by intent (type and type · area), by landing page and by traffic source.
 * A "conversion" is a session with a WhatsApp tap, or a form lead.
 */

export interface ConvRow {
  key: string;
  sessions: number;
  wa: number;
  leads: number;
}
export interface ConversionReport {
  days: number;
  totals: { sessions: number; views: number; waSessions: number; wa: number; leads: number };
  daily: { d: string; sessions: number; wa: number; leads: number }[];
  byType: ConvRow[];
  byPlace: ConvRow[];
  byLanding: ConvRow[];
  bySource: ConvRow[];
  leadKinds: ConvRow[];
  /** Search, AI answer engines, social, messaging, referral, direct. */
  byChannel: ConvRow[];
  byDevice: ConvRow[];
  /** Paid ads by campaign: visits, WhatsApp taps, saved requests. */
  byAd: ConvRow[];
  /** First pages of visitors who came from Google/Bing or an AI assistant: what is ranking. */
  searchLanding: ConvRow[];
  aiLanding: ConvRow[];
  /** Visitors → 2+ pages → looked at a place or ride → WhatsApp or lead. */
  funnel: { sessions: number; engaged: number; looked: number; converted: number };
  /** WhatsApp taps + leads by Dubai hour (0–23): when Patricia must be online. */
  hours: number[];
}

/** Traffic channel from the source the beacon stored (a hostname, a utm value, "direct" or "internal"). */
export function channel(src: string): string {
  const h = src.toLowerCase();
  if (h.startsWith("ads/")) return "Paid ads";
  if (/chatgpt|openai|perplexity|gemini\.google|bard|claude\.ai|anthropic|copilot|you\.com|phind|deepseek|meta\.ai|grok/.test(h)) return "AI assistants";
  if (/google|bing\.|yahoo\.|duckduckgo|ecosia|yandex|baidu|brave|qwant|naver/.test(h)) return "Search";
  if (/facebook|fb\.|instagram|tiktok|linkedin|twitter|^x\.com|t\.co$|reddit|snapchat|pinterest|youtube/.test(h)) return "Social";
  if (/whatsapp|wa\.me|telegram|t\.me/.test(h)) return "Messaging";
  if (h === "direct" || h === "internal" || !h) return "Direct";
  return "Referral";
}

const dubaiDay = (t: number) => new Date(t + 4 * 3600_000).toISOString().slice(0, 10);

function rows(m: Map<string, ConvRow>, n: number) {
  return [...m.values()].sort((a, b) => b.leads + b.wa - (a.leads + a.wa) || b.sessions - a.sessions).slice(0, n);
}
const bump = (m: Map<string, ConvRow>, key: string, k: "sessions" | "wa" | "leads") => {
  const r = m.get(key) ?? { key, sessions: 0, wa: 0, leads: 0 };
  r[k]++;
  m.set(key, r);
};

const deviceKind = (d?: string) => {
  const x = (d ?? "").toLowerCase();
  return /iphone|android phone/.test(x) ? "Phone" : /ipad|tablet/.test(x) ? "Tablet" : /windows|mac|linux/.test(x) ? "Computer" : "Other";
};

export async function conversionReport(days: number): Promise<ConversionReport> {
  const [visits, events, listings] = await Promise.all([readVisits(days), readEvents(days), getAllListings().catch(() => [])]);
  const byId = new Map(listings.map((l) => [l.id.toUpperCase(), { type: l.type, areaSlug: l.areaSlug }]));
  const look = (id: string) => byId.get(id);

  // Sessions: first page (landing), source, and every intent they touched.
  const sess = new Map<string, { day: string; landing: string; src: string; device: string; pages: number; looked: boolean; types: Set<string>; places: Set<string> }>();
  for (const v of visits) {
    let s = sess.get(v.sid);
    if (!s) sess.set(v.sid, (s = { day: v.day, landing: v.path.split("?")[0], src: v.ref || "direct", device: deviceKind(v.device), pages: 0, looked: false, types: new Set(), places: new Set() }));
    s.pages++;
    if (/^\/(listing|rent|transfers|car-rental|reserve|search|newcomer)\b/.test(v.path)) s.looked = true;
    const it = intentOf(v.path, look);
    s.types.add(it.type);
    if (it.area) s.places.add(intentLabel(it));
  }

  const wa = events.filter((e) => e.ev === "wa");
  const leads = events.filter((e) => e.ev === "lead");
  const waSids = new Set(wa.map((e) => e.sid).filter(Boolean) as string[]);

  const byType = new Map<string, ConvRow>();
  const byPlace = new Map<string, ConvRow>();
  const byLanding = new Map<string, ConvRow>();
  const bySource = new Map<string, ConvRow>();
  const byChannel = new Map<string, ConvRow>();
  const byDevice = new Map<string, ConvRow>();
  const byAd = new Map<string, ConvRow>();
  const searchLanding = new Map<string, ConvRow>();
  const aiLanding = new Map<string, ConvRow>();
  const leadSids = new Set(leads.map((e) => e.sid).filter(Boolean) as string[]);
  const funnel = { sessions: sess.size, engaged: 0, looked: 0, converted: 0 };
  for (const [sid, s] of sess) {
    const ch = channel(s.src);
    const conv = waSids.has(sid) || leadSids.has(sid);
    if (s.pages >= 2) funnel.engaged++;
    if (s.looked) funnel.looked++;
    if (conv) funnel.converted++;
    for (const t of s.types) bump(byType, t, "sessions");
    for (const p of s.places) bump(byPlace, p, "sessions");
    bump(byLanding, s.landing, "sessions");
    bump(bySource, s.src, "sessions");
    bump(byChannel, ch, "sessions");
    bump(byDevice, s.device, "sessions");
    if (ch === "Paid ads") bump(byAd, s.src.slice(4), "sessions");
    const land = ch === "Search" ? searchLanding : ch === "AI assistants" ? aiLanding : null;
    if (land) bump(land, s.landing, "sessions");
    if (waSids.has(sid)) {
      bump(byLanding, s.landing, "wa");
      bump(bySource, s.src, "wa");
      bump(byChannel, ch, "wa");
      bump(byDevice, s.device, "wa");
      if (land) bump(land, s.landing, "wa");
    }
    if (leadSids.has(sid)) {
      bump(byChannel, ch, "leads");
      bump(byDevice, s.device, "leads");
      if (land) bump(land, s.landing, "leads");
    }
  }
  const hours = Array.from({ length: 24 }, () => 0);
  for (const e of [...wa, ...leads]) hours[new Date(e.t + 4 * 3600_000).getUTCHours()]++;
  const tag = (e: SiteEvent) => (e.ev === "lead" && e.label.includes("·") ? { type: e.label.split(" · ")[0], label: e.label } : (() => { const it = intentOf(e.page || "/", look); return { type: it.type, label: intentLabel(it) }; })());
  for (const e of wa) {
    if (e.ad) bump(byAd, e.ad, "wa");
    const t = tag(e);
    bump(byType, t.type, "wa");
    if (t.label.includes("·")) bump(byPlace, t.label, "wa");
  }
  const leadKinds = new Map<string, ConvRow>();
  for (const e of leads) {
    if (e.ad) bump(byAd, e.ad, "leads");
    // Forms carry no session id, so the channel comes from the first-source cookie saved with them.
    if (!e.sid && (e.ad || e.src)) bump(byChannel, e.ad ? "Paid ads" : channel(e.src!), "leads");
    const t = e.label.includes("·") ? { type: e.label.split(" · ")[0], label: e.label } : { type: e.label, label: e.label };
    bump(byType, t.type, "leads");
    if (t.label.includes("·")) bump(byPlace, t.label, "leads");
    bump(leadKinds, e.slot, "leads");
    if (e.page) bump(byLanding, e.page.split("?")[0], "leads");
  }

  const daily = Array.from({ length: Math.min(days, 30) }, (_, i) => {
    const d = dubaiDay(Date.now() - (Math.min(days, 30) - 1 - i) * 86_400_000);
    return {
      d,
      sessions: [...sess.values()].filter((s) => s.day === d).length,
      wa: wa.filter((e) => dubaiDay(e.t) === d).length,
      leads: leads.filter((e) => dubaiDay(e.t) === d).length,
    };
  });

  return {
    days,
    totals: { sessions: sess.size, views: visits.length, waSessions: waSids.size, wa: wa.length, leads: leads.length },
    daily,
    byType: rows(byType, 20),
    byPlace: rows(byPlace, 40),
    byLanding: rows(byLanding, 30),
    bySource: rows(bySource, 15),
    leadKinds: rows(leadKinds, 15),
    byChannel: rows(byChannel, 8),
    byDevice: rows(byDevice, 6),
    byAd: rows(byAd, 20),
    searchLanding: rows(searchLanding, 25),
    aiLanding: rows(aiLanding, 15),
    funnel,
    hours,
  };
}
