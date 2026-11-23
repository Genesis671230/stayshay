#!/usr/bin/env node
/**
 * Pulls haus & haus public JSON (off-plan projects + sample listings) into STAYSHAY_DATA_DIR/partners/hausandhaus/.
 * haus & haus agreed to this data being used for internal team testing and stakeholder demos only:
 * it is shown at /admin/projects (admin-only, noindex), never committed to this public repo, never published.
 *
 *   STAYSHAY_DATA_DIR=... node scripts/import-hausandhaus.mjs
 */
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const DIR = join(process.env.STAYSHAY_DATA_DIR || join(process.cwd(), "apps/web/.data"), "partners", "hausandhaus");
const SOURCES = {
  "projects.json": "https://www.hausandhaus.com/global-newdev.json",
  "listings.json": "https://www.hausandhaus.com/page-data/sq/d/3841150078.json",
};

await mkdir(DIR, { recursive: true });
for (const [file, url] of Object.entries(SOURCES)) {
  const res = await fetch(url, { headers: { "user-agent": "Mozilla/5.0 (Stayshay partner import)" } });
  if (!res.ok) throw new Error(`${url} -> ${res.status}`);
  const body = await res.text();
  JSON.parse(body); // refuse to save anything that isn't JSON
  await writeFile(join(DIR, file), body);
  console.log(`${file}: ${(body.length / 1024).toFixed(0)} KB`);
}
await writeFile(join(DIR, "meta.json"), JSON.stringify({ importedAt: new Date().toISOString(), sources: SOURCES }, null, 2));
console.log(`saved to ${DIR}`);
