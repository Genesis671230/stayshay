#!/usr/bin/env node
// Push stayshay.com URLs to IndexNow (Bing, Yandex, Seznam, Naver; Bing shares with Copilot/ChatGPT search).
// Usage: node scripts/indexnow.mjs            -> only sitemap URLs never sent before (new pages), max 200 a run
//        node scripts/indexnow.mjs /family /move/uk   -> only these paths (pages whose content changed)
// Dec 19 2026: Bing Webmaster flagged "Avoid IndexNow Batch Mode" because every deploy re-sent the whole sitemap.
// Sent URLs are remembered in .cache/indexnow-sent.json; the first run only records the sitemap and sends nothing.
// The key file lives at apps/web/public/<key>.txt and is served from the site root.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SITE = process.env.PUBLIC_BASE_URL || "https://stayshay.com";
const pub = join(dirname(fileURLToPath(import.meta.url)), "../apps/web/public");
const key = readdirSync(pub).find((f) => /^[0-9a-f]{32}\.txt$/.test(f))?.slice(0, -4);
if (!key) throw new Error("No IndexNow key file in apps/web/public");

const MAX = 200;
const state = join(dirname(fileURLToPath(import.meta.url)), "../.cache/indexnow-sent.json");
let urls = process.argv.slice(2).map((p) => (p.startsWith("http") ? p : SITE + p));
if (!urls.length) {
  const xml = await (await fetch(`${SITE}/sitemap.xml`)).text();
  const live = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  mkdirSync(dirname(state), { recursive: true });
  if (!existsSync(state)) {
    writeFileSync(state, JSON.stringify(live));
    console.log(`IndexNow: recorded ${live.length} sitemap URLs, nothing sent (they were all sent before)`);
    process.exit(0);
  }
  const sent = new Set(JSON.parse(readFileSync(state, "utf8")));
  urls = live.filter((u) => !sent.has(u)).slice(0, MAX);
  if (!urls.length) {
    console.log("IndexNow: no new URLs");
    process.exit(0);
  }
  writeFileSync(state, JSON.stringify([...sent, ...urls]));
}
const host = new URL(SITE).host;
{
  const batch = urls.slice(0, MAX);
  const r = await fetch("https://www.bing.com/indexnow", {
    method: "POST",
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host, key, keyLocation: `${SITE}/${key}.txt`, urlList: batch }),
  });
  console.log(`IndexNow: ${batch.length} URLs -> ${r.status} ${r.statusText}`);
}
