#!/usr/bin/env node
/**
 * Import a Bayut export (made in the browser; see docs/SALES.md) into STAYSHAY_DATA_DIR/sales/items.json.
 *
 *   node scripts/import-sales.mjs ~/Downloads/bayut-export.json
 *
 * Re-importing replaces items.json only. Admin choices (visibility, permit, hot/spots/deadline, notes) live in
 * sales/admin.json and survive. Agent contacts stay in items.json and are never sent to the browser: lib/sales.ts
 * strips them for every public page and API. Nothing here is committed: the data dir is gitignored.
 */
import fs from "node:fs";
import path from "node:path";

const file = process.argv[2];
if (!file) {
  console.error("usage: node scripts/import-sales.mjs <bayut-export.json>");
  process.exit(1);
}
const DATA = process.env.STAYSHAY_DATA_DIR || path.join(process.cwd(), "apps/web/.data");
const OUT = path.join(DATA, "sales");
fs.mkdirSync(OUT, { recursive: true });

const src = JSON.parse(fs.readFileSync(file, "utf8"));
const photo = (id) => `https://images.bayut.com/thumbnails/${id}-800x600.jpeg`;
const s3 = (v) => (typeof v === "number" ? `https://images.bayut.com/thumbnails/${v}-240x180.jpeg` : typeof v === "string" ? v : null);
const PHONE = /(\+?\d[\d\s-]{7,}\d)/g;
const EMAIL = /\S+@\S+\.\S+/g;

/** Their HTML descriptions → plain paragraphs, without phone numbers or emails (inquiries come to us). */
function text(html) {
  return String(html || "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|li|ul|h\d)>/gi, "\n")
    .replace(/<li>/gi, "• ")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/\[redacted[^\]]*\]/gi, "")
    .replace(EMAIL, "")
    .replace(PHONE, (m) => (m.replace(/\D/g, "").length >= 9 ? "" : m))
    .replace(/\*\*/g, "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .join("\n")
    .slice(0, 4000);
}
const ym = (unix) => (unix ? new Date(unix * 1000).toISOString().slice(0, 7) : null);
const type = (cats) => (cats || []).filter((c) => c !== "Residential").at(-1)?.replace(/s$/, "") || "Apartment";
const clean = (n) => (typeof n === "string" && n.replace(/\D/g, "").length >= 9 && !/^\+?9710+$/.test(n) ? n : null);

function agent(a, agency) {
  if (!a?.name) return null;
  return {
    name: a.name,
    agency: agency?.name ?? null,
    agencyLicense: (agency?.licenses || []).map((l) => `${l.authority} ${l.number}`).join(", ") || null,
    brn: a.brn ?? null,
    mobile: clean(a.mobile),
    phone: clean(a.phone),
    // 971545695868 is Bayut's shared WhatsApp proxy, not the agent.
    whatsapp: a.whatsapp && !/971545695868/.test(a.whatsapp) ? a.whatsapp : null,
    email: a.email ?? null,
    photo: s3(a.photo),
    sourceAgentId: a.id ?? null,
  };
}

function unit(r, status) {
  const loc = r.location || [];
  return {
    id: `B${r.id}`,
    kind: "unit",
    status,
    source: "bayut",
    sourceId: String(r.id),
    sourceUrl: `https://www.bayut.com/property/details-${r.id}.html`,
    title: r.title,
    developer: null,
    emirate: loc[1] ?? "Dubai",
    area: loc[2] ?? null,
    community: loc[3] ?? null,
    building: loc[4] ?? null,
    geo: r.geo ?? null,
    price: r.price || null,
    beds: typeof r.rooms === "number" ? r.rooms : null,
    bedOptions: [],
    baths: r.baths ?? null,
    sqft: r.sqft ?? null,
    propertyType: type(r.category),
    furnishing: r.furnishing ?? null,
    saleType: r.saleType ?? (status === "ready" ? "resale" : null),
    handover: null,
    completionPct: null,
    paymentPlan: null,
    photos: (r.photos || []).map(photo),
    description: text(r.description),
    amenities: r.amenities || [],
    verified: r.verified === "verified",
    agent: agent(r.agent, r.agency),
  };
}

function project(p) {
  const loc = p.location || [];
  const pp = p.paymentPlans?.[0]?.breakdown;
  return {
    id: `P${p.id}`,
    kind: "project",
    status: "offplan",
    source: "bayut",
    sourceId: String(p.id),
    sourceUrl: `https://www.bayut.com/for-sale/property/${loc.slice(1).map((x) => x.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")).join("/")}/`,
    title: p.title,
    developer: p.developer ?? null,
    emirate: loc[1] ?? "Dubai",
    area: loc[2] ?? null,
    community: loc[3] ?? null,
    building: loc.length > 4 ? loc.at(-1) : null,
    geo: p.geo ?? null,
    price: p.price || null,
    beds: null,
    bedOptions: [...new Set(p.unitRooms || [])].sort((a, b) => a - b),
    baths: null,
    sqft: null,
    propertyType: "Apartment",
    furnishing: null,
    saleType: "new",
    handover: ym(p.completion?.completionDate),
    completionPct: p.completion?.completionPercentage ?? null,
    paymentPlan: pp
      ? { down: pp.downPaymentPercentage ?? 0, during: pp.preHandoverPercentage ?? 0, handover: pp.handoverPercentage ?? 0, post: pp.postHandoverPercentage ?? 0 }
      : null,
    photos: [p.cover, ...(p.photos || [])].filter(Boolean).filter((x, i, a) => a.indexOf(x) === i).map(photo),
    description: text(p.description),
    amenities: p.amenities || [],
    verified: true,
    unitsListed: p.propertyAdCount ?? null,
    // Projects are sold by the developer; we hold no agent for them until a partner agent is assigned in admin.
    agent: null,
  };
}

const items = [...(src.projects || []).map(project), ...(src.aquarise || []).map((r) => unit(r, "offplan")), ...(src.ready || []).map((r) => unit(r, "ready"))].filter(
  (x) => x.title && x.photos.length,
);
const byId = new Map(items.map((x) => [x.id, x]));
const out = { importedAt: new Date().toISOString(), scrapedAt: src.scrapedAt ?? null, source: "bayut.com", items: [...byId.values()] };
const tmp = path.join(OUT, "items.json.tmp");
fs.writeFileSync(tmp, JSON.stringify(out));
fs.renameSync(tmp, path.join(OUT, "items.json"));
const n = (k) => out.items.filter((x) => k(x)).length;
console.log(`sales: ${out.items.length} items (${n((x) => x.kind === "project")} projects, ${n((x) => x.kind === "unit" && x.status === "offplan")} off-plan units, ${n((x) => x.status === "ready")} ready) with ${n((x) => x.agent)} agent contacts → ${OUT}/items.json`);
