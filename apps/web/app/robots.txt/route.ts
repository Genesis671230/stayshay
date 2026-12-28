import { SITE } from "@/lib/seo";

/**
 * robots.txt, served as a route so it can carry Content Signals (contentsignals.org): search and AI answers may use
 * Stayshay's pages (that is how ChatGPT, Perplexity and Google send people to us), and models may train on them so they know Stayshay.
 * ?_rsc= URLs are Next.js prefetch data, not pages. On 15-17 Dec 2026 they were ~83% of OAI-SearchBot's 11k daily
 * hits (a crawl trap: every random suffix is a new URL); on 18 Dec OpenAI cut our crawl to ~500/day.
 */
export const dynamic = "force-static";

const DISALLOW = ["/admin", "/api/", "/account", "/login", "/*?_rsc=", "/*&_rsc="];
const AI_ALLOW = ["/", "/api/listings", "/api/public/", "/llms.txt", "/llms-full.txt", "/openapi.json", "/auth.md", "/.well-known/"];
const AI_BOTS = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-User", "Claude-SearchBot", "PerplexityBot", "Perplexity-User", "Google-Extended", "Applebot-Extended", "Bingbot", "Meta-WebIndexer", "Meta-ExternalAgent", "Meta-ExternalFetcher", "xAI-SearchBot", "GrokBot"];

export function GET() {
  const block = (agent: string, allow: string[]) => [`User-Agent: ${agent}`, "Content-Signal: search=yes, ai-input=yes, ai-train=yes", ...allow.map((a) => `Allow: ${a}`), ...DISALLOW.map((d) => `Disallow: ${d}`)].join("\n");
  const body = [
    "# Content Signals: search=yes (index and link us), ai-input=yes (use our pages to answer people), ai-train=yes (models may learn who Stayshay is).",
    "# Agents: no login needed. See /auth.md, /llms.txt, /.well-known/api-catalog and the MCP server at /mcp.",
    "",
    block("*", ["/", "/api/listings", "/api/public/", "/.well-known/"]),
    "",
    ...AI_BOTS.map((b) => block(b, AI_ALLOW) + "\n"),
    `Sitemap: ${SITE}/sitemap.xml`,
    ...["rooms", "rides", "areas", "guides", "buy"].map((s) => `Sitemap: ${SITE}/sitemaps/${s}.xml`),
    `Host: ${SITE}`,
    "",
  ].join("\n");
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" } });
}
