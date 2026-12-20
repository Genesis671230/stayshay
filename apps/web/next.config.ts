import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@stayshay/core"],
  images: {
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
  },
  async headers() {
    // RSC prefetch payloads must never be indexed or counted as pages (see app/robots.ts).
    return [
      { source: "/:path*", has: [{ type: "query", key: "_rsc" }], headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      { source: "/:path*", has: [{ type: "header", key: "rsc" }], headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
  async rewrites() {
    return [
      { source: "/.well-known/ai-plugin.json", destination: "/api/discovery/ai-plugin" },
      { source: "/.well-known/mcp.json", destination: "/api/discovery/mcp" },
      { source: "/.well-known/mcp/server-card.json", destination: "/api/discovery/mcp" },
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
