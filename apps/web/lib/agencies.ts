import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { lookup } from "node:dns/promises";
import { mkdir, writeFile } from "node:fs/promises";
import { isIP } from "node:net";
import { join } from "node:path";
import sharp from "sharp";
import { AREAS, type Listing } from "@stayshay/core";
import type { Agency } from "./agency-data";
import { parseFeed, type FeedHome } from "./feed";
import { SITE } from "./seo";
import { UPLOAD_DIR, getListingsForAdmin, readAdminListings, readJson, readOverrides, updateJson, type ListingOverride } from "./store";
import { esc, notify } from "./telegram";

/**
 * Agencies that list with us (agencies.json). Two ways to keep homes right: their XML file, read every 15 minutes, or a
 * private link where they tap Free / Taken / new price. New homes always wait for the team; changes to an approved home
 * go live at once.
 */
const FILE = "agencies.json";
export const readAgencies = () => readJson<Agency[]>(FILE, []);

export async function addAgency(a: Omit<Agency, "id" | "createdAt">): Promise<Agency> {
  const rec: Agency = { ...a, id: `AG${randomUUID().replace(/-/g, "").slice(0, 6).toUpperCase()}`, createdAt: new Date().toISOString() };
  await updateJson<Agency[]>(FILE, [], (all) => [rec, ...all]);
  return rec;
}
export async function updateAgency(id: string, patch: Partial<Agency>): Promise<Agency | undefined> {
  let found: Agency | undefined;
  await updateJson<Agency[]>(FILE, [], (all) => all.map((a) => (a.id === id ? (found = { ...a, ...patch, id }) : a)));
  return found;
}

/* ---------- private link ---------- */
const key = () => process.env.SESSION_SECRET ?? "";
const agencyToken = (id: string) => createHmac("sha256", key()).update(`agency:${id.toUpperCase()}`).digest("base64url").slice(0, 32);
export function agencyTokenOk(id: string, t: string | null | undefined): boolean {
  if (!t || key().length < 32) return false;
  const want = Buffer.from(agencyToken(id));
  const got = Buffer.from(t);
  return want.length === got.length && timingSafeEqual(want, got);
}
export const agencyUrl = (id: string) => `${SITE}/agency/${id.toLowerCase()}?t=${agencyToken(id)}`;

const digits = (p?: string) => (p ?? "").replace(/\D/g, "");
/** Their homes: from the file, or listed by hand with their own WhatsApp number. */
export const isTheirs = (l: Listing, a: Agency) => l.agencyId === a.id || (digits(a.phone).length >= 9 && digits(l.listerPhone) === digits(a.phone));
export const agencyHomes = async (a: Agency) => (await getListingsForAdmin()).filter((l) => isTheirs(l, a));

export async function patchOverrides(changes: Map<string, Partial<ListingOverride>>) {
  if (!changes.size) return;
  const updatedAt = new Date().toISOString();
  await updateJson<Record<string, ListingOverride>>("overrides.json", {}, (all) => {
    for (const [id, p] of changes) all[id] = { ...all[id], ...p, updatedAt };
    return all;
  });
}

/* ---------- fetching their file and photos ---------- */
function privateIp(ip: string): boolean {
  const v4 = ip.replace(/^::ffff:/i, "");
  if (isIP(v4) === 4) {
    const [a, b] = v4.split(".").map(Number);
    return a === 0 || a === 10 || a === 127 || a >= 224 || (a === 100 && b >= 64 && b < 128) || (a === 169 && b === 254) || (a === 172 && b >= 16 && b < 32) || (a === 192 && b === 168) || (a === 198 && (b === 18 || b === 19));
  }
  return !/^[23]/.test(ip); // only global IPv6 addresses
}
export async function publicUrl(raw: string): Promise<URL> {
  const u = new URL(raw);
  if (process.env.NODE_ENV === "development" && u.hostname === "127.0.0.1") return u; // sample files while developing
  if (!/^https?:$/.test(u.protocol) || u.username || u.password || (u.port && !["80", "443"].includes(u.port))) throw new Error("This link cannot be used");
  const host = u.hostname.replace(/^\[|\]$/g, "");
  const ips = isIP(host) ? [host] : (await lookup(host, { all: true })).map((x) => x.address);
  if (!ips.length || ips.some(privateIp)) throw new Error("This link cannot be used");
  return u;
}
async function download(raw: string, maxMb: number, ms: number): Promise<Buffer> {
  let url = raw;
  for (let hop = 0; hop < 4; hop++) {
    const u = await publicUrl(url);
    const r = await fetch(u, { redirect: "manual", signal: AbortSignal.timeout(ms), headers: { "user-agent": "StayshayFeed/1.0" } });
    const to = r.status >= 300 && r.status < 400 ? r.headers.get("location") : null;
    if (to) { await r.body?.cancel(); url = new URL(to, u).href; continue; }
    if (!r.ok || !r.body) throw new Error(`Their server answered ${r.status}`);
    const parts: Uint8Array[] = [];
    let size = 0;
    for await (const c of r.body as unknown as AsyncIterable<Uint8Array>) {
      size += c.length;
      if (size > maxMb * 1048576) throw new Error(`File is over ${maxMb} MB`);
      parts.push(c);
    }
    return Buffer.concat(parts);
  }
  throw new Error("Too many redirects");
}

async function savePhotos(id: string, urls: string[]): Promise<string[]> {
  const out: string[] = [];
  await mkdir(join(UPLOAD_DIR, id), { recursive: true });
  for (const [i, u] of urls.slice(0, 6).entries()) {
    try {
      const jpg = await sharp(await download(u, 12, 15_000)).rotate().resize({ width: 1280, height: 1280, fit: "inside", withoutEnlargement: true }).jpeg({ quality: 76, mozjpeg: true }).toBuffer();
      await writeFile(join(UPLOAD_DIR, id, `f${i}.jpg`), jpg);
      out.push(`/api/media/${id}/f${i}.jpg`);
    } catch {
      /* a broken photo never stops the home */
    }
  }
  return out;
}

/* ---------- the 15-minute update ---------- */
export const SYNC_MIN = 15;
/** New homes per run and per agency: photos take time, and the server has little disk. The rest come in the next runs. */
const NEW_PER_RUN = 8;
const MAX_HOMES = 80;

const listingFrom = (a: Agency, h: FeedHome, id: string, photos: string[], now: string): Listing => ({
  id, type: h.type, title: h.title, areaSlug: h.areaSlug, areaName: h.areaName, city: h.city, building: h.building, priceAed: h.priceAed,
  billsIncluded: false, utilities: "Ask", deposit: 0, commission: 0, termsAsk: true, availableFrom: now.slice(0, 10), minStayMonths: h.yearlyAed ? 12 : 1, ...(h.yearlyAed && { minimumStay: "1 year" }),
  occupancy: "single", bedsInRoom: 1, bedsAvailable: 1, gender: "any", furnished: h.furnished, amenities: [], nearMetroMinutes: null,
  compliance: { landlordConsent: false, dmPermit: false }, verifiedLister: false, listerName: a.name, listerPhone: a.phone, listerType: "agent", rating: 0, reviews: 0,
  photos, description: h.description, descriptionLines: h.description.split(/\n+/).map((s) => s.trim()).filter(Boolean),
  status: "pending_review", postedAt: now, agencyId: a.id, feedRef: h.ref,
});

export async function syncAgency(a: Agency): Promise<string> {
  const now = new Date().toISOString();
  try {
    if (!a.feedUrl) throw new Error("No file link");
    const { homes, refs, skipped } = parseFeed((await download(a.feedUrl, 25, 40_000)).toString("utf8"), AREAS);
    const mine = (await readAdminListings()).filter((l) => l.agencyId === a.id && l.feedRef);
    const overrides = await readOverrides();
    // An empty or broken file must never hide a whole agency.
    if (!refs.length) throw new Error("The file has no homes in it. Nothing was changed");
    const inFile = new Set(refs);
    const gone = mine.filter((l) => !inFile.has(l.feedRef!) && overrides[l.id]?.status !== "rented");
    if (mine.length >= 6 && gone.length > mine.length * 0.7) throw new Error(`${gone.length} of ${mine.length} homes left the file at once. Nothing was changed, please check`);

    const byRef = new Map(mine.map((l) => [l.feedRef!, l]));
    const changes = new Map<string, Partial<ListingOverride>>();
    for (const l of gone) changes.set(l.id, { status: "rented", confirmedAt: now, feedWas: overrides[l.id]?.status ?? l.status ?? "live" });
    const prices = new Map<string, FeedHome>();
    for (const h of homes) {
      const l = byRef.get(h.ref);
      if (!l) continue;
      const o = overrides[l.id];
      // Back in the file after it left: show it again. A home the team or the agency marked taken stays taken.
      changes.set(l.id, { confirmedAt: now, ...(o?.feedWas && o.status === "rented" && { status: o.feedWas, feedWas: null }) });
      // Only when the file itself changed: a price the agency typed on its private link must not be undone by an old file.
      if ((l.feedPriceAed ?? l.priceAed) !== h.priceAed) {
        prices.set(l.id, h);
        changes.set(l.id, { ...changes.get(l.id), priceAed: h.priceAed });
      }
    }
    await patchOverrides(changes);
    if (prices.size)
      await updateJson<Listing[]>("listings.json", [], (all) =>
        all.map((l) => { const h = prices.get(l.id); return h ? { ...l, priceAed: h.priceAed, feedPriceAed: h.priceAed, description: h.description, descriptionLines: h.description.split(/\n+/).map((s) => s.trim()).filter(Boolean) } : l; }),
      );

    const fresh = homes.filter((h) => !byRef.has(h.ref) && h.photos.length).slice(0, Math.max(0, Math.min(NEW_PER_RUN, MAX_HOMES - mine.length)));
    let added = 0;
    for (const h of fresh) {
      const id = `${a.id}-${randomUUID().slice(0, 6).toUpperCase()}`;
      const photos = await savePhotos(id, h.photos);
      if (!photos.length) continue;
      const rec = { ...listingFrom(a, h, id, photos, now), feedPriceAed: h.priceAed };
      await updateJson<Listing[]>("listings.json", [], (all) => (all.some((l) => l.agencyId === a.id && l.feedRef === h.ref) ? all : [rec, ...all]));
      added++;
    }
    const left = Object.entries(skipped).filter(([, n]) => n).map(([k, n]) => `${n} ${({ sale: "for sale", daily: "daily rent", notHome: "not homes", noArea: "area not known", noPrice: "no price", noRef: "no reference" } as Record<string, string>)[k]}`);
    const result = `${homes.length} homes in the file. ${added} new, ${prices.size} price changes, ${gone.length} taken.${left.length ? ` Left out: ${left.join(", ")}.` : ""}`;
    await updateAgency(a.id, { lastSyncAt: now, lastResult: result, lastOk: true });
    if (added) notify(`🏢 <b>${esc(a.name)}: ${added} new homes to check</b>\n${esc(result)}`, { buttons: [[{ text: "Check them", url: `${SITE}/admin?tab=listings` }]] });
    return result;
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Could not read the file";
    await updateAgency(a.id, { lastSyncAt: now, lastResult: msg, lastOk: false });
    // One alert when it breaks, not one every 15 minutes.
    if (a.lastOk !== false) notify(`⚠️ <b>${esc(a.name)}: file not read</b>\n${esc(msg)}`);
    return msg;
  }
}

let running = false;
/** Called with the 5-minute cron. One agency after another, so the small server never does two at once. */
export async function syncDueAgencies(now = Date.now()): Promise<number> {
  if (running) return 0;
  running = true;
  try {
    const due = (await readAgencies()).filter((a) => a.status === "live" && a.feedUrl && now - Date.parse(a.lastSyncAt ?? "1970-01-01") >= (SYNC_MIN - 1) * 60_000);
    for (const a of due) await syncAgency(a);
    return due.length;
  } finally {
    running = false;
  }
}
