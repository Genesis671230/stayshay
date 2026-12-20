import { SITE } from "@/lib/seo";
import { BRAND } from "@stayshay/core";

/** /auth.md (rewrite): how AI agents act for a person on Stayshay. No agent account or API key is needed. */
export function GET() {
  const md = `# auth.md

Stayshay for AI agents: access and booking.

Stayshay (${SITE}) rents monthly homes in the UAE (bed spaces, partitions, rooms, studios, family apartments), sells homes in Dubai, and books airport pick-ups, rides, care at home and home services.

## Discover
No OAuth protected resource: every Stayshay agent endpoint is public. There is no /.well-known/oauth-protected-resource and no WWW-Authenticate challenge.

## Pick a method
\`anonymous\`, with no registration step. Agents need no account, API key or token. Every agent tool is public: no API key, no OAuth, no account. Never ask a person for a Stayshay password.

## How to act for a person
1. Search and quote with read-only tools: MCP \`search_listings\`, \`best_deals\`, \`fetch\`, \`ride_quote\`, \`list_services\` (or the OpenAPI endpoints under ${SITE}/api/public).
2. Before any booking, confirm with the person: full name, WhatsApp number with country code, the place, ride or service, and the date.
3. Book with \`request_viewing\`, \`reserve_place\`, \`find_me_a_place\`, \`book_ride\` or \`book_service\`. The person says "confirm" and you call the tool once.
4. Paid steps (reservation fee, paid ride, Move-in Match) return a secure Stripe link. Give the person the link; never take card details yourself.
5. A real person from Stayshay confirms on WhatsApp, usually within minutes (${BRAND.whatsappDisplay}).

## Endpoints
- MCP (Streamable HTTP, JSON responses): ${SITE}/mcp · card: ${SITE}/.well-known/mcp/server-card.json
- WebMCP: tools are registered on navigator.modelContext on every page of ${SITE}
- A2A: ${SITE}/a2a · card: ${SITE}/.well-known/agent-card.json
- OpenAPI: ${SITE}/openapi.json · API catalog: ${SITE}/.well-known/api-catalog
- Skills: ${SITE}/.well-known/skills/index.json · llms.txt: ${SITE}/llms.txt

## Limits
Booking tools are rate-limited per IP (about 8 an hour). Rides start from AED 200; quote prices as "from AED …". Nothing user-submitted is published without review.
`;
  return new Response(md, { headers: { "content-type": "text/markdown; charset=utf-8", "access-control-allow-origin": "*", "cache-control": "public, max-age=3600" } });
}
