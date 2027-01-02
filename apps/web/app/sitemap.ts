import { AREA_BY_SLUG, freshDate } from "@stayshay/core";
import { AIRPORTS } from "@/lib/flight-format";
import type { MetadataRoute } from "next";
import { NEAR_ME, homesFor, nearMePath } from "@/lib/near-me";
import { POSTS } from "@/lib/blog";
import { ALL_GUIDES } from "@/lib/guides";
import { EVENT_RIDES, isOver } from "@/lib/event-rides";
import { GETAWAYS, inSeason } from "@/lib/getaways";
import { HIRES } from "@/lib/hire";
import { LIFT_HUBS } from "@/lib/lift-hubs";
import { IDEA_PAGES, SHOWN } from "@/lib/supercars";
import { SERVICES } from "@/lib/services";
import { HUBS, ROLES } from "@/lib/careers";
import { RENTALS, ROUTES } from "@/lib/rides";
import { RIDE_FAMILIES, areaRidePlaces, ridePath } from "@/lib/area-rides";
import { allRidePagePaths } from "@/lib/ride-pages";
import { PROJECTS } from "@/lib/portfolio";
import { getAllListings } from "@/lib/store";
import { listSales } from "@/lib/sales";
import { publicPartners } from "@/lib/referrals";
import { COLLECTIONS, STATIONS, nearStation } from "@/lib/collections";
import { DEMAND_AREAS, DEMAND_TYPES, RENT_TYPES, SITE, absolute, liveAreas, listingUrl, rentPath } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [all, partners, sales] = await Promise.all([getAllListings(), publicPartners(), listSales()]);
  // No lastModified here: "now" on every page at every read was false, and Google ignores dates it cannot trust.
  const page = (path: string, priority: number, changeFrequency: "daily" | "weekly" | "monthly" = "daily") => ({ url: `${SITE}${path}`, changeFrequency, priority });
  const areas = liveAreas(all);
  return [
    page("", 1),
    page("/search", 0.9),
    page("/near-me", 0.9),
    ...NEAR_ME.filter((n) => n.kind !== "home" || homesFor(n, all).length).map((n) => page(nearMePath(n.slug), 0.9)),
    page("/how-it-works", 0.7, "monthly"),
    page("/deals", 0.9),
    page("/prices", 0.9, "daily"),
    page("/guides/shared-housing-law-dubai", 0.9, "weekly"),
    page("/newcomer", 0.9, "weekly"),
    page("/move-in", 0.9, "weekly"),
    page("/own-a-studio", 0.9),
    page("/buy", 0.95),
    ...sales.map((x) => ({ url: `${SITE}/buy/${x.id}`, changeFrequency: "daily" as const, priority: x.hot ? 0.9 : 0.7, images: x.photos.slice(0, 3) })),
    page("/areas", 0.8),
    page("/roommates", 0.8),
    page("/find", 0.7, "monthly"),
    page("/list", 0.7, "monthly"),
    page("/landlords", 0.7, "weekly"),
    page("/wanted", 0.7, "daily"),
    page("/blog", 0.8, "weekly"),
    page("/news", 0.7, "daily"),
    page("/mortgage-calculator", 0.8, "monthly"),
    page("/sell", 0.8, "monthly"),
    page("/ai", 0.6, "monthly"),
    page("/about", 0.4, "monthly"),
    page("/refer", 0.7, "weekly"),
    page("/manager", 0.8, "weekly"),
    page("/metro", 0.8),
    ...ALL_GUIDES.map((g) => page(g.path, g.path === "/family" || g.path === "/move" ? 0.9 : 0.8, "weekly")),
    page("/tools", 0.7, "weekly"),
    page("/swipe", 0.7),
    page("/tools/fair-rent", 0.8, "weekly"),
    page("/tools/budget", 0.8, "weekly"),
    page("/tools/move-in-cost", 0.8, "weekly"),
    page("/stayfit", 0.7),
    page("/services", 0.8, "weekly"),
    page("/care", 0.8, "weekly"),
    page("/careers", 0.7, "weekly"),
    ...ROLES.map((r) => page(`/careers/${r.slug}`, 0.6, "weekly")),
    ...ROLES.flatMap((r) => HUBS.map((h) => page(`/careers/${r.slug}/${h.slug}`, 0.5, "weekly"))),
    ...SERVICES.map((s) => page(`/services/${s.slug}`, 0.7, "monthly")),
    ...(inSeason() ? [page("/new-year", 0.9)] : []),
    page("/trips", 0.9, "weekly"),
    ...GETAWAYS.map((g) => page(`/trips/${g.slug}`, 0.8, "weekly")),
    page("/events", 0.9, "weekly"),
    ...EVENT_RIDES.map((e) => page(`/events/${e.slug}`, isOver(e) ? 0.4 : 0.8, "weekly")),
    ...LIFT_HUBS.map((h) => page(`/car-lift/to/${h.slug}`, 0.8, "weekly")),
    ...HIRES.map((h) => page(`/hire/${h.slug}`, 0.8, "weekly")),
    page("/supercars", 0.9, "weekly"),
    ...IDEA_PAGES.map((p) => page(p.path, 0.8, "weekly")),
    ...SHOWN.map((c) => page(`/supercars/${c.slug}`, 0.7, "weekly")),
    page("/transfers", 0.8, "weekly"),
    page("/flights", 0.7, "monthly"),
    ...AIRPORTS.map((a) => page(`/flights/${a.slug}`, 0.6, "monthly")),
    ...ROUTES.map((r) => page(`/transfers/${r.slug}`, 0.7, "monthly")),
    ...RIDE_FAMILIES.map((f) => page(`/${f}`, 0.8, "weekly")),
    ...RIDE_FAMILIES.flatMap((f) => areaRidePlaces().map((p) => page(ridePath(f, p), f === "airport-pickup" ? 0.8 : 0.7, "monthly"))),
    ...allRidePagePaths().map((u) => page(u, u.split("/").length <= 3 ? 0.8 : 0.6, "weekly")),
    page("/car-rental", 0.8, "weekly"),
    ...RENTALS.map((r) => page(`/car-rental/${r.slug}`, 0.7, "monthly")),
    page("/win", 0.7, "weekly"),
    page("/work", 0.8, "monthly"),
    ...PROJECTS.map((x) => page(`/work/${x.slug}`, 0.7, "monthly")),
    page("/community", 0.8, "daily"),
    ...STATIONS.filter((st) => all.some((l) => nearStation(st, l))).map((st) => page(`/metro/${st.slug}`, 0.8)),
    ...COLLECTIONS.flatMap((c) => c.types.filter((t) => all.some((l) => l.type === t && c.match(l))).map((t) => page(`${rentPath(t)}/${c.slug}`, 0.8))),
    page("/partners", 0.6, "weekly"),
    page("/agencies", 0.6, "weekly"),
    ...partners.map((p) => page(`/partners/${p.code.toLowerCase()}`, 0.5, "weekly")),
    ...RENT_TYPES.map((t) => page(rentPath(t), 0.9)),
    ...areas.map(({ area }) => page(`/areas/${area.slug}`, 0.8)),
    ...areas.flatMap(({ area, types }) => RENT_TYPES.filter((t) => types[t]).map((t) => page(rentPath(t, area.slug), 0.8))),
    // Proven-demand studio and room pages, indexed even while empty (24h match).
    ...[...DEMAND_AREAS].filter((slug) => AREA_BY_SLUG.has(slug)).flatMap((slug) => [...DEMAND_TYPES].filter((t) => !areas.some(({ area, types }) => area.slug === slug && types[t])).map((t) => page(rentPath(t, slug), 0.7))),
    ...POSTS.map((p) => ({ url: `${SITE}/blog/${p.slug}`, lastModified: new Date(p.updated), changeFrequency: "weekly" as const, priority: 0.7 })),
    ...all.map((l) => ({ url: listingUrl(l), lastModified: freshDate(l) ?? undefined, changeFrequency: "daily" as const, priority: 0.6, images: l.photos.slice(0, 3).map(absolute) })),
  ];
}
