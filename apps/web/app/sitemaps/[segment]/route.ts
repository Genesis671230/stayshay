import sitemap from "@/app/sitemap";
import { SITE } from "@/lib/seo";

export const dynamic = "force-dynamic";

/**
 * Segmented sitemaps (rooms, rides, areas, guides) so Search Console reports indexing per page family.
 * They are slices of /sitemap.xml, which stays the complete list.
 */
const SEGMENTS: Record<string, (path: string) => boolean> = {
  "rooms.xml": (p) => /^\/(listing|rent|roommates|deals|search|find|family|swipe)(\/|$)/.test(p),
  "rides.xml": (p) => /^\/(transfers|car-rental|airport-pickup|car-lift|car-service|rides|flights)(\/|$)/.test(p),
  "areas.xml": (p) => /^\/(areas|metro|neighbourhoods|prices)(\/|$)/.test(p),
  "guides.xml": (p) => /^\/(blog|guides|move|move-in|newcomer|tools|services|work)(\/|$)/.test(p),
  "buy.xml": (p) => /^\/(buy|own-a-studio)(\/|$)/.test(p),
};

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

export async function GET(_: Request, { params }: { params: Promise<{ segment: string }> }) {
  const { segment } = await params;
  const pick = SEGMENTS[segment];
  if (!pick) return new Response("Not found", { status: 404 });
  const urls = (await sitemap()).filter((u) => pick(u.url.slice(SITE.length) || "/"));
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `<url><loc>${esc(u.url)}</loc>${u.lastModified ? `<lastmod>${new Date(u.lastModified).toISOString()}</lastmod>` : ""}</url>`)
    .join("\n")}\n</urlset>\n`;
  return new Response(body, { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" } });
}

