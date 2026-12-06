import { readJson, updateJson } from "./store";
export { aed, aedShort, bedLabel, handoverLabel, slugArea } from "./sales-format";

/**
 * Homes for sale (off-plan projects, off-plan units, ready units) that Stayshay markets as a referral desk.
 * Every inquiry comes to Stayshay; the team forwards it to the listing agent or developer, so agent contacts
 * live only on the server (`SaleItem.agent`) and `toPublic()` drops them before anything reaches a browser.
 *
 * Files in STAYSHAY_DATA_DIR/sales: items.json (imported by scripts/import-sales.mjs, replaced on re-import),
 * admin.json (per-item visibility, permit, featuring; survives re-imports), stats.json (views/clicks/leads).
 *
 * Items are public by default (Stayshay has a marketing agreement with the listing brokers); an admin can hide one.
 */

export type SaleStatus = "offplan" | "ready";
export interface SaleAgent {
  name: string;
  agency: string | null;
  agencyLicense: string | null;
  brn: string | null;
  mobile: string | null;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  photo: string | null;
  sourceAgentId: string | null;
}
export interface PaymentPlan {
  down: number;
  during: number;
  handover: number;
  post: number;
}
export interface SaleItem {
  id: string;
  kind: "project" | "unit";
  status: SaleStatus;
  source: string;
  sourceId: string;
  sourceUrl: string;
  title: string;
  developer: string | null;
  emirate: string;
  area: string | null;
  community: string | null;
  building: string | null;
  geo: { lat: number; lng: number } | null;
  price: number | null;
  beds: number | null;
  bedOptions: number[];
  baths: number | null;
  sqft: number | null;
  propertyType: string;
  furnishing: string | null;
  saleType: string | null;
  handover: string | null;
  completionPct: number | null;
  paymentPlan: PaymentPlan | null;
  photos: string[];
  description: string;
  amenities: string[];
  verified: boolean;
  unitsListed?: number | null;
  agent: SaleAgent | null;
}

/** Admin's choices for one item. `spotsLeft`, `endsAt` and `offer` must come from the developer or agent: never invented. */
export interface SaleAdmin {
  visibility: "private" | "public";
  permit?: string;
  hot?: boolean;
  hotLabel?: string;
  spotsLeft?: number | null;
  endsAt?: string | null;
  offer?: string;
  order?: number;
  note?: string;
  updatedAt?: string;
}
export interface SaleStats {
  views: number;
  whatsapp: number;
  call: number;
  email: number;
  costs: number;
  leads: number;
}
export type SaleEvent = Exclude<keyof SaleStats, "leads">;

/** What the browser gets: no agent, no source link, plus the live featuring. */
export type PublicSale = Omit<SaleItem, "agent" | "sourceUrl" | "source" | "sourceId"> & {
  hot: boolean;
  hotLabel: string | null;
  spotsLeft: number | null;
  endsAt: string | null;
  offer: string | null;
  isPublic: boolean;
};

const ITEMS = "sales/items.json";
const ADMIN = "sales/admin.json";
const STATS = "sales/stats.json";

type ItemsFile = { importedAt: string | null; scrapedAt: string | null; items: SaleItem[] };
export const readSaleItems = () => readJson<ItemsFile>(ITEMS, { importedAt: null, scrapedAt: null, items: [] });
export const readSaleAdmin = () => readJson<Record<string, SaleAdmin>>(ADMIN, {});
export const readSaleStats = () => readJson<Record<string, SaleStats>>(STATS, {});

const EMPTY_STATS: SaleStats = { views: 0, whatsapp: 0, call: 0, email: 0, costs: 0, leads: 0 };

/** Featuring counts only while it is real: the deadline hasn't passed and spots aren't sold out. */
export function hotNow(a: SaleAdmin | undefined, now = Date.now()): boolean {
  if (!a?.hot) return false;
  if (a.endsAt && Date.parse(a.endsAt) <= now) return false;
  if (a.spotsLeft === 0) return false;
  return true;
}

export function toPublic(x: SaleItem, a: SaleAdmin | undefined): PublicSale {
  const { agent: _agent, sourceUrl: _u, source: _s, sourceId: _i, ...rest } = x;
  const live = hotNow(a);
  return {
    ...rest,
    hot: live,
    hotLabel: live ? a?.hotLabel || null : null,
    spotsLeft: live && typeof a?.spotsLeft === "number" ? a.spotsLeft : null,
    endsAt: live ? a?.endsAt || null : null,
    offer: a?.offer || null,
    isPublic: a?.visibility !== "private",
  };
}

const rank = (x: PublicSale, a: SaleAdmin | undefined) => (x.hot ? 0 : 1) * 1e6 + (a?.order ?? 999) * 1e3 + (x.kind === "project" ? 0 : 1);

/** Sale items a visitor may see. Admins (preview) also see private ones, marked `isPublic: false`. */
export async function listSales(opts: { preview?: boolean } = {}): Promise<PublicSale[]> {
  const [{ items }, admin] = await Promise.all([readSaleItems(), readSaleAdmin()]);
  return items
    .filter((x) => opts.preview || admin[x.id]?.visibility !== "private")
    .map((x) => ({ p: toPublic(x, admin[x.id]), a: admin[x.id] }))
    .sort((l, r) => rank(l.p, l.a) - rank(r.p, r.a))
    .map((x) => x.p);
}

export async function getSale(id: string, opts: { preview?: boolean } = {}): Promise<PublicSale | null> {
  const [{ items }, admin] = await Promise.all([readSaleItems(), readSaleAdmin()]);
  const x = items.find((i) => i.id === id);
  if (!x || (!opts.preview && admin[id]?.visibility === "private")) return null;
  return toPublic(x, admin[id]);
}

/** Server only: the full item with the agent, for forwarding a lead. */
export async function getSaleWithAgent(id: string): Promise<{ item: SaleItem; admin: SaleAdmin | undefined } | null> {
  const [{ items }, admin] = await Promise.all([readSaleItems(), readSaleAdmin()]);
  const item = items.find((i) => i.id === id);
  return item ? { item, admin: admin[id] } : null;
}

/** The one featured item for the header badge: the hottest, soonest-ending visible item. */
export async function hotSale(opts: { preview?: boolean } = {}): Promise<PublicSale | null> {
  const all = (await listSales(opts)).filter((x) => x.hot);
  all.sort((a, b) => (a.endsAt ? Date.parse(a.endsAt) : Infinity) - (b.endsAt ? Date.parse(b.endsAt) : Infinity));
  return all[0] ?? null;
}

export async function setSaleAdmin(id: string, patch: Partial<SaleAdmin>): Promise<SaleAdmin> {
  let next: SaleAdmin = { visibility: "private" };
  await updateJson<Record<string, SaleAdmin>>(ADMIN, {}, (all) => {
    next = { ...(all[id] ?? { visibility: "public" }), ...patch, updatedAt: new Date().toISOString() };
    return { ...all, [id]: next };
  });
  return next;
}

export async function bumpSaleStat(id: string, k: keyof SaleStats) {
  await updateJson<Record<string, SaleStats>>(STATS, {}, (all) => {
    const cur = { ...EMPTY_STATS, ...all[id] };
    cur[k] += 1;
    return { ...all, [id]: cur };
  });
}

/** Other units in the same project (matched by community name), for a project page. */
export function unitsOf(project: PublicSale, all: PublicSale[]): PublicSale[] {
  const name = project.title.toLowerCase();
  return all.filter((x) => x.kind === "unit" && (x.community?.toLowerCase() === name || x.building?.toLowerCase().startsWith(name)));
}


/* ---------- search (MCP, public API, Shay) ---------- */

export type SaleQuery = { q?: string; status?: "offplan" | "ready" | "project"; beds?: number; minPrice?: number; maxPrice?: number; area?: string; limit?: number };

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/** Reads intent out of plain words: "2 bed off plan business bay under 2m", "ready studio jvc 600k". */
export function parseSaleText(q: string): SaleQuery {
  const t = q.toLowerCase();
  const out: SaleQuery = { q };
  if (/off[\s-]?plan|launch|new project|payment plan|handover/.test(t)) out.status = "offplan";
  if (/\bready\b|move in now|vacant|completed/.test(t)) out.status = "ready";
  if (/studio/.test(t)) out.beds = 0;
  const b = /(\d)\s*(?:bed|br|bhk|bedroom)/.exec(t);
  if (b) out.beds = Number(b[1]);
  const m = /(?:under|below|max|upto|up to|<)\s*(?:aed\s*)?([\d.,]+)\s*(m|k|million)?/.exec(t);
  if (m) {
    let n = Number(m[1].replace(/,/g, ""));
    if (m[2] === "m" || m[2] === "million") n *= 1e6;
    else if (m[2] === "k") n *= 1e3;
    else if (n < 100) n *= 1e6;
    out.maxPrice = n;
  }
  return out;
}

export async function searchSales(query: SaleQuery): Promise<PublicSale[]> {
  const all = await listSales();
  const words = norm(query.q ?? "")
    .split(" ")
    .filter((w) => w.length > 2 && !/^(buy|sale|for|the|and|with|off|plan|ready|studio|bed|beds|bedroom|under|below|apartment|apartments|flat|dubai|aed|property|home|homes|new|launch|project|projects|payment|handover|max|upto)$/.test(w) && !/^\d/.test(w));
  const area = query.area ? norm(query.area) : null;
  const res = all.filter((x) => {
    if (query.status === "project" && x.kind !== "project") return false;
    if (query.status === "offplan" && x.status !== "offplan") return false;
    if (query.status === "ready" && x.status !== "ready") return false;
    if (typeof query.beds === "number") {
      const ok = x.kind === "unit" ? (query.beds >= 4 ? (x.beds ?? 0) >= 4 : x.beds === query.beds) : x.bedOptions.includes(query.beds);
      if (!ok) return false;
    }
    if (query.maxPrice && x.price && x.price > query.maxPrice) return false;
    if (query.minPrice && x.price && x.price < query.minPrice) return false;
    const hay = norm(`${x.title} ${x.developer ?? ""} ${x.area ?? ""} ${x.community ?? ""} ${x.building ?? ""}`);
    if (area && !hay.includes(area)) return false;
    if (words.length && !words.some((w) => hay.includes(w))) return false;
    return true;
  });
  return res.slice(0, Math.max(1, Math.min(30, query.limit ?? 10)));
}
