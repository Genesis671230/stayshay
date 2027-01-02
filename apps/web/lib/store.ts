import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { createHash, randomUUID } from "node:crypto";
import { AREA_BY_SLUG, LISTINGS, bedroomsIn, isFeatured, median, cleanTitle, normalizeRefCode, publicListerName, honestType, stripPhones, whoLabel, type Listing, type ListingStatus } from "@stayshay/core";
import type { CloseReason } from "./followup";
import { withCover } from "./covers";

/**
 * File-backed store for one server (pm2 on EC2): admin listings, leads, tenancies, availability
 * overrides and announcements, each a JSON file in STAYSHAY_DATA_DIR. Move to a database before
 * running more than one instance.
 */
export const DATA_DIR = process.env.STAYSHAY_DATA_DIR || join(process.cwd(), ".data");
export const UPLOAD_DIR = join(DATA_DIR, "uploads");

export async function readJson<T>(name: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await readFile(join(DATA_DIR, name), "utf8")) as T;
  } catch {
    return fallback;
  }
}

// Writes are serialised per file so two quick requests can't interleave read-modify-write.
const queues = new Map<string, Promise<unknown>>();
export async function updateJson<T>(name: string, fallback: T, fn: (cur: T) => T | Promise<T>): Promise<T> {
  const prev = queues.get(name) ?? Promise.resolve();
  const run = prev.then(async () => {
    const next = await fn(await readJson(name, fallback));
    await mkdir(DATA_DIR, { recursive: true });
    const file = join(DATA_DIR, name);
    await writeFile(`${file}.tmp`, JSON.stringify(next, null, 2));
    await rename(`${file}.tmp`, file); // atomic swap so a crash never leaves half a file
    return next;
  });
  queues.set(name, run.catch(() => {}));
  return run;
}

/* ---------- listings ---------- */

export const readAdminListings = () => readJson<Listing[]>("listings.json", []);

export async function upsertAdminListing(l: Listing) {
  await updateJson<Listing[]>("listings.json", [], (list) => {
    const i = list.findIndex((x) => x.id === l.id);
    if (i >= 0) list[i] = l;
    else list.unshift(l);
    return list;
  });
}

export async function deleteAdminListing(id: string) {
  await updateJson<Listing[]>("listings.json", [], (list) => list.filter((l) => l.id !== id));
}

export async function nextAdminId(): Promise<string> {
  const list = await readAdminListings();
  const max = list.reduce((m, l) => Math.max(m, Number(l.id.replace(/\D/g, "")) || 0), 1000);
  return `SS${max + 1}`;
}

/** Availability set from the admin (reserved / rented / beds left), for admin and imported listings alike. */
export interface ListingOverride {
  status?: ListingStatus;
  bedsAvailable?: number;
  /** People who have paid a deposit / confirmed a move-in date, set by the admin. Shown as "N committed". */
  committed?: number;
  /** Paid featuring end (ISO). */
  featuredUntil?: string | null;
  /** Last time the lister or the team confirmed it is still available (ISO). */
  confirmedAt?: string;
  /** Rent and deposit the owner gave us after the import, so a re-import doesn't bring the old figure back. */
  priceAed?: number;
  deposit?: number;
  /** Set when a home left the agency's XML file: the status it had, so it can come back by itself. */
  feedWas?: ListingStatus | null;
  updatedAt: string;
}
export const readOverrides = () => readJson<Record<string, ListingOverride>>("overrides.json", {});

export async function setOverride(id: string, patch: Partial<ListingOverride>) {
  await updateJson<Record<string, ListingOverride>>("overrides.json", {}, (all) => {
    all[id] = { ...all[id], ...patch, updatedAt: new Date().toISOString() };
    return all;
  });
}

/** Admin + imported listings with overrides applied, every status (for the admin). */
export async function getListingsForAdmin(): Promise<Listing[]> {
  const [admin, overrides] = await Promise.all([readAdminListings(), readOverrides()]);
  return [...admin, ...LISTINGS].map((l) => {
    const o = overrides[l.id];
    return o
      ? { ...l, ...(o.status && { status: o.status }), ...(o.priceAed && { priceAed: o.priceAed }), ...(o.deposit != null && { deposit: o.deposit }), ...(o.bedsAvailable != null && { bedsAvailable: o.bedsAvailable }), ...(o.committed && { demand: { interested: 0, committed: o.committed } }), ...(o.featuredUntil !== undefined && { featuredUntil: o.featuredUntil }), ...(o.confirmedAt && { confirmedAt: o.confirmedAt }) }
      : l;
  });
}

/* ---------- demand: real interest per listing (viewing requests + WhatsApp taps), for honest "N interested" tags ---------- */

const DEMAND_DAYS = 30;
type InterestLog = Record<string, { t: string; who: string }[]>;

/** A WhatsApp tap or viewing request on a listing. `who` is the visitor's IP (stored hashed), so one person counts once. */
export async function recordInterest(listingId: string, who: string) {
  const id = listingId.toUpperCase().replace(/[^A-Z0-9_-]/g, "").slice(0, 40);
  if (!id || !who) return;
  const hash = createHash("sha256").update(`ss-interest:${who}`).digest("hex").slice(0, 16);
  const cutoff = new Date(Date.now() - DEMAND_DAYS * 86400_000).toISOString();
  await updateJson<InterestLog>("interest.json", {}, (all) => {
    const rows = (all[id] ?? []).filter((r) => r.t >= cutoff && r.who !== hash);
    all[id] = [...rows, { t: new Date().toISOString(), who: hash }].slice(-500);
    return all;
  });
}

let demandCache: { at: number; map: Map<string, number> } | null = null;
/** Distinct people interested in each listing over the last 30 days. Cached for a minute. */
async function interestCounts(): Promise<Map<string, number>> {
  if (demandCache && Date.now() - demandCache.at < 60_000) return demandCache.map;
  const cutoff = new Date(Date.now() - DEMAND_DAYS * 86400_000).toISOString();
  const log = await readJson<InterestLog>("interest.json", {});
  const people = new Map<string, Set<string>>();
  for (const [id, rows] of Object.entries(log)) {
    const who = new Set(rows.filter((r) => r.t >= cutoff).map((r) => r.who));
    if (who.size) people.set(id, who);
  }
  const map = new Map([...people].map(([k, v]) => [k, v.size]));
  demandCache = { at: Date.now(), map };
  return map;
}

/** What renters can see: live only, lister phone stripped. */
export async function getAllListings(): Promise<Listing[]> {
  const [all, interest] = await Promise.all([getListingsForAdmin(), interestCounts()]);
  return withUsual(all
    .filter((l) => (l.status ?? "live") === "live")
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    .map(({ listerPhone: _private, sourceUrl: _src, consentAt: _c, agencyId: _a, feedRef: _f, feedPriceAed: _p, ...l }) => {
      const interested = interest.get(l.id.toUpperCase()) ?? 0;
      const committed = l.demand?.committed ?? 0;
      const out = interested || committed ? { ...l, demand: { interested, committed } } : l;
      // Only a running feature is public; expired ones drop off by themselves.
      return publicCopy(out.featuredUntil && Date.parse(out.featuredUntil) > Date.now() ? out : { ...out, featuredUntil: null });
    }));
}

/** "AED 400 below usual" on a card: compared with 5+ homes of the same type in the same area. Over 40% below is more often a typo, so it gets no label. */
function withUsual(ls: Listing[]): Listing[] {
  const by = new Map<string, number[]>();
  const key = (l: Listing) => `${l.type}|${l.type === "studio" ? (bedroomsIn(l) ?? 0) : 0}|${l.areaSlug}`;
  for (const l of ls) if (l.priceAed > 0) by.set(key(l), [...(by.get(key(l)) ?? []), l.priceAed]);
  return ls.map((l) => {
    const all = by.get(key(l)) ?? [];
    const usual = all.length >= 5 ? median(all) : null;
    return usual && l.priceAed <= usual * 0.92 && l.priceAed >= usual * 0.6 ? { ...l, usualAed: Math.round(usual) } : l;
  });
}

/** Contact always goes through Stayshay: phone numbers typed into the text never reach the public. */
function publicCopy(l: Listing): Listing {
  return {
    ...l,
    type: honestType(l),
    title: stripPhones(cleanTitle(l, l.areaName ?? AREA_BY_SLUG.get(l.areaSlug)?.name)),
    listerName: publicListerName(l.listerName),
    photos: withCover(l.id, l.photos),
    description: stripPhones(l.description ?? ""),
    descriptionLines: l.descriptionLines?.map(stripPhones).filter(Boolean),
  };
}

/**
 * What browsing pages send to the browser: enough for cards, filters and the map, without the long text
 * (the listing page loads its own full copy). Keeps the HTML light on phones.
 */
export function slim(listings: Listing[]): Listing[] {
  // Only the detail page shows these, and it reads the full listing.
  /* eslint-disable @typescript-eslint/no-unused-vars */
  return listings.map(({ descriptionLines: _d, updatedAt: _u, features: _f, preferredNationality: _n, views: _v, noticePeriod: _np, sleepingSet: _s, flatmates: _fm, minimumStay: _ms, balcony: _b, maxCapacity: _mc, preferredTenant, description, photos, ...l }) => ({
    ...l,
    fits: l.fits !== undefined ? l.fits : whoLabel({ ...l, preferredTenant, description }),
    description: description.slice(0, 90),
    photos: photos.slice(0, 4),
    ...(l.videos?.length ? { videos: l.videos.slice(0, 1) } : {}),
  }));
}

/**
 * The homepage only draws a few rows but counts every home. The newest of each kind in each city go in full; the rest
 * carry just what the counts need, so the page stays light however many homes there are.
 */
export function forHome(listings: Listing[], each = 14): Listing[] {
  const n = new Map<string, number>();
  const full = new Set(
    [...listings]
      .sort((a, b) => Number(isFeatured(b)) - Number(isFeatured(a)) || (b.postedAt ?? "").localeCompare(a.postedAt ?? ""))
      .filter((l) => {
        if (l.photos.length < 3 || !l.priceAed) return false;
        const k = `${l.type}|${AREA_BY_SLUG.get(l.areaSlug)?.emirate ?? l.city}`;
        n.set(k, (n.get(k) ?? 0) + 1);
        return n.get(k)! <= each;
      })
      .map((l) => l.id),
  );
  const rest = (l: Listing) => ({ id: l.id, type: l.type, title: "", areaSlug: l.areaSlug, city: l.city, priceAed: l.priceAed, photos: l.photos.slice(0, 1), compliance: l.compliance, amenities: l.amenities, gender: l.gender, occupancy: l.occupancy }) as Listing;
  return listings.map((l) => (full.has(l.id) ? slim([l])[0] : rest(l)));
}

/**
 * A home that was public and no longer is (rented, reserved, or hidden by the team), for its old link. A hidden home
 * counts only when it was public before: imported, or confirmed by us. Never one still waiting for review.
 */
export async function getTaken(id: string): Promise<Listing | undefined> {
  const l = (await getListingsForAdmin()).find((x) => x.id.toLowerCase() === id.toLowerCase());
  if (!l) return undefined;
  if (l.status === "rented" || l.status === "reserved") return l;
  return l.status === "draft" && (/^HB/i.test(l.id) || !!l.confirmedAt) ? l : undefined;
}

/** A home we once published and later deleted: its record is gone but the team's note on it is still there. */
export async function wasListed(id: string): Promise<boolean> {
  return !!(await readOverrides())[id.toUpperCase()]?.confirmedAt;
}

export async function getListing(id: string): Promise<Listing | undefined> {
  return (await getAllListings()).find((l) => l.id.toLowerCase() === id.toLowerCase());
}

export const REF_COOKIE = "ss_ref";

/** The referral code saved in the visitor's cookie, when called inside a request. */
export async function refCodeFromRequest(): Promise<string | null> {
  try {
    const { cookies } = await import("next/headers");
    return normalizeRefCode((await cookies()).get(REF_COOKIE)?.value);
  } catch {
    return null;
  }
}

/** First-touch source set by the browser (components/deal-alerts.tsx), e.g. "chatgpt" or "google". */
/** Path of the page that sent the request (from the Referer header), or "" when unknown. */
export async function pageFromRequest(): Promise<string> {
  try {
    const { headers } = await import("next/headers");
    const ref = (await headers()).get("referer");
    if (!ref) return "";
    const u = new URL(ref);
    return (u.pathname + u.search).slice(0, 160);
  } catch {
    return "";
  }
}

/** The ad click that first brought this visitor, set by the browser (components/deal-alerts.tsx). */
export async function adFromRequest(): Promise<import("./ride-format").AdTouch | null> {
  try {
    const { cookies } = await import("next/headers");
    const v = (await cookies()).get("ss_ad")?.value;
    if (!v || v.length > 900) return null;
    const q = new URLSearchParams(v.includes("=") ? v : decodeURIComponent(v));
    const pick = (k: string, n: number) => (q.get(k) ?? "").replace(/[^\w .\-/:+]/g, "").slice(0, n) || undefined;
    const ad = { gclid: pick("gclid", 200), source: pick("source", 40), campaign: pick("campaign", 80), term: pick("term", 80), content: pick("content", 80), landing: pick("landing", 120) };
    return ad.gclid || ad.campaign ? ad : null;
  } catch {
    return null;
  }
}

export async function srcFromRequest(): Promise<string | null> {
  try {
    const { cookies } = await import("next/headers");
    const v = (await cookies()).get("ss_src")?.value;
    return v && /^[a-z0-9.\-:]{2,40}$/.test(v) ? v : null;
  } catch {
    return null;
  }
}

/* ---------- leads: viewing inquiries + tenant / owner / roommate requests ---------- */

export type LeadKind = "inquiry" | "tenant" | "owner" | "roommate" | "chat" | "family" | "campaign" | "alert" | "reservation" | "buyer" | "sale" | "ride" | "service" | "job" | "seller" | "supplier";
export type LeadStatus = "new" | "contacted" | "matched" | "closed";

export interface LeadRecord {
  id: string;
  kind: LeadKind;
  status: LeadStatus;
  createdAt: string;
  updatedAt: string;
  name: string;
  phone: string;
  source: "web" | "app" | "ai";
  /** Signed-in account that sent it, when there was one. */
  userId?: string | null;
  email?: string | null;
  listingId?: string | null;
  listingTitle?: string | null;
  /** Where the person first came from (chatgpt, google, direct…), from the ss_src cookie. */
  src?: string | null;
  /** The ad click that brought them (campaign, search word), from the ss_ad cookie. */
  ad?: import("./ride-format").AdTouch | null;
  /** Referral code the person arrived with (stayshay.com/?ref=CODE), if any. */
  refCode?: string | null;
  /** The validated request exactly as submitted. */
  data: Record<string, unknown>;
  note?: string;
  /** Follow-up tracking (see lib/followup.ts). */
  contacts?: number;
  lastContactAt?: string | null;
  nextFollowUpAt?: string | null;
  closeReason?: CloseReason;
  /** Telegram "no reply after 10 min" ping already sent. */
  alertedAt?: string;
  /** The nextFollowUpAt value the overdue digest already reported. */
  dueAlertFor?: string;
}

export const readLeads = () => readJson<LeadRecord[]>("leads.json", []);

export async function addLead(kind: LeadKind, data: Record<string, unknown> & { name: string; phone: string }, extra: Partial<LeadRecord> = {}) {
  const now = new Date().toISOString();
  const refCode = extra.refCode ?? (await refCodeFromRequest());
  const src = extra.src ?? (await srcFromRequest());
  const ad = extra.ad ?? (await adFromRequest());
  const rec: LeadRecord = { id: randomUUID().slice(0, 8), kind, status: "new", createdAt: now, updatedAt: now, nextFollowUpAt: new Date(Date.now() + 10 * 60_000).toISOString(), name: data.name, phone: data.phone, source: "web", data, ...extra, refCode, src, ...(ad && { ad }) };
  // A full disk must not lose a customer: the alert goes out first, then the error reaches the form.
  await updateJson<LeadRecord[]>("leads.json", [], (all) => [rec, ...all].slice(0, 5000)).catch(async (e) => {
    const { esc, sendTelegram } = await import("./telegram");
    await sendTelegram(`🆘 <b>LEAD NOT SAVED (${esc(String((e as NodeJS.ErrnoException).code ?? "error"))})</b>\n${esc(rec.name)} · +${esc(String(rec.phone ?? "").replace(/\D/g, ""))} · ${esc(kind)}\nAnswer from here, it is not in admin.`, { urgent: true }).catch(() => {});
    throw e;
  });
  void import("./lead-alert").then((m) => m.leadAlert(rec)).catch(() => {});
  // Conversion log: every form lead with what it was for and the page it came from.
  const page = typeof data.page === "string" && data.page.startsWith("/") ? data.page : await pageFromRequest();
  void Promise.all([import("./events"), import("./intent")])
    .then(([ev, it]) => ev.appendEvent({ t: Date.now(), ev: "lead", slot: kind, label: it.intentLabel(it.leadIntent(kind, data, page)), page, src: src ?? undefined, ad: ad ? ev.adKey(ad) : undefined }))
    .catch(() => {});
  return rec;
}

export async function updateLead(id: string, patch: Partial<Pick<LeadRecord, "status" | "note" | "contacts" | "lastContactAt" | "nextFollowUpAt" | "closeReason" | "alertedAt" | "dueAlertFor">>) {
  let found: LeadRecord | undefined;
  await updateJson<LeadRecord[]>("leads.json", [], (all) =>
    all.map((l) => (l.id === id ? (found = { ...l, ...patch, updatedAt: new Date().toISOString() }) : l)),
  );
  return found;
}

/** Admin: correct a care visit (day, time, price, who goes). Only the fields given change. */
export async function updateLeadData(id: string, kind: LeadKind, data: Record<string, unknown>, status?: LeadStatus) {
  let found: LeadRecord | undefined;
  await updateJson<LeadRecord[]>("leads.json", [], (all) =>
    all.map((l) => (l.id === id && l.kind === kind ? (found = { ...l, ...(status && { status }), data: { ...l.data, ...data }, updatedAt: new Date().toISOString() }) : l)),
  );
  return found;
}

/* ---------- tenancies: a listing (or some of its beds) assigned to a tenant for a period ---------- */

export interface Tenancy {
  id: string;
  listingId: string;
  listingTitle: string;
  tenantName: string;
  tenantPhone: string;
  startDate: string;
  endDate: string;
  rentAed: number;
  beds: number;
  status: "active" | "ended";
  createdAt: string;
  endedAt?: string;
  lastReminderAt?: string;
  note?: string;
}

export const readTenancies = () => readJson<Tenancy[]>("tenancies.json", []);

export async function saveTenancies(fn: (all: Tenancy[]) => Tenancy[]) {
  return updateJson<Tenancy[]>("tenancies.json", [], fn);
}

/* ---------- announcements: site + app banner, optional WhatsApp broadcast ---------- */

export interface Announcement {
  id: string;
  title: string;
  message: string;
  link?: string;
  active: boolean;
  createdAt: string;
  expiresAt?: string;
}

export const readAnnouncements = () => readJson<Announcement[]>("announcements.json", []);

export async function saveAnnouncements(fn: (all: Announcement[]) => Announcement[]) {
  return updateJson<Announcement[]>("announcements.json", [], fn);
}

export async function activeAnnouncement(): Promise<Announcement | null> {
  const today = new Date().toISOString().slice(0, 10);
  return (await readAnnouncements()).find((a) => a.active && (!a.expiresAt || a.expiresAt >= today)) ?? null;
}

/* ---------- admin auth: one shared password (ADMIN_PASSWORD), stored hashed in a cookie ---------- */

export const ADMIN_COOKIE = "stayshay_admin";

export function adminToken(): string | null {
  const pw = process.env.ADMIN_PASSWORD;
  return pw ? createHash("sha256").update(`stayshay:${pw}`).digest("hex") : null;
}

/** Admin = the shared ADMIN_PASSWORD cookie, or a signed-in account whose email is in ADMIN_EMAILS (checked in admin-guard). */
export function isAdmin(cookieValue: string | undefined): boolean {
  const t = adminToken();
  return !!t && cookieValue === t;
}
