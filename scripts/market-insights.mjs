#!/usr/bin/env node
// Asking rents and prices per area, from Bayut and Property Finder listings (API.market, opendata-best).
// Only medians, ranges and counts are kept. Listings, photos, names and phone numbers are never written to disk.
//
//   node scripts/market-insights.mjs --areas jvc,al-majaz                 shows the plan and the most it can cost
//   node scripts/market-insights.mjs --areas jvc,al-majaz --go            spends money: $0.005 for each listing read
//   The free plans give 100 listings each for 7 days, 10 per request: use --rows 10.
//   options: --rows 60 (per area, source and purpose, max 70)  --purpose rent,buy  --source bayut,propertyfinder  --max-usd 5
//
// Key: API_MARKET_KEY, from the environment or apps/web/.env.local. Output: $STAYSHAY_DATA_DIR/market-insights.json
import "./ts-hooks.mjs";
import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { summarise } from "./market-summary.mjs";

const web = join(dirname(fileURLToPath(import.meta.url)), "../apps/web");
const { AREAS } = await import("../packages/core/src/client.ts");
const arg = (k, d) => (process.argv.includes(`--${k}`) ? process.argv[process.argv.indexOf(`--${k}`) + 1] : d);
const list = (k, d) => String(arg(k, d)).split(",").map((s) => s.trim()).filter(Boolean);
const USD = 0.005;
const rows = Math.min(70, Math.max(3, Number(arg("rows", 60)) || 60));
const purposes = list("purpose", "rent,buy").filter((p) => p === "rent" || p === "buy");
const sources = list("source", "bayut,propertyfinder").filter((s) => s === "bayut" || s === "propertyfinder");
const wanted = list("areas", "");
const areas = AREAS.filter((a) => wanted.includes(a.slug));
const unknown = wanted.filter((s) => !areas.some((a) => a.slug === s));
if (!areas.length || unknown.length) {
  console.error(unknown.length ? `unknown areas: ${unknown.join(", ")}` : "name the areas: --areas jvc,al-majaz");
  console.error(`known: ${AREAS.map((a) => a.slug).join(" ")}`);
  process.exit(1);
}
const maxUsd = Number(arg("max-usd", 5));
const calls = areas.length * purposes.length * sources.length;
const most = calls * rows * USD;
console.log(`${areas.length} areas, ${calls} searches of up to ${rows} listings: at most $${most.toFixed(2)}`);
if (most > maxUsd) {
  console.error(`over the $${maxUsd} limit. Use fewer areas or rows, or raise --max-usd.`);
  process.exit(1);
}
if (!process.argv.includes("--go")) {
  console.log("Nothing was requested. Add --go to run it.");
  process.exit(0);
}

const envFile = join(web, ".env.local");
const key = process.env.API_MARKET_KEY || (existsSync(envFile) && readFileSync(envFile, "utf8").match(/^API_MARKET_KEY=["']?([^"'\r\n]+)/m)?.[1]);
if (!key) {
  console.error("API_MARKET_KEY is not set");
  process.exit(1);
}

const slug = (s) => s.toLowerCase().replace(/\(.*?\)/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
/** Areas Bayut spells differently from us. */
const BAYUT = { "jumeirah-village-circle": "jumeirah-village-circle-jvc", jvc: "jumeirah-village-circle-jvc" };
const PRODUCT = { bayut: "bayut-mena", propertyfinder: "propertyfinder-mena" };
const body = (source, area, purpose) =>
  source === "bayut"
    ? { market: "AE", location: `${slug(area.emirate)}/${BAYUT[area.slug] ?? slug(area.name)}`, channel: purpose === "rent" ? "RENT" : "BUY", propertyType: "apartments", scrapeDetails: false, maxResults: rows }
    : { market: "AE", locationQuery: area.name, channel: purpose === "rent" ? "RENT" : "BUY", propertyType: "apartment", bedrooms: [0, 1, 2], maxResults: rows };

let billed = 0;
async function api(source, path, init) {
  const r = await fetch(`https://prod.api.market/api/v1/opendata-best/${PRODUCT[source]}${path}`, { ...init, headers: { "x-api-market-key": key, "content-type": "application/json" }, signal: AbortSignal.timeout(90_000) });
  billed += Number(r.headers.get("x-magicapi-billing")?.match(/API=(\d+)/)?.[1] ?? 0);
  if (!r.ok) throw new Error(`${source} answered ${r.status}`);
  return r.json();
}
/** One area can have two addresses on our site (JVC): the same place is only paid for once. */
const asked = new Map();
function search(source, area, purpose) {
  const place = BAYUT[area.slug] ?? area.slug;
  const k = `${source}:${purpose}:${place}`;
  if (!asked.has(k)) asked.set(k, read(source, area, purpose));
  return asked.get(k);
}
async function read(source, area, purpose) {
  let page = await api(source, "/v1/search", { method: "POST", body: JSON.stringify(body(source, area, purpose)) });
  const got = [...(page.rows ?? [])];
  // Still collecting, or more to read: results are read in order, never twice (a row is only paid for once).
  for (let i = 0; page.jobId && got.length < rows && (!page.done || page.hasMore) && i < 8; i++) {
    page = { jobId: page.jobId, ...(await api(source, `/v1/jobs/${page.jobId}/results?offset=${got.length}&limit=${rows - got.length}&wait=30`)) };
    got.push(...(page.rows ?? []));
  }
  return got;
}

const file = join(process.env.STAYSHAY_DATA_DIR || join(web, ".data"), "market-insights.json");
const out = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : { areas: {} };
for (const area of areas) {
  const jobs = sources.flatMap((source) => purposes.map((purpose) => ({ source, purpose })));
  const results = await Promise.all(jobs.map(async (j) => ({ ...j, rows: await search(j.source, area, j.purpose).catch((e) => (console.error(`  ${area.slug} ${j.source} ${j.purpose}: ${e.message}`), [])) })));
  const s = summarise(area, results);
  console.log(`${area.slug}: ${results.map((r) => `${r.source} ${r.purpose} ${r.rows.length}`).join(", ")}; used ${s.used}, left out ${s.dropped} ${JSON.stringify(s.why)}`);
  if (Object.keys(s.rent).length || Object.keys(s.buy).length) out.areas[area.slug] = { rent: s.rent, buy: s.buy, sources: s.sources, checkedAt: new Date().toISOString() };
  writeFileSync(`${file}.tmp`, JSON.stringify(out, null, 1));
  renameSync(`${file}.tmp`, file);
}
console.log(`billed ${billed} listings, about $${(billed * USD).toFixed(2)}. Saved ${file}`);
