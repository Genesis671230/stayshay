import { readJson } from "./store";

/**
 * haus & haus partner data (off-plan projects + sample listings), imported by scripts/import-hausandhaus.mjs into
 * STAYSHAY_DATA_DIR/partners/hausandhaus. Permission covers internal testing and stakeholder demos only, so this is
 * read by /admin/projects alone: never by public pages, sitemaps, the API or the MCP server. Photos are shown as
 * supplied (hot-linked from their CDN, watermarks intact) and every item keeps its source and DLD permit number.
 */

export interface PartnerProject {
  id: string;
  title: string;
  developer: string;
  area: string;
  type: string;
  priceFrom: number | null;
  status: string;
  completion: string | null;
  bedrooms: { kind: string; beds: string[] }[];
  images: string[];
  permit: string | null;
  updatedAt: string | null;
}

export interface PartnerListing {
  id: string;
  kind: "rent" | "sale";
  department: string;
  title: string;
  address: string;
  area: string;
  price: number;
  bedrooms: number | null;
  sqft: number | null;
  building: string[];
  intro: string;
  images: string[];
  agent: string | null;
  url: string;
}

export interface PartnerData {
  importedAt: string | null;
  projects: PartnerProject[];
  listings: PartnerListing[];
}

const DIR = "partners/hausandhaus";
const SITE = "https://www.hausandhaus.com";

/** Their CMS stores some lists as Python-literal strings ("['1', '2']", "[{'url': '...'}]"). */
const pyList = (v: unknown): string[] => (typeof v === "string" ? [...v.matchAll(/'([^']*)'/g)].map((m) => m[1]) : Array.isArray(v) ? v.map(String) : []);
const urls = (v: unknown): string[] => {
  if (Array.isArray(v)) return v.map((x) => (x as { url?: string; srcUrl?: string; large_url?: string })?.large_url || (x as { url?: string })?.url || (x as { srcUrl?: string })?.srcUrl || "").filter(Boolean);
  if (typeof v === "string") return [...v.matchAll(/'url':\s*'([^']+)'/g)].map((m) => m[1]);
  return [];
};

type Raw = Record<string, unknown>;

function project(n: Raw): PartnerProject {
  const permit = typeof n.qr_code === "string" ? /'permitNumber':\s*'([^']+)'/.exec(n.qr_code)?.[1] ?? null : null;
  const bedrooms = (["apartment", "penthouse", "townhouse", "villa"] as const)
    .map((kind) => ({ kind, beds: pyList(n[`${kind}_bedroom`]) }))
    .filter((b) => b.beds.length);
  const imgs = urls(n.images);
  const banner = typeof n.upload_image === "string" ? urls(`[${n.upload_image}]`) : [];
  return {
    id: String(n.crm_id ?? n.id ?? n.slug),
    title: String(n.banner_title || n.project_title || n.slug || "Project"),
    developer: String(n.developer || "Unknown developer"),
    area: String(n.area || "Dubai"),
    type: String(n.development_type || ""),
    priceFrom: typeof n.price === "number" && n.price > 0 ? n.price : null,
    status: String(n.status || "Launching"),
    completion: typeof n.expected_completion_date === "string" ? n.expected_completion_date : null,
    bedrooms,
    images: [...new Set([...banner, ...imgs])].slice(0, 12),
    permit,
    updatedAt: typeof n.updatedAt === "string" ? n.updatedAt : null,
  };
}

function listing(n: Raw): PartnerListing {
  const algolia = (n.algoliaData ?? {}) as { images?: unknown; teamDetails?: { name?: string } };
  const kind = n.search_type === "lettings" ? "rent" : "sale";
  return {
    id: String(n.crm_id ?? n.strapi_id),
    kind,
    department: String(n.department ?? ""),
    title: String(n.title ?? ""),
    address: String(n.display_address ?? ""),
    area: String(n.area ?? ""),
    price: Number(n.price) || 0,
    bedrooms: typeof n.bedroom === "number" ? n.bedroom : null,
    sqft: typeof n.floorarea_min === "number" ? n.floorarea_min : null,
    building: Array.isArray(n.building) ? n.building.map(String) : [],
    intro: String(n.introtext ?? ""),
    images: urls(algolia.images).slice(0, 8),
    agent: algolia.teamDetails?.name ?? null,
    url: `${SITE}/properties/${kind === "rent" ? "to-rent" : "for-sale"}/in-dubai/${n.slug}/${n.strapi_id}/`,
  };
}

export async function readPartnerData(): Promise<PartnerData> {
  const [projRaw, listRaw, meta] = await Promise.all([
    readJson<{ customNodes?: { node: Raw }[] }>(`${DIR}/projects.json`, {}),
    readJson<{ data?: Record<string, { edges: { node: Raw }[] }> }>(`${DIR}/listings.json`, {}),
    readJson<{ importedAt?: string }>(`${DIR}/meta.json`, {}),
  ]);
  const projects = (projRaw.customNodes ?? []).map((e) => project(e.node)).sort((a, b) => (b.updatedAt ?? "").localeCompare(a.updatedAt ?? ""));
  const groups = listRaw.data ?? {};
  const listings = ["residentialLettings", "residentialSales", "commercialLettings", "commercialSales"].flatMap((k) => (groups[k]?.edges ?? []).map((e) => listing(e.node)));
  return { importedAt: meta.importedAt ?? null, projects, listings };
}
