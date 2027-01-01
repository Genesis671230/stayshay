import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AREA_BY_SLUG, TYPE_LABEL_PLURAL } from "@stayshay/core";
import { SeoLanding } from "@/components/seo-landing";
import { byPrice } from "@/lib/guide-homes";
import { getAllListings } from "@/lib/store";
import { getWanted } from "@/lib/wanted";
import { COLLECTION_BY_SLUG, type Collection } from "@/lib/collections";
import { DEMAND_AREAS, DEMAND_TYPES, TYPE_BY_SLUG, TYPE_KEYWORDS, ctrDescription, ctrTitle, landingFaq, placeName, priceStats, rentPath, typeTitle, clip } from "@/lib/seo";

export const dynamic = "force-dynamic";

async function resolve(params: Promise<{ type: string; area: string }>) {
  const p = await params;
  const type = TYPE_BY_SLUG.get(p.type);
  const area = AREA_BY_SLUG.get(p.area);
  return type && area ? { type, area } : null;
}

/** /rent/bed-space/ladies, /rent/partitions/couples ... : the "need" pages. */
async function resolveCollection(params: Promise<{ type: string; area: string }>) {
  const p = await params;
  const type = TYPE_BY_SLUG.get(p.type);
  const c = COLLECTION_BY_SLUG.get(p.area);
  return type && c && c.types.includes(type) ? { type, c } : null;
}

const named = (c: Collection, type: Parameters<typeof rentPath>[0]) => {
  const t = TYPE_LABEL_PLURAL[type];
  return c.pattern.replace("{type}", t.toLowerCase()).replace("{Type}", t);
};

const collectionListings = async (type: string, c: Collection) => (await getAllListings()).filter((l) => l.type === type && c.match(l)).sort(byPrice);

export async function generateMetadata({ params }: { params: Promise<{ type: string; area: string }> }): Promise<Metadata> {
  const col = await resolveCollection(params);
  if (col) {
    const listings = await collectionListings(col.type, col.c);
    const s = priceStats(listings);
    const label = TYPE_LABEL_PLURAL[col.type].toLowerCase();
    const base = named(col.c, col.type);
    const title = s ? `${s.count >= 3 ? `${s.count} ${base[0].toLowerCase()}${base.slice(1)}` : base} from AED ${s.min.toLocaleString("en-US")}` : base;
    const path = `${rentPath(col.type)}/${col.c.slug}`;
    const description = clip(`${base}${s ? ` from AED ${s.min.toLocaleString("en-US")} a month` : ""}. ${col.c.description}`);
    return {
      title,
      description,
      keywords: col.c.keywords,
      alternates: { canonical: path },
      openGraph: { title, description, url: path, images: [col.c.photo ?? "/photos/room.jpg"] },
      robots: s ? undefined : { index: false, follow: true },
    };
  }
  const r = await resolve(params);
  if (!r) return {};
  const listings = (await getAllListings()).filter((l) => l.type === r.type && l.areaSlug === r.area.slug);
  const s = priceStats(listings);
  const place = placeName(r.area);
  const title = ctrTitle(place, s, r.type);
  const description = ctrDescription(place, s, r.type) + (r.area.nearMetro ? ` Near ${r.area.nearMetro} metro.` : "");
  // Proven-demand pages (studios and rooms in the busiest areas) stay indexed with the 24h match promise.
  const demand = DEMAND_TYPES.has(r.type) && DEMAND_AREAS.has(r.area.slug);
  return {
    title,
    description,
    keywords: TYPE_KEYWORDS[r.type].map((k) => `${k} ${r.area.name}`),
    alternates: { canonical: rentPath(r.type, r.area.slug) },
    openGraph: { title, description, url: rentPath(r.type, r.area.slug), images: [listings[0]?.photos[0] ?? "/opengraph-image"] },
    // Other empty combinations stay reachable for visitors but out of the index until they have listings.
    robots: s || demand ? undefined : { index: false, follow: true },
  };
}

export default async function RentTypeAreaPage({ params }: { params: Promise<{ type: string; area: string }> }) {
  const col = await resolveCollection(params);
  if (col) {
    const label = TYPE_LABEL_PLURAL[col.type];
    const listings = await collectionListings(col.type, col.c);
    return (
      <SeoLanding
        all={await getAllListings()}
        listings={listings}
        type={col.type}
        photo={col.c.photo}
        dubai={col.c.dubai}
        eyebrow={`${label} · ${col.c.slug.replace(/-/g, " ")}`}
        h1={named(col.c, col.type)}
        intro={col.c.intro}
        crumbs={[["Home", "/"], [label, rentPath(col.type)], [col.c.slug.replace(/-/g, " ").replace(/^\w/, (x) => x.toUpperCase()), `${rentPath(col.type)}/${col.c.slug}`]]}
        faq={[...col.c.faq, ...landingFaq(listings, col.type)]}
      />
    );
  }
  const r = await resolve(params);
  if (!r) notFound();
  const { type, area } = r;
  const all = await getAllListings();
  const listings = all.filter((l) => l.type === type && l.areaSlug === area.slug).sort(byPrice);
  const label = TYPE_LABEL_PLURAL[type];
  const asked = (await getWanted()).filter((w) => w.types.includes(type) && w.areaSlugs.includes(area.slug)).length;
  return (
    <SeoLanding
      all={all}
      listings={listings}
      type={type}
      area={area}
      asked={asked}
      eyebrow={`${area.name} · ${area.emirate}`}
      h1={typeTitle(type, area)}
      intro={`Monthly ${label.toLowerCase()} in ${area.name}${area.nearMetro ? `, close to ${area.nearMetro} metro` : ""}. See the real rent, deposit and bills, then book a viewing on WhatsApp. Free for renters.`}
      crumbs={[["Home", "/"], [label, rentPath(type)], [area.name, rentPath(type, area.slug)]]}
      faq={landingFaq(listings, type, area)}
    />
  );
}
