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

export async function conversionReport(days: number): Promise<ConversionReport> {
  const [visits, events, listings] = await Promise.all([readVisits(days), readEvents(days), getAllListings().catch(() => [])]);
  const byId = new Map(listings.map((l) => [l.id.toUpperCase(), { type: l.type, areaSlug: l.areaSlug }]));
  const look = (id: string) => byId.get(id);

  // Sessions: first page (landing), source, and every intent they touched.
  const sess = new Map<string, { day: string; landing: string; src: string; types: Set<string>; places: Set<string> }>();
  for (const v of visits) {
    let s = sess.get(v.sid);
    if (!s) sess.set(v.sid, (s = { day: v.day, landing: v.path.split("?")[0], src: v.ref || "direct", types: new Set(), places: new Set() }));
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
  for (const [sid, s] of sess) {
    for (const t of s.types) bump(byType, t, "sessions");
    for (const p of s.places) bump(byPlace, p, "sessions");
    bump(byLanding, s.landing, "sessions");
    bump(bySource, s.src, "sessions");
    if (waSids.has(sid)) {
      bump(byLanding, s.landing, "wa");
      bump(bySource, s.src, "wa");
    }
  }
  const tag = (e: SiteEvent) => (e.ev === "lead" && e.label.includes("·") ? { type: e.label.split(" · ")[0], label: e.label } : (() => { const it = intentOf(e.page || "/", look); return { type: it.type, label: intentLabel(it) }; })());
  for (const e of wa) {
    const t = tag(e);
    bump(byType, t.type, "wa");
    if (t.label.includes("·")) bump(byPlace, t.label, "wa");
  }
  const leadKinds = new Map<string, ConvRow>();
  for (const e of leads) {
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
  };
}
