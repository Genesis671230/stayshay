import { htmlToMarkdown } from "@/lib/html-to-md";
import { SITE } from "@/lib/seo";

/**
 * Markdown negotiation: proxy.ts rewrites any page requested with "Accept: text/markdown" here. Renders the page
 * from this same server and returns its words as Markdown (a few KB instead of ~600 KB of HTML).
 */
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const path = req.headers.get("x-md-path") || new URL(req.url).searchParams.get("path") || "/";
  if (!path.startsWith("/") || path.startsWith("//") || path.startsWith("/api/") || path.startsWith("/admin")) return new Response("Not found", { status: 404 });
  const r = await fetch(`http://127.0.0.1:${process.env.PORT || 3210}${path}`, { headers: { accept: "text/html", "x-stayshay-md": "1" }, redirect: "follow", cache: "no-store" }).catch(() => null);
  if (!r || !r.ok) return new Response("Not found", { status: r?.status ?? 502 });
  const md = htmlToMarkdown(await r.text(), SITE);
  return new Response(md, {
    headers: {
      "content-type": "text/markdown; charset=utf-8",
      vary: "Accept",
      "x-markdown-tokens": String(Math.ceil(md.length / 4)),
      "content-signal": "search=yes, ai-input=yes, ai-train=yes",
      link: `<${SITE}${path}>; rel="canonical"`,
      "cache-control": "public, max-age=600",
    },
  });
}
