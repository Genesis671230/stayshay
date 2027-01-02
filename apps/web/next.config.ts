import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Deploys build into a side folder (NEXT_DIST_DIR=.next-new) and swap it in, so the live site never
  // serves from a half-written .next (that caused 500s/502s during every deploy). See scripts/deploy.sh.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // The 2 GB server runs out of memory type-checking during a build (Dec 21: the build was OOM-killed and the live
  // site stalled). deploy.sh type-checks locally first, then builds on the server with SKIP_TYPECHECK=1.
  typescript: { ignoreBuildErrors: process.env.SKIP_TYPECHECK === "1" },
  // The server is slow while it builds; 60 s per page was too short and pages were retried (Dec 28).
  staticPageGenerationTimeout: 180,
  // Fewer pages at once keeps the build under the server's memory (killed twice on Dec 28 at eight at a time).
  experimental: { staticGenerationMaxConcurrency: Number(process.env.BUILD_PAGES_AT_ONCE) || 8 },
  transpilePackages: ["@stayshay/core"],
  images: {
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
  },
  async headers() {
    // RSC prefetch payloads must never be indexed or counted as pages (see app/robots.ts).
    // RFC 8288 Link headers: point agents at the machine interfaces from every page.
    const agentLinks = [
      '</.well-known/api-catalog>; rel="api-catalog"',
      '</.well-known/mcp/server-card.json>; rel="service-desc"; type="application/json"; title="MCP server"',
      '</openapi.json>; rel="service-desc"; type="application/json"; title="OpenAPI"',
      '</auth.md>; rel="service-doc"; type="text/markdown"',
      '</llms.txt>; rel="describedby"; type="text/plain"',
      '</.well-known/agent-card.json>; rel="agent-card"',
      '</sitemap.xml>; rel="sitemap"',
    ].join(", ");
    return [
      { source: "/((?!_next/|api/).*)", headers: [{ key: "Link", value: agentLinks }] },
      { source: "/:path*", has: [{ type: "query", key: "_rsc" }], headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      { source: "/:path*", has: [{ type: "header", key: "rsc" }], headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
  async rewrites() {
    return [
      { source: "/.well-known/ai-plugin.json", destination: "/api/discovery/ai-plugin" },
      { source: "/.well-known/mcp.json", destination: "/api/discovery/mcp" },
      { source: "/.well-known/mcp/server-card.json", destination: "/api/discovery/mcp" },
      { source: "/.well-known/api-catalog", destination: "/api/discovery/api-catalog" },
      { source: "/auth.md", destination: "/api/discovery/auth-md" },
      { source: "/.well-known/agent-card.json", destination: "/api/discovery/agent-card" },
      { source: "/.well-known/agent.json", destination: "/api/discovery/agent-card" },
      { source: "/a2a", destination: "/api/a2a" },
      { source: "/.well-known/skills/index.json", destination: "/api/discovery/skills" },
      { source: "/.well-known/skills/:name/SKILL.md", destination: "/api/discovery/skills/:name" },
    ];
  },
  async redirects() {
    // Friendly short URLs people (and assistants) guess.
    return [
      { source: "/bed-space", destination: "/rent/bed-space", permanent: true },
      { source: "/bed-spaces", destination: "/rent/bed-space", permanent: true },
      { source: "/partitions", destination: "/rent/partitions", permanent: true },
      { source: "/rooms", destination: "/rent/rooms", permanent: true },
      { source: "/studios", destination: "/rent/studios", permanent: true },
      { source: "/guides", destination: "/blog", permanent: true },
      // Old/guessed area slugs seen 404ing in the logs.
      { source: "/areas/barsha-heights-tecom", destination: "/areas/al-barsha-heights", permanent: true },
      { source: "/areas/tecom", destination: "/areas/al-barsha-heights", permanent: true },
      { source: "/areas/barsha-heights", destination: "/areas/al-barsha-heights", permanent: true },
      { source: "/areas/silicon-oasis", destination: "/areas/dubai-silicon-oasis-dso", permanent: true },
      { source: "/areas/dubai-silicon-oasis", destination: "/areas/dubai-silicon-oasis-dso", permanent: true },
      { source: "/areas/al-nahda-2", destination: "/areas/al-nahda-dubai", permanent: true },
      { source: "/areas/al-qusais-1", destination: "/areas/al-qusais", permanent: true },
      { source: "/areas/al-muraqqabat", destination: "/areas/muraqqabat", permanent: true },
      // Area names from old imports that Google still asks for (404s in Search Console, 2 Jan 2027).
      { source: "/:family(areas|community)/dubai-south", destination: "/blog/dubai-south-rooms-airport-workers", permanent: true },
      { source: "/rent/:type/dubai-south", destination: "/blog/dubai-south-rooms-airport-workers", permanent: true },
      { source: "/:family(areas|community)/jumeirah-1", destination: "/:family/jumeirah", permanent: true },
      { source: "/:family(areas|community)/al-barsha-south-arjan", destination: "/:family/al-barsha-south", permanent: true },
      { source: "/:family(areas|community)/ras-al-khor-industrial-area", destination: "/:family", permanent: true },
      { source: "/rent/:type/ras-al-khor-industrial-area", destination: "/rent/:type", permanent: true },
      // Guessed housing addresses that were 404s on Dec 28.
      { source: "/rent", destination: "/search", permanent: false },
      { source: "/rent/studio", destination: "/rent/studios", permanent: true },
      { source: "/rent/bed-spaces", destination: "/rent/bed-space", permanent: true },
      { source: "/list-your-place", destination: "/list", permanent: true },
      // Ride addresses people and AI assistants guess (Dec 20: /monthly-car-lift and friends were 404s).
      { source: "/monthly-car-lift", destination: "/car-lift", permanent: true },
      { source: "/monthly-car-lift/:area", destination: "/car-lift/:area", permanent: true },
      { source: "/car-lift-dubai", destination: "/car-lift", permanent: true },
      { source: "/carlift", destination: "/car-lift", permanent: true },
      { source: "/car-lifts", destination: "/car-lift", permanent: true },
      { source: "/pick-and-drop", destination: "/car-lift", permanent: true },
      { source: "/pick-drop", destination: "/car-lift", permanent: true },
      { source: "/office-transport", destination: "/car-lift", permanent: true },
      { source: "/monthly-transport", destination: "/car-rental/monthly-transport-dubai", permanent: true },
      { source: "/airport-transfer", destination: "/transfers", permanent: true },
      { source: "/airport-transfers", destination: "/transfers", permanent: true },
      { source: "/airport-pickups", destination: "/airport-pickup", permanent: true },
      { source: "/airport-taxi", destination: "/transfers", permanent: true },
      { source: "/car-with-driver", destination: "/car-service", permanent: true },
      { source: "/chauffeur", destination: "/car-rental/chauffeur-service-dubai", permanent: true },
      { source: "/rent-a-car", destination: "/car-rental", permanent: true },
      { source: "/car-hire", destination: "/car-rental", permanent: true },
    ];
  },
};

export default nextConfig;
