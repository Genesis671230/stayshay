// AEO check: asks ChatGPT (OpenAI API, with web search, the same retrieval ChatGPT search uses) each question
// from docs/aeo/questions.json, 10 at a time, and records whether stayshay.com is cited or named, and which
// other sites are. Asking does not train ChatGPT; this measures where we show up, so we know which pages to fix.
//
//   OPENAI_API_KEY=sk-... node scripts/aeo/check.mjs                 # all 1,000
//   OPENAI_API_KEY=sk-... node scripts/aeo/check.mjs --limit 50 --category rides
//   AEO_MODEL=gpt-4.1-mini (default) · AEO_CONCURRENCY=10 (default)
//
// Output: docs/aeo/results-YYYY-MM-DD.jsonl (one line per question) and docs/aeo/report-YYYY-MM-DD.md.
// Re-running the same day skips questions already answered, so it can be stopped and resumed.
import { appendFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";

const KEY = process.env.OPENAI_API_KEY;
if (!KEY) {
  console.error("Set OPENAI_API_KEY (an OpenAI API key with credit). Nothing was sent.");
  process.exit(1);
}
const MODEL = process.env.AEO_MODEL || "gpt-4.1-mini";
const CONC = Number(process.env.AEO_CONCURRENCY || 10);
const arg = (k) => {
  const i = process.argv.indexOf(`--${k}`);
  return i > 0 ? process.argv[i + 1] : undefined;
};
const dir = new URL("../../docs/aeo/", import.meta.url);
const day = new Date().toISOString().slice(0, 10);
const outFile = new URL(`results-${day}.jsonl`, dir);
const reportFile = new URL(`report-${day}.md`, dir);

let qs = JSON.parse(readFileSync(new URL("questions.json", dir), "utf8"));
if (arg("category")) qs = qs.filter((q) => q.category === arg("category"));
const done = new Set(existsSync(outFile) ? readFileSync(outFile, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l).id) : []);
qs = qs.filter((q) => !done.has(q.id)).slice(0, Number(arg("limit") || 1e9));
console.log(`${qs.length} questions to ask (${done.size} already done today), ${CONC} at a time, model ${MODEL}`);

const host = (u) => {
  try {
    return new URL(u).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
};

async function ask(q, tries = 3) {
  const r = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: { authorization: `Bearer ${KEY}`, "content-type": "application/json" },
    body: JSON.stringify({ model: MODEL, tools: [{ type: "web_search" }], input: `I live in the UAE. ${q}` }),
  });
  if (r.status === 429 && tries) {
    await new Promise((s) => setTimeout(s, 4000 * (4 - tries)));
    return ask(q, tries - 1);
  }
  if (!r.ok) throw new Error(`${r.status} ${(await r.text()).slice(0, 200)}`);
  const j = await r.json();
  let text = "";
  const urls = [];
  for (const item of j.output ?? [])
    for (const c of item.content ?? []) {
      if (c.type === "output_text") {
        text += c.text;
        for (const a of c.annotations ?? []) if (a.url) urls.push(a.url);
      }
    }
  return { text, urls };
}

let i = 0;
async function worker() {
  while (i < qs.length) {
    const q = qs[i++];
    try {
      const { text, urls } = await ask(q.q);
      const domains = [...new Set(urls.map(host).filter(Boolean))];
      const cited = domains.includes("stayshay.com");
      const named = /stayshay/i.test(text);
      const rec = { id: q.id, category: q.category, q: q.q, cited, named, rank: cited ? domains.indexOf("stayshay.com") + 1 : null, domains, answer: text.slice(0, 1200) };
      appendFileSync(outFile, JSON.stringify(rec) + "\n");
      console.log(`${cited ? "✅" : named ? "🟡" : "  "} #${q.id} ${q.q}`);
    } catch (e) {
      console.log(`⚠️  #${q.id} ${e.message}`);
    }
  }
}
await Promise.all(Array.from({ length: CONC }, worker));

// Report over everything answered today.
const rows = readFileSync(outFile, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
const cats = {};
const comp = {};
for (const r of rows) {
  const c = (cats[r.category] ??= { n: 0, cited: 0, named: 0 });
  c.n++;
  c.cited += r.cited ? 1 : 0;
  c.named += r.named ? 1 : 0;
  for (const d of r.domains) if (d !== "stayshay.com") comp[d] = (comp[d] ?? 0) + 1;
}
const pct = (a, b) => (b ? `${Math.round((100 * a) / b)}%` : "—");
const md = [
  `# AEO report ${day} (${MODEL}, web search)`,
  "",
  `${rows.length} questions. Stayshay cited as a source in ${pct(rows.filter((r) => r.cited).length, rows.length)}, named in the answer in ${pct(rows.filter((r) => r.named).length, rows.length)}.`,
  "",
  "| Category | Asked | Cited | Named |",
  "| --- | ---: | ---: | ---: |",
  ...Object.entries(cats).map(([k, c]) => `| ${k} | ${c.n} | ${pct(c.cited, c.n)} | ${pct(c.named, c.n)} |`),
  "",
  "## Sites ChatGPT cites instead (top 30)",
  "",
  ...Object.entries(comp)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 30)
    .map(([d, n]) => `- ${d}: ${n}`),
  "",
  "## Questions where we are missing (first 60): each needs a page that answers it directly",
  "",
  ...rows
    .filter((r) => !r.cited)
    .slice(0, 60)
    .map((r) => `- [${r.category}] ${r.q} → cited: ${r.domains.slice(0, 3).join(", ") || "none"}`),
].join("\n");
writeFileSync(reportFile, md + "\n");
console.log(`\nReport: docs/aeo/report-${day}.md`);
