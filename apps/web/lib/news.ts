import { readJson, updateJson } from "./store";

/**
 * Latest UAE property, rent, mortgage and transport news (Dec 21, founder). Headlines only: title, source, date and a
 * link to the publisher's own article. Never the article text or photos (their copyright). Pulled from the
 * publishers' public RSS feeds, refreshed lazily when a page asks and the copy is over 2 hours old.
 * Stored in STAYSHAY_DATA_DIR/news.json. `note` is an optional one-line "what it means for you" written later by
 * the nightly agent.
 */
export type NewsTopic = "property" | "rent" | "mortgage" | "transport" | "market";
export interface NewsItem {
  id: string;
  title: string;
  url: string;
  source: string;
  published: string;
  topics: NewsTopic[];
  note?: string;
}

const FEEDS: { source: string; url: string; uaeOnly: boolean }[] = [
  { source: "Arabian Business", url: "https://www.arabianbusiness.com/feed", uaeOnly: false },
  { source: "The National", url: "https://www.thenationalnews.com/arc/outboundfeeds/rss/?outputType=xml", uaeOnly: false },
  { source: "Gulf Business", url: "https://gulfbusiness.com/feed/", uaeOnly: false },
  { source: "Khaleej Times", url: "https://www.khaleejtimes.com/stories.rss", uaeOnly: true },
  { source: "Construction Week", url: "https://www.constructionweekonline.com/feed", uaeOnly: false },
];

const FILE = "news.json";
const STALE = 2 * 3600_000;
const KEEP_DAYS = 45;

const TOPIC_RE: [NewsTopic, RegExp][] = [
  ["rent", /\b(rent|rents|rental|tenant|tenants|landlord|ejari|eviction|lease|co-?living|shared housing|partition|bed ?space)\b/i],
  ["mortgage", /\b(mortgage|mortgages|home ?loan|interest rate|eibor|central bank)\b/i],
  ["transport", /\b(rta|metro|tram|salik|taxi|bus|traffic|road|roads|etihad rail|parking|commute|uber|careem)\b/i],
  ["market", /\b(dld|transactions?|prices?|sales|record|index|report|q[1-4]|investors?|golden visa)\b/i],
  ["property", /\b(real estate|property|properties|off-?plan|villa|villas|apartment|apartments|homes?|housing|developer|tower|community|emaar|damac|nakheel|sobha|aldar|meraas|binghatti|ellington|danube|azizi|rera|handover)\b/i],
];
const UAE_RE = /\b(uae|dubai|abu dhabi|sharjah|ajman|ras al khaimah|rak|fujairah|umm al quwain|emirat\w*)\b/i;
const CAT_HOT = /real estate|property|transport|dubai/i;
// Not the news people renting or buying a home need.
const NOISE = /\b(saudi|riyadh|jeddah|qatar|doha|kuwait|bahrain|oman|egypt|india|pakistan|uk|london|us|trump|iran|israel|gaza|crypto|bitcoin|football|cricket|f1|obituary|horoscope)\b/i;

const decode = (s: string) =>
  s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;|&#8217;|&rsquo;/g, "’")
    .replace(/&#8216;|&lsquo;/g, "‘")
    .replace(/&#8220;|&#8221;|&ldquo;|&rdquo;/g, '"')
    .replace(/&#8211;|&ndash;/g, "–")
    .replace(/&#8212;|&mdash;/g, "—")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/\s+/g, " ")
    .trim();

const tag = (xml: string, name: string) => xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, "i"))?.[1] ?? "";

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

/** Keeps an item only when it is about UAE homes, rent, mortgages, the property market or getting around. */
export function classify(title: string, categories: string[], uaeOnly: boolean): NewsTopic[] | null {
  const text = `${title} ${categories.join(" ")}`;
  if (NOISE.test(title) && !UAE_RE.test(title)) return null;
  if (!uaeOnly && !UAE_RE.test(text)) return null;
  const topics = TOPIC_RE.filter(([, re]) => re.test(title)).map(([t]) => t);
  if (categories.some((c) => /real estate|property/i.test(c)) && !topics.includes("property")) topics.push("property");
  if (categories.some((c) => /^transport/i.test(c)) && !topics.includes("transport")) topics.push("transport");
  // "Market" alone (a report about anything) isn't enough; it has to touch homes or money for homes.
  const core = topics.filter((t) => t !== "market");
  if (!core.length && !(topics.includes("market") && categories.some((c) => CAT_HOT.test(c)))) return null;
  return topics.length ? topics : null;
}

export function parseFeed(xml: string, source: string, uaeOnly: boolean): NewsItem[] {
  const out: NewsItem[] = [];
  for (const m of xml.matchAll(/<item[\s>]([\s\S]*?)<\/item>/g)) {
    const it = m[1];
    const title = decode(tag(it, "title"));
    const url = decode(tag(it, "link")) || decode(tag(it, "guid"));
    const date = new Date(decode(tag(it, "pubDate")) || decode(tag(it, "dc:date")));
    if (!title || !/^https:\/\//.test(url) || Number.isNaN(+date)) continue;
    const cats = [...it.matchAll(/<category[^>]*>([\s\S]*?)<\/category>/g)].map((c) => decode(c[1]));
    const topics = classify(title, cats, uaeOnly);
    if (!topics) continue;
    out.push({ id: hash(url.replace(/[?#].*$/, "")), title: title.slice(0, 220), url, source, published: date.toISOString(), topics });
  }
  return out;
}

async function fetchFeed(f: (typeof FEEDS)[number]): Promise<NewsItem[]> {
  try {
    const r = await fetch(f.url, { headers: { "user-agent": "Mozilla/5.0 (compatible; StayshayNews/1.0; +https://stayshay.com/news)", accept: "application/rss+xml, application/xml, text/xml" }, signal: AbortSignal.timeout(10_000), cache: "no-store" });
    if (!r.ok) return [];
    return parseFeed(await r.text(), f.source, f.uaeOnly);
  } catch {
    return [];
  }
}

type Store = { updatedAt: string | null; items: NewsItem[] };
let inflight: Promise<Store> | null = null;

/** Fetches every feed and merges new headlines in (notes already written are kept). */
export async function refreshNews(): Promise<Store> {
  inflight ??= (async () => {
    const fresh = (await Promise.all(FEEDS.map(fetchFeed))).flat();
    const cutoff = Date.now() - KEEP_DAYS * 86_400_000;
    return updateJson<Store>(FILE, { updatedAt: null, items: [] }, (cur) => {
      const byId = new Map(cur.items.map((i) => [i.id, i]));
      // The same story from two outlets: keep the first, by a normalised title.
      const titles = new Set(cur.items.map((i) => i.title.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 60)));
      for (const n of fresh) {
        const key = n.title.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 60);
        if (byId.has(n.id)) byId.set(n.id, { ...n, note: byId.get(n.id)!.note });
        else if (!titles.has(key)) {
          byId.set(n.id, n);
          titles.add(key);
        }
      }
      const items = [...byId.values()].filter((i) => +new Date(i.published) > cutoff).sort((a, b) => +new Date(b.published) - +new Date(a.published)).slice(0, 400);
      return { updatedAt: new Date().toISOString(), items };
    });
  })().finally(() => {
    inflight = null;
  });
  return inflight;
}

/** Latest headlines, optionally for one topic. Refreshes in the background when the copy is stale. */
export async function getNews(opts: { topic?: NewsTopic | null; limit?: number; wait?: boolean } = {}): Promise<{ updatedAt: string | null; items: NewsItem[] }> {
  let store = await readJson<Store>(FILE, { updatedAt: null, items: [] });
  const age = store.updatedAt ? Date.now() - +new Date(store.updatedAt) : Infinity;
  // wait: false (homepage): never hold the page for the feeds; show nothing this once and fetch in the background.
  if (!store.items.length && opts.wait !== false) store = await refreshNews().catch(() => store);
  else if (age > STALE) void refreshNews().catch(() => {});
  const items = opts.topic ? store.items.filter((i) => i.topics.includes(opts.topic!)) : store.items;
  return { updatedAt: store.updatedAt, items: items.slice(0, opts.limit ?? 60) };
}

export const TOPIC_LABEL: Record<NewsTopic, string> = { property: "Property", rent: "Rent", mortgage: "Mortgages", transport: "Getting around", market: "Market & prices" };
