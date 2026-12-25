#!/usr/bin/env node
// Prices every ride page the way its own form does. One page without a price fails the build.
//   node scripts/check-ride-prices.mjs                             the code in this folder
//   node scripts/check-ride-prices.mjs --url https://stayshay.com  the same trips against a running site
import "./ts-hooks.mjs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const web = join(dirname(fileURLToPath(import.meta.url)), "../apps/web");
process.chdir(web); // lib/geo.ts reads data/geo from the web app's folder
const { ROUTES, PLACES, AREA_PLACES, routeFare, spotFor } = await import(`file://${web}/lib/rides.ts`);
const { readPoint } = await import(`file://${web}/lib/geo.ts`);
const { quoteTrip } = await import(`file://${web}/lib/ride-quote.ts`);
const { airportPin } = await import(`file://${web}/lib/trips.ts`);

const at = process.argv.indexOf("--url");
const url = at > 0 ? process.argv[at + 1].replace(/\/$/, "") : null;
const quote = async (from, to) => {
  if (!url) {
    const a = readPoint(from);
    const b = readPoint(to);
    return a && b ? quoteTrip(a, b) : null;
  }
  const r = await fetch(`${url}/api/ride/quote`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ from, to }) });
  return (await r.json().catch(() => null))?.quote ?? null;
};

const bad = [];
let n = 0;
const expect = async (page, from, to, fare) => {
  n++;
  const q = await quote(from, to);
  // The live site only gives the route before a booking; fares are checked against the code.
  if (url) return void (q?.km || bad.push(`${page}: no route`));
  if (!q?.price) bad.push(`${page}: no price`);
  else if (fare && q.price !== fare) bad.push(`${page}: form says AED ${q.price}, page says AED ${fare}`);
};

for (const r of ROUTES) {
  await expect(`/transfers/${r.slug}`, spotFor(r.from), spotFor(r.to), routeFare(r));
  // Links, saved forms and AI tools send names alone.
  await expect(`/transfers/${r.slug} (by name)`, { name: r.from.name }, { name: r.to.name }, routeFare(r));
}
for (const p of AREA_PLACES) {
  await expect(`/airport-pickup/${p.area}`, airportPin("dxb"), spotFor(p));
  await expect(`/car-lift/${p.area}`, spotFor(p), spotFor(p.key === "business-bay" ? PLACES.deira : PLACES["business-bay"]));
}
if (!url) for (const p of Object.values(PLACES)) for (const name of [p.name, p.short, ...(p.aliases ?? [])]) if (readPoint(name)?.id !== p.key) bad.push(`"${name}" does not lead to ${p.key}`);

console.log(`${n} quotes for ${ROUTES.length} transfer pages and ${AREA_PLACES.length} areas${url ? ` on ${url}` : ""}: ${bad.length ? `${bad.length} problems` : "all priced"}`);
if (bad.length) {
  console.error(bad.slice(0, 40).join("\n"));
  process.exit(1);
}
