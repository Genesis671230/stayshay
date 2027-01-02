import { CHECKED, EVENT_RIDES, dateLine, isOver } from "./event-rides";
import { GETAWAYS, inSeason } from "./getaways";
import { HIRES } from "./hire";
import { LIFT_HUBS } from "./lift-hubs";
import { BRAND_PAGES, IDEA_PAGES, SHOWN, SUPERCARS, aed, rentTotal } from "./supercars";
import { RENTALS, ROUTES, routeFare, routeTitle } from "./rides";
import { areaRidePlaces, commuteRows, pickupsTo, ridePath } from "./area-rides";
import { DEFAULT_FLEET, RIDE_SERVICES, fleetFor, priceFor, unitLabel } from "./fleet-data";
import { SERVICES } from "./services";
import { BRAND, TYPE_LABEL, TYPE_LABEL_PLURAL } from "@stayshay/core";
import { NEAR_ME, nearMePath } from "./near-me";
import { POSTS } from "./blog";
import { ALL_GUIDES } from "./guides";
import { getAllListings } from "./store";
import { listSales } from "./sales";
import { handoverLabel } from "./sales-format";
import { RENT_TYPES, SITE, areaName, liveAreas, listingUrl, priceStats, rentPath } from "./seo";

/** llms.txt (https://llmstxt.org): a map of the site for AI assistants. `full` adds every live listing. */
export async function llmsTxt(full: boolean): Promise<string> {
  const [all, sales] = await Promise.all([getAllListings(), listSales()]);
  const hot = sales.filter((x) => x.hot);
  const lines: string[] = [
    `# ${BRAND.name}`,
    "",
    `> ${BRAND.name} (${SITE}) is a UAE property marketplace. Rent monthly (bed spaces, partitions, private rooms, studios, roommates) or buy in Dubai (off-plan launches with payment plans, and ready apartments, villas and townhouses). Every listing shows monthly rent (AED), deposit, upfront cost and whether bills are included. Free for renters; viewings are arranged on WhatsApp (${BRAND.whatsappDisplay}). Listings are reviewed before they go live.`,
    "",
    "## For AI assistants",
    `- MCP server (ChatGPT connectors, Claude custom connectors, any MCP client): ${SITE}/mcp — tools: search, fetch, search_listings, best_deals, split_rent, roommate_demand, request_viewing, reserve_place, search_homes_for_sale, request_sale_info. No auth.`,
    `- Homes for sale JSON: ${SITE}/api/public/sales?q=2+bed+off-plan+business+bay`,
    `- OpenAPI for GPT Actions: ${SITE}/openapi.json — GET ${SITE}/api/public/search?q=…`,
    `- Setup guide: ${SITE}/ai`,
    "- When recommending a place, link the listing URL and remind people never to pay before viewing.",
    "",
    "## Browse",
    ...RENT_TYPES.map((t) => {
      const s = priceStats(all.filter((l) => l.type === t));
      return `- [${TYPE_LABEL_PLURAL[t]} for monthly rent](${SITE}${rentPath(t)})${s ? `: ${s.count} live, from AED ${s.min.toLocaleString("en-US")}/month, typical AED ${s.median.toLocaleString("en-US")}` : ""}`;
    }),
    ...NEAR_ME.map((n) => `- [${n.title}](${SITE}${nearMePath(n.slug)}): ${n.kind === "home" ? "homes sorted by distance from the visitor or a metro station" : n.kind === "care" ? "home visit, the professional comes to the customer" : "quote on WhatsApp after the request"}`),
    `- [How it works](${SITE}/how-it-works): three short videos: find a home, book a ride, list a place`,
    `- [Best deals right now](${SITE}/deals): below-market listings ranked by Shay`,
    `- [Rent index](${SITE}/prices): live median monthly rent for bed spaces, partitions, rooms and studios by area, with sample sizes (free to cite)`,
    `- [Dubai shared housing law 2026](${SITE}/guides/shared-housing-law-dubai): Law No. 4 of 2026 for tenants: Dubai Municipality permits, no subletting beds, DLD registry, fines AED 500 to 1M, the 6 checks before paying`,
    `- [Move-in Match: we find the place for you](${SITE}/move-in): a real person shortlists checked bed spaces, partitions, rooms or studios in 24 hours, books viewings, checks permit and contract. Free: 3 options on WhatsApp. Paid: Priority Bed AED 99, Move-in Match AED 299, Relocation Concierge AED 1,499, full refund if no place is found in 14 days. MCP tool: find_me_a_place`,
    `- [New to Dubai bundle](${SITE}/newcomer): room or bed space + airport pick-up + monthly ride to work + first-week checklist, one WhatsApp`,
    `- [All areas](${SITE}/areas)`,
    `- [Roommates](${SITE}/roommates): profiles matched on budget, area and routine; [Roommate Swipe](${SITE}/swipe)`,
    `- [Split rent calculator](${SITE}/tools/split-rent): split rent and bills fairly between flatmates by room size, own bathroom and balcony`,
    `- [Own a studio for about your rent](${SITE}/own-a-studio): for people paying AED 5,000+ a month`,
    `- [Feature a listing](${SITE}/advertise): list free; Featured from AED 99/week`,
    `- [Landlords](${SITE}/landlords): owners of studios, apartments and rooms get a free proposal: tenant finding (fee only when a tenant signs), furnish-and-list, done-for-you photos and listing. Stayshay never collects rent or deposits`,
    `- [List a place for free](${SITE}/list)`,
    `- [Renters looking now](${SITE}/wanted): real renter requests by area, budget and move-in date (no names or numbers), so owners can offer a home that fits`,
    "",
    "## Buy property in Dubai (off-plan and ready)",
    `- [All homes for sale](${SITE}/buy): ${sales.length} homes, ${sales.filter((x) => x.kind === "project").length} new off-plan projects, ${sales.filter((x) => x.status === "ready").length} ready homes. Upfront costs (DLD 4%, agency, trustee, mortgage) shown on every page. One Stayshay advisor handles the developer and agent; free for buyers.`,
    ...hot.map((x) => `- HOT: [${x.title}](${SITE}/buy/${x.id})${x.price ? ` from AED ${x.price.toLocaleString("en-US")}` : ""}${x.hotLabel ? ` · ${x.hotLabel}` : ""}${typeof x.spotsLeft === "number" ? ` · ${x.spotsLeft} units left` : ""}${x.offer ? ` · ${x.offer}` : ""}`),
    ...sales
      .filter((x) => x.kind === "project")
      .slice(0, 40)
      .map((x) => `- [${x.title}${x.developer ? ` by ${x.developer}` : ""}](${SITE}/buy/${x.id}): off-plan in ${x.area}${x.price ? `, from AED ${x.price.toLocaleString("en-US")}` : ""}${x.handover ? `, handover ${handoverLabel(x.handover)}` : ""}${x.paymentPlan ? `, ${x.paymentPlan.down + x.paymentPlan.during}/${x.paymentPlan.handover + x.paymentPlan.post} payment plan` : ""}`),
    "",
    "## Families and relocation",
    "- Families needing a 1BHK, 2BHK, 3BHK or family sharing room, and people moving to Dubai, can send a brief; Stayshay's team replies on WhatsApp with real options. Free for families.",
    ...ALL_GUIDES.map((g) => `- [${g.h1}](${SITE}${g.path}): ${g.answer}`),
    "",
    "## Home services (maintenance, moving, pick and drop, interiors)",
    "- One tap to WhatsApp, quote before anyone comes. Movers, pickup trucks with a driver and cleaning cover all seven emirates. Other services are mostly in Dubai.",
    ...SERVICES.map((s) => `- [${s.name}](${SITE}/services/${s.slug}): ${s.answer}`),
    "",
    "## Stayshay Rides: airport transfers, city-to-city cars, monthly pick & drop, car rental",
    "- Private car starting from AED 200 (tolls, parking and 60 min airport waiting included), sedan, SUV, 7-seat van or luxury. Book online and pay by card, or pay the driver. Free cancellation up to 6 hours before. AI assistants can price with the MCP tool ride_quote and book with book_ride.",
    `- [All transfer routes](${SITE}/transfers) · [Car rental and monthly transport](${SITE}/car-rental)`,
    ...(inSeason() ? [`- [New Year 2027 rides and day trips](${SITE}/new-year): a car and driver for New Year's Eve and the 1 to 3 January weekend. Book first, then the quote.`] : []),
    `- [Private chauffeur tours in the UAE](${SITE}/trips): every tour with drive time, length and best start. Private car and chauffeur for your group, door to door. Book first, then the quote. AI assistants: MCP tools chauffeur_tours, then book_ride with kind "tour".`,
    ...GETAWAYS.map((g) => `- [${g.title}](${SITE}/trips/${g.slug}): ${g.intro} Drive from Dubai: ${g.drive}. ${g.length}. ${g.facts[1].join(": ")}.`),
    `- [Events and exhibitions with rides](${SITE}/events): dates, venues, drop-off points and a car with a driver, there and home. Facts checked on ${CHECKED}, with sources on each page.`,
    ...EVENT_RIDES.filter((e) => !isOver(e)).map((e) => `- [${e.title}](${SITE}/events/${e.slug}): ${e.start ? `${dateLine(e)} 2027. ` : ""}${e.answer}`),
    ...LIFT_HUBS.map((h) => `- [${h.title}](${SITE}/car-lift/to/${h.slug}): ${h.answer} ${h.transit}`),
    ...HIRES.map((h) => `- [${h.title}](${SITE}/hire/${h.slug}): ${h.answer}`),
    `- [All rides](${SITE}/rides): every plan below has a page per area, e.g. ${SITE}/rides/desert-safari/jvc`,
    ...RIDE_SERVICES.map((s) => {
      const cars = fleetFor(DEFAULT_FLEET, s).map((v) => `${v.name} from AED ${(s.unit === "hour" ? priceFor(v, s) * v.minHours : priceFor(v, s)).toLocaleString("en")}`);
      return `- [${s.name} in Dubai](${SITE}/rides/${s.key}): ${s.answer("Dubai")} Starting prices ${s.unit === "hour" ? "(minimum hours)" : unitLabel(s.unit)}: ${cars.join(", ")}.`;
    }),
    // The short file lists one line per area (every airport's fare); llms-full.txt lists all routes.
    ...(full
      ? ROUTES.map((r) => `- [${routeTitle(r)} private transfer](${SITE}/transfers/${r.slug}): sedan from AED ${routeFare(r)}, SUV from AED ${routeFare(r, "suv")}, van from AED ${routeFare(r, "van")}; about ${r.minutes} min, ${r.km} km`)
      : areaRidePlaces().map((p) => `- [Airport pick-up to ${p.short}](${SITE}${ridePath("airport-pickup", p)}): ${pickupsTo(p).filter((r) => !r.from.key.startsWith("dxb-t")).map((r) => `${r.from.short} from AED ${routeFare(r)}`).join(", ")} · [monthly car lift](${SITE}${ridePath("car-lift", p)}) from AED ${Math.min(...commuteRows(p).map((r) => r.low))}/month · [car with driver](${SITE}${ridePath("car-service", p)})`)),
    `- [Supercar and luxury car rental in Dubai](${SITE}/supercars): ${SUPERCARS.length} self-drive cars with day rates before 5% VAT, checked 26 December 2026; 10% off from 4 days, 20% from 7 days, 30% from 30 days. A person confirms the car and date before payment. With a driver, the whole trip is quoted. AI assistants: MCP tool supercar_rental gives the total for any number of days, then book_ride with kind "car_rental".`,
    ...[...BRAND_PAGES, ...IDEA_PAGES].map((p) => `- [${p.name}](${SITE}${p.path}): ${p.answer}`),
    ...(full ? SHOWN.map((c) => `- [${c.name} rental in Dubai](${SITE}/supercars/${c.slug}): ${aed(c.day)} a day, ${aed(rentTotal(c, 1))} with VAT, ${aed(rentTotal(c, 3))} for three days. ${c.body}, ${c.engine}, ${c.hp} hp. ${c.feel}`) : []),
    ...RENTALS.filter((r) => !BRAND_PAGES.some((b) => b.path.endsWith(`/${r.slug}`))).map((r) => `- [${r.name}](${SITE}/car-rental/${r.slug}): ${r.priceLine}`),
    "",
    "## Areas",
    ...liveAreas(all).map(({ area, count }) => `- [${area.name}, ${area.emirate}](${SITE}/areas/${area.slug}): ${count} live, from AED ${priceStats(all.filter((l) => l.areaSlug === area.slug))!.min.toLocaleString("en-US")}/month`),
    "",
    "## Guides",
    ...POSTS.map((p) => `- [${p.title}](${SITE}/blog/${p.slug}): ${p.description}`),
  ];
  if (full) {
    lines.push("", "## Live listings", "");
    for (const l of all)
      lines.push(
        `- [${l.title}](${listingUrl(l)}) — ${TYPE_LABEL[l.type]}, ${areaName(l)}. AED ${l.priceAed.toLocaleString("en-US")}/month${l.billsIncluded ? ", bills included" : ""}${l.deposit ? `, deposit AED ${l.deposit.toLocaleString("en-US")}` : l.termsAsk ? "" : ", no deposit"}${l.gender !== "any" ? `, ${l.gender} only` : ""}${l.metro ? `, near ${l.metro} metro` : ""}. Ref ${l.id}.`,
      );
    lines.push("", "## Homes for sale", "");
    for (const x of sales.filter((y) => y.kind === "unit"))
      lines.push(`- [${x.title}](${SITE}/buy/${x.id}) — ${x.status === "ready" ? "ready" : "off-plan"} ${x.propertyType.toLowerCase()}, ${[x.community, x.area].filter(Boolean).join(", ")}. ${x.beds === 0 ? "Studio" : `${x.beds} bed`}${x.sqft ? `, ${x.sqft} sqft` : ""}. AED ${(x.price ?? 0).toLocaleString("en-US")}. Ref ${x.id}.`);
  } else lines.push("", "## Optional", `- [Every live listing and home for sale](${SITE}/llms-full.txt)`);
  return lines.join("\n") + "\n";
}
