/**
 * Ride pages per area: /airport-pickup/<area>, /car-lift/<area> (monthly transport) and /car-service/<area>
 * (car with driver). Every number on them comes from the same distance and fare model as /transfers, so prices
 * stay consistent across the site. Monthly car-lift prices are market ranges, confirmed on WhatsApp.
 */
import { liftBrief } from "./car-lift-briefs";
import { AREA_PLACES, PLACES, PLACE_BY_AREA, ROUTES, driveMinutes, fare, roadKm, routeFare, type Place, type Route } from "./rides";
import type { GuideBlock } from "./ride-content";

export type RideFamily = "airport-pickup" | "car-lift" | "car-service";
export const RIDE_FAMILIES: RideFamily[] = ["airport-pickup", "car-lift", "car-service"];

/** URL slug of an area ride page (the Stayshay area slug). */
export const areaRidePlaces = (): Place[] => AREA_PLACES.filter((p) => p.area);
export const placeForSlug = (slug: string) => PLACE_BY_AREA.get(slug);
export const ridePath = (f: RideFamily, p: Place) => `/${f}/${p.area}`;

const round = (n: number, to: number) => Math.round(n / to) * to;
const AIR_ORDER = ["dxb", "dxb-t1", "dxb-t2", "dxb-t3", "dwc", "shj", "auh"];
const airRank = (k: string) => AIR_ORDER.indexOf(k);

/** Airport → this area, best airport first (DXB main page before terminals). */
export function pickupsTo(p: Place): Route[] {
  return ROUTES.filter((r) => r.to.key === p.key && r.from.kind === "airport").sort((a, b) => airRank(a.from.key) - airRank(b.from.key));
}
export function dropoffsFrom(p: Place): Route[] {
  return ROUTES.filter((r) => r.from.key === p.key && r.to.kind === "airport").sort((a, b) => airRank(a.to.key) - airRank(b.to.key));
}
/** The closest airport by road. */
export function nearestAirport(p: Place): Route | undefined {
  return pickupsTo(p).filter((r) => !r.from.key.startsWith("dxb-t")).sort((a, b) => a.km - b.km)[0];
}
export function nearbyPlaces(p: Place, n = 8): Place[] {
  return areaRidePlaces()
    .filter((x) => x.key !== p.key)
    .sort((a, b) => roadKm(p, a) - roadKm(p, b))
    .slice(0, n);
}

/* ---------- Monthly car lift ---------- */

/** Where most people commute to. */
const WORK_HUBS = ["business-bay", "downtown-dubai", "deira", "bur-dubai", "al-quoz", "al-barsha-1", "jlt", "dubai-marina", "dso", "dubai-investments-park", "jebel-ali", "al-nahda-sharjah", "al-khalidiya"];

export interface CommuteRow { to: Place; km: number; minutes: number; low: number; high: number; taxiMonth: number }

/** A shared seat, monthly: about AED 400 + 6/km, the range widening with distance. */
export function commuteRange(km: number): [number, number] {
  const low = Math.max(450, round(400 + 6 * km, 50));
  return [low, round(low + 250 + 3 * km, 50)];
}

export function commuteRows(p: Place): CommuteRow[] {
  return WORK_HUBS.map((s) => PLACE_BY_AREA.get(s))
    .filter((x): x is Place => !!x && x.key !== p.key)
    .map((to) => {
      const km = roadKm(p, to);
      const [low, high] = commuteRange(km);
      // A taxi-style booked car both ways, 22 working days: what people compare a car lift with.
      return { to, km, minutes: driveMinutes(km), low, high, taxiMonth: round(fare(km) * 2 * 22, 100) };
    })
    .filter((r) => r.km <= 170)
    .sort((a, b) => a.km - b.km)
    .slice(0, 8);
}

/* ---------- Car with driver ---------- */

const DESTS = ["downtown-dubai", "dubai-marina", "palm-jumeirah", "business-bay", "deira", "dubai-hills", "jbr", "al-nahda-sharjah", "al-khalidiya", "international-city"];
export const HOURLY: [string, string][] = [
  ["Sedan with driver, per hour (minimum 3 hours)", "Starting from AED 200 / hour"],
  ["Sedan with driver, full day (10 hours)", "Starting from AED 450"],
  ["7-seat van with driver, full day", "Starting from AED 650"],
  ["Mercedes S class with chauffeur, per hour", "Starting from AED 250 / hour"],
];

export interface TripRow { to: Place | { key: string; short: string; name: string }; km: number; minutes: number; sedan: number; van: number; href?: string }

export function tripRows(p: Place): TripRow[] {
  const rows: TripRow[] = DESTS.map((s) => PLACE_BY_AREA.get(s))
    .filter((x): x is Place => !!x && x.key !== p.key)
    .map((to) => {
      const km = roadKm(p, to);
      return { to, km, minutes: driveMinutes(km), sedan: fare(km), van: fare(km, "van") };
    });
  const air = dropoffsFrom(p).filter((r) => ["dxb", "dwc", "auh", "shj"].includes(r.to.key));
  for (const r of air) rows.push({ to: r.to, km: r.km, minutes: r.minutes, sedan: routeFare(r), van: routeFare(r, "van"), href: `/transfers/${r.slug}` });
  return rows.sort((a, b) => a.km - b.km).slice(0, 10);
}

/* ---------- Copy (answer first, built from the page's own numbers) ---------- */

export function pickupAnswer(p: Place): string {
  const ups = pickupsTo(p).filter((r) => !r.from.key.startsWith("dxb-t"));
  const best = nearestAirport(p);
  const dxb = ups.find((r) => r.from.key === "dxb");
  const parts = ups.map((r) => `${r.from.short} from AED ${routeFare(r)} (${r.minutes} min)`);
  return `An airport pick-up to ${p.name} starts from AED ${Math.min(...ups.map((r) => routeFare(r)))} in a private sedan, with the exact price fixed before you land: ${parts.join(", ")}.${best ? ` The closest airport is ${best.from.short}, about ${best.km} km away.` : ""}${dxb ? " The driver tracks your flight and waits at arrivals with your name for 60 minutes free." : ""}`;
}

export function liftAnswer(p: Place): string {
  const rows = commuteRows(p);
  const r = rows[0];
  const lo = Math.min(...rows.map((x) => x.low));
  const hi = Math.max(...rows.map((x) => x.high));
  return `A monthly car lift from ${p.name} starts from AED ${lo.toLocaleString("en")} for a shared seat, depending on where you work. ${r ? `To ${r.to.short} (${r.km} km) it starts from AED ${r.low.toLocaleString("en")} a month, against roughly AED ${r.taxiMonth.toLocaleString("en")} for a booked car both ways every working day.` : ""} Same driver, same time, one fixed monthly price confirmed on WhatsApp.`;
}

export function serviceAnswer(p: Place): string {
  const t = tripRows(p);
  const first = t[0];
  return `A car with a driver in ${p.name} starts from AED 200 an hour (3-hour minimum) or from AED 450 for a full day in a sedan. One-way trips from ${p.short} start from AED ${Math.min(...t.map((x) => x.sedan))}${first ? `, for example ${first.to.short} from AED ${first.sedan}` : ""}. Fixed price before the ride, Salik included, driver details on WhatsApp.`;
}

export function pickupGuide(p: Place): GuideBlock[] {
  const ups = pickupsTo(p);
  const best = nearestAirport(p);
  const terms = ups.filter((r) => r.from.key.startsWith("dxb-t"));
  const blocks: GuideBlock[] = [
    {
      h: `Which airport is closest to ${p.short}?`,
      p: [best ? `${best.from.name}, about ${best.km} km and ${best.minutes} minutes by car in normal traffic. At rush hour (7–9:30am, 5–8pm) allow up to half as long again.` : `Dubai International (DXB) is the main airport for ${p.short}.`],
      table: ups.filter((r) => !r.from.key.startsWith("dxb-t")).map((r) => [`${r.from.short} · ${r.km} km · ${r.minutes} min`, `Sedan from AED ${routeFare(r)} · Van from AED ${routeFare(r, "van")}`]),
    },
  ];
  if (terms.length)
    blocks.push({
      h: `Landing at DXB Terminal 1, 2 or 3?`,
      p: ["The terminal changes where the driver meets you, not the price. Terminal 3 is Emirates; Terminal 2 is mostly flydubai and sits on the other side of the airport; Terminal 1 is most other international airlines. Send your flight number and we send the driver to the right door."],
      table: terms.map((r) => [r.from.short, `From AED ${routeFare(r)} · ${r.minutes} min`]),
    });
  blocks.push({
    h: `Arriving late at night in ${p.short}?`,
    p: [`Most flights from South Asia, Africa and Europe land between midnight and 6am. A booked car costs the same at 3am as at noon, and the driver waits if immigration is slow. Send your building name or a map pin and the driver takes you to the door, not the main road.`],
  });
  if (p.metro)
    blocks.push({ h: `Can I take the metro from the airport to ${p.short}?`, p: [`Yes, the nearest station is ${p.metro}. It is cheap but slow with luggage, needs a Nol card, and stations can be a long walk from the buildings. With more than one big bag, a car door to door is easier.`] });
  return blocks;
}

/** Only car-lift areas with a hand-written brief are indexed. */
export const hasLiftBrief = (p: Place) => !!liftBrief(p.area);

export function liftGuide(p: Place): GuideBlock[] {
  const b = liftBrief(p.area);
  const local: GuideBlock[] = b
    ? [
        { h: `Commuting from ${p.short}: what to know`, p: [b.roads] },
        { h: `When to leave ${p.short}`, p: [b.leave] },
        { h: `Where the car picks you up in ${p.short}`, p: [b.pickup] },
        { h: `Metro and bus from ${p.short}`, p: [b.transit] },
      ]
    : [];
  return [
    ...local,
    {
      h: `How a car lift from ${p.short} works`,
      p: [
        `A car lift is a shared seat in a car or van that picks you up near your building at the same time every working day, takes you to work and brings you back. You pay one monthly price, usually at the start of the month.`,
        `Tell us your building in ${p.short}, your office and your hours. We match you to a route with a licensed transport operator and send the price, the driver's name and the car before the first day.`,
      ],
      list: ["Same driver and pick-up time every day", "Shared seat or private car", "No parking, Salik or fuel to pay", "Ladies-only rides on request"],
    },
    {
      h: `Car lift vs taxi vs metro from ${p.short}`,
      p: [`A booked car both ways each working day costs several times more than a shared seat. The metro is the cheapest${p.metro ? ` (nearest station: ${p.metro})` : ""}, but it is slower door to door and crowded at rush hour. A car lift sits in between: door to door, predictable, and paid once a month.`],
    },
  ];
}

export function serviceGuide(p: Place): GuideBlock[] {
  return [
    {
      h: `What people book a driver in ${p.short} for`,
      p: [`Room viewings across the city in one afternoon, a day of errands (Emirates ID medical, bank, typing centre), shopping, hospital visits, weddings and family days out. The driver waits while you go in.`],
      list: ["Hourly, half day or full day", "Sedan, SUV, 7-seat van or luxury", "Child seats free on request", "Pay cash or card"],
    },
    { h: "Prices by the hour and the day", p: ["Prices from licensed limousine operators in Dubai; your quote confirms the exact number before the ride."], table: HOURLY },
  ];
}

export function familyFaq(f: RideFamily, p: Place): [string, string][] {
  if (f === "airport-pickup") {
    const best = nearestAirport(p);
    return [
      [`How much is a taxi from the airport to ${p.short}?`, pickupAnswer(p)],
      [`Which airport should I fly into for ${p.short}?`, best ? `${best.from.name} is the closest (${best.km} km). ${best.from.key === "dxb" ? "Most international flights land there." : "Check fares into DXB too, as it has the most flights."}` : "Dubai International (DXB) has the most flights."],
      ["Is the price per car or per person?", "Per car. A sedan takes up to 3 people with 2 big bags, an SUV up to 4, a van up to 7."],
      ["What if my flight is delayed?", "The driver tracks your flight number and adjusts. 60 minutes of waiting after landing are included."],
    ];
  }
  if (f === "car-lift")
    return [
      [`How much is monthly transport from ${p.short}?`, liftAnswer(p)],
      ["Is it a shared or private car?", "Either. A shared seat is the cheapest; a private car on a fixed route costs more and is quoted per route."],
      ...(liftBrief(p.area) ? [liftBrief(p.area)!.faq] : []),
      ["Who drives?", "Licensed transport operators we work with. You get the driver's name, phone and car before the first ride."],
      ["Is a car lift legal in the UAE?", "Only with a licensed operator. Carrying paying passengers in a private car is illegal, and reported fines run from AED 3,000 to AED 5,000, with the car impounded. We only arrange car lifts through licensed transport operators, and you can ask for the operator's trade licence before you pay."],
      ["Can I start mid-month?", "Yes, the first month is charged pro rata."],
    ];
  return [
    [`How much is a car with a driver in ${p.short}?`, serviceAnswer(p)],
    ["Is there a minimum?", "Usually 3 hours for hourly bookings. Single one-way trips have a fixed price instead."],
    ["Is Salik included?", "Yes, tolls are included in the fixed price we confirm before the ride."],
    ["Can the driver wait while I view rooms?", "Yes, that is what hourly booking is for. Many newcomers book an afternoon to view three or four rooms."],
  ];
}

export const FAMILY_META: Record<RideFamily, { label: string; eyebrow: string; title: (p: Place) => string; h1: (p: Place) => string }> = {
  "airport-pickup": {
    label: "Airport pick-up",
    eyebrow: "Airport pick-up",
    title: (p) => {
      const ups = pickupsTo(p).filter((r) => !r.from.key.startsWith("dxb-t"));
      return `Airport pick-up to ${p.short}: from AED ${Math.min(...ups.map((r) => routeFare(r)))}, fixed before you fly`;
    },
    h1: (p) => `Airport pick-up to ${p.short}, fixed price`,
  },
  "car-lift": {
    label: "Monthly car lift",
    eyebrow: "Monthly transport",
    title: (p) => `Car lift from ${p.short}: monthly pick & drop from AED ${Math.min(...commuteRows(p).map((r) => r.low))}`,
    h1: (p) => `Monthly car lift from ${p.short}`,
  },
  "car-service": {
    label: "Car with driver",
    eyebrow: "Car with driver",
    title: (p) => `Car with driver in ${p.short}: hourly from AED 200, trips from AED ${Math.min(...tripRows(p).map((r) => r.sedan))}`,
    h1: (p) => `Car with driver in ${p.short}`,
  },
};

export const placeName = (k: string) => PLACES[k]?.short ?? k;
