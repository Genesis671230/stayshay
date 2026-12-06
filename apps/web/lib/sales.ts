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
 * Nothing is public by default. An item goes public only when an admin publishes it with a permit or broker
 * agreement reference: advertising property in Dubai needs a DLD/Trakheesi permit held by a licensed broker.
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
    isPublic: a?.visibility === "public",
  };
}

const rank = (x: PublicSale, a: SaleAdmin | undefined) => (x.hot ? 0 : 1) * 1e6 + (a?.order ?? 999) * 1e3 + (x.kind === "project" ? 0 : 1);

/** Sale items a visitor may see. Admins (preview) also see private ones, marked `isPublic: false`. */
export async function listSales(opts: { preview?: boolean } = {}): Promise<PublicSale[]> {
  const [{ items }, admin] = await Promise.all([readSaleItems(), readSaleAdmin()]);
  return items
    .filter((x) => opts.preview || admin[x.id]?.visibility === "public")
    .map((x) => ({ p: toPublic(x, admin[x.id]), a: admin[x.id] }))
    .sort((l, r) => rank(l.p, l.a) - rank(r.p, r.a))
    .map((x) => x.p);
}

export async function getSale(id: string, opts: { preview?: boolean } = {}): Promise<PublicSale | null> {
  const [{ items }, admin] = await Promise.all([readSaleItems(), readSaleAdmin()]);
  const x = items.find((i) => i.id === id);
  if (!x || (!opts.preview && admin[id]?.visibility !== "public")) return null;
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
    next = { ...(all[id] ?? { visibility: "private" }), ...patch, updatedAt: new Date().toISOString() };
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

