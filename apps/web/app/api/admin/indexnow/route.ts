import { NextResponse } from "next/server";
import { adminAllowed } from "@/lib/admin-guard";
import { SITE } from "@/lib/seo";
import sitemap from "@/app/sitemap";

export const dynamic = "force-dynamic";

/** The IndexNow key is public by design: it is served at /<key>.txt so Bing can check we own the site. */
const KEY = "542bab2e3c08eac01c992b752fd5e5b6";

/** Send every sitemap URL (or the paths given) to IndexNow: Bing, Yandex, Seznam, Naver. Bing feeds Copilot and ChatGPT search. */
export async function POST(req: Request) {
  if (!(await adminAllowed())) return NextResponse.json({ error: "Not allowed" }, { status: 401 });
  const b = (await req.json().catch(() => null)) as { paths?: string[] } | null;
  const urls = b?.paths?.length ? b.paths.slice(0, 1000).map((p) => (p.startsWith("http") ? p : `${SITE}${p.startsWith("/") ? "" : "/"}${p}`)) : (await sitemap()).map((e) => e.url);
  const host = new URL(SITE).host;
  const out: string[] = [];
  for (let i = 0; i < urls.length; i += 10000) {
    const batch = urls.slice(i, i + 10000);
    const r = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList: batch }),
      signal: AbortSignal.timeout(20_000),
    }).catch((e: Error) => ({ status: 0, statusText: e.message }) as Response);
    out.push(`${batch.length} URLs → ${r.status} ${r.statusText}`);
  }
  return NextResponse.json({ ok: true, sent: urls.length, result: out.join(", ") });
}
