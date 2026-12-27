#!/usr/bin/env node
// AVIF photos (homebook serves many) don't decode on older Android phones: convert them to JPG and
// point homebook.json at the new files. Safe to re-run. Called automatically at the end of import-homebook.mjs.
import { readFile, writeFile, readdir, rename, stat, unlink } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PUB = join(ROOT, "apps/web/public");
const DATA = join(ROOT, "packages/core/src/data/homebook.json");

let converted = 0;
let shrunk = 0;
const broken = new Set();
const hb = join(PUB, "hb");
for (const dir of await readdir(hb).catch(() => [])) {
  for (const f of await readdir(join(hb, dir)).catch(() => [])) {
    const src = join(hb, dir, f);
    const avif = f.endsWith(".avif");
    // Phone originals run to several MB; the server disk is small and nothing on the site is drawn wider than this.
    if (!avif && !(/\.jpe?g$/.test(f) && (await stat(src)).size > 260_000)) continue;
    const out = avif ? src.replace(/\.avif$/, ".jpg") : `${src}.tmp`;
    try {
      await sharp(src).rotate().resize({ width: 1200, height: 1600, fit: "inside", withoutEnlargement: true }).jpeg({ quality: 74, mozjpeg: true }).toFile(out);
    } catch (e) {
      // A half-downloaded photo: leave the file, drop it from its listing.
      console.warn(`[stayshay] unreadable photo ${dir}/${f}: ${e.message.split(": ").pop()}`);
      await unlink(out).catch(() => {});
      broken.add(`/hb/${dir}/${f}`);
      continue;
    }
    if (avif) (await unlink(src), converted++);
    else (await rename(out, src), shrunk++);
  }
}

const data = JSON.parse(await readFile(DATA, "utf8").catch(() => "null"));
if (data?.listings) {
  for (const l of data.listings) l.photos = l.photos.filter((p) => !broken.has(p)).map((p) => (p.startsWith("/hb/") ? p.replace(/\.avif$/, ".jpg") : p));
  await writeFile(DATA, JSON.stringify(data));
}
console.log(`[stayshay] photos: ${converted} AVIF converted to JPG, ${shrunk} made smaller, ${broken.size} unreadable dropped`);
