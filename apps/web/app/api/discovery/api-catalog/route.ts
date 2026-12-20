import { SITE } from "@/lib/seo";

/** RFC 9727 API catalog at /.well-known/api-catalog (rewrite): every machine interface Stayshay offers, as a linkset. */
export function GET() {
  const link = (href: string, type: string, title: string) => ({ href: `${SITE}${href}`, type, title });
  return new Response(
    JSON.stringify({
      linkset: [
        {
          anchor: `${SITE}/mcp`,
          "service-desc": [link("/.well-known/mcp/server-card.json", "application/json", "MCP server card (Streamable HTTP, no auth)")],
          "service-doc": [link("/auth.md", "text/markdown", "How agents use and book on Stayshay"), link("/llms.txt", "text/plain", "llms.txt")],
          "service-meta": [link("/.well-known/skills/index.json", "application/json", "Agent skills index")],
        },
        {
          anchor: `${SITE}/api/public`,
          "service-desc": [link("/openapi.json", "application/json", "OpenAPI 3.1: public listings, deals, rides")],
          "service-doc": [link("/ai", "text/html", "Stayshay for AI assistants")],
        },
        {
          anchor: `${SITE}/a2a`,
          "service-desc": [link("/.well-known/agent-card.json", "application/json", "A2A agent card")],
        },
      ],
    }),
    { headers: { "content-type": "application/linkset+json", "access-control-allow-origin": "*", "cache-control": "public, max-age=3600" } },
  );
}
