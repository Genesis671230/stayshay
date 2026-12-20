import type { MetadataRoute } from "next";
import { SITE } from "@/lib/seo";

// Search engines and AI assistants (ChatGPT, Claude, Perplexity, Gemini…) are all welcome on public pages.
export default function robots(): MetadataRoute.Robots {
  // ?_rsc= URLs are Next.js prefetch data, not pages. On 15-17 Dec 2026 they were ~83% of OAI-SearchBot's
  // 11k daily hits (a crawl trap: every random suffix is a new URL); on 18 Dec OpenAI cut our crawl to ~500/day.
  const disallow = ["/admin", "/api/", "/account", "/login", "/*?_rsc=", "/*&_rsc="];
  return {
    rules: [
      { userAgent: "*", allow: ["/", "/api/listings", "/api/public/"], disallow },
      ...["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-User", "Claude-SearchBot", "PerplexityBot", "Perplexity-User", "Google-Extended", "Applebot-Extended", "Bingbot"].map((userAgent) => ({
        userAgent,
        allow: ["/", "/api/listings", "/api/public/", "/llms.txt", "/llms-full.txt", "/openapi.json"],
        disallow,
      })),
    ],
    sitemap: [`${SITE}/sitemap.xml`, ...["rooms", "rides", "areas", "guides", "buy"].map((s) => `${SITE}/sitemaps/${s}.xml`)],
    host: SITE,
  };
}
