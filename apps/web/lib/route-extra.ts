import type { GuideBlock } from "./ride-content";
import type { Route } from "./rides";

/**
 * Route-page facts beyond the car itself: the train, the public bus, and what is at the far end. Added 2 Jan 2027
 * because Google crawled the RAK, Fujairah and Al Ain routes and left them out: they read too much alike.
 * Train: dubaihowto.com/etihad-rail (updated 16 Nov 2026). Bus: Gulf News intercity bus guide (2024 fares).
 */
type Spot = Route["from"];
const EAST = new Set(["fujairah", "fjr", "al-aqah", "dibba"]);
const ALAIN = new Set(["al-ain", "aan", "al-jimi"]);
/** The city whose station or bus stop serves this place. */
const hub = (s: Spot): string => (EAST.has(s.key) ? "Fujairah" : ALAIN.has(s.key) ? "Al Ain" : s.emirate === "Sharjah" && s.key !== "khor-fakkan" && s.key !== "kalba" ? "Sharjah" : s.key === "khor-fakkan" || s.key === "kalba" ? s.short : s.emirate);
const pair = (a: string, b: string) => [a, b].sort().join("|");

const TRAIN: Record<string, [string, string]> = {
  [pair("Abu Dhabi", "Dubai")]: ["about 1 hour 4 minutes", "fares seen from AED 49"],
  [pair("Dubai", "Fujairah")]: ["about 1 hour 10 minutes", "fares seen from AED 29 to Fujairah and AED 39 to Dubai"],
  [pair("Abu Dhabi", "Fujairah")]: ["about 1 hour 45 minutes", "fares in the Etihad Rail app"],
};
const STATION: Record<string, string> = {
  Dubai: "Al Yalayis, next to Jumeirah Golf Estates",
  "Abu Dhabi": "Mohamed bin Zayed City",
  Fujairah: "Fujairah city",
};
const BUS: Record<string, [string, number]> = {
  [pair("Abu Dhabi", "Dubai")]: ["E100 and E101", 25],
  [pair("Al Ain", "Dubai")]: ["E201", 30],
  [pair("Dubai", "Sharjah")]: ["E303, E306 and E307", 12],
  [pair("Ajman", "Dubai")]: ["E400 and E411", 15],
  [pair("Dubai", "Fujairah")]: ["E700", 30],
  [pair("Ras Al Khaimah", "Sharjah")]: ["115", 27],
  [pair("Abu Dhabi", "Sharjah")]: ["117", 35],
};

export const hasTrain = (r: Route) => Boolean(TRAIN[pair(hub(r.from), hub(r.to))]);

/** Train and bus between the two cities, when there is one. */
export function otherWays(r: Route): GuideBlock | null {
  const a = hub(r.from);
  const b = hub(r.to);
  const train = TRAIN[pair(a, b)];
  const bus = BUS[pair(a, b)];
  if (!train && !bus) return null;
  const p: string[] = [];
  if (train) p.push(`Etihad Rail runs between ${a} and ${b} in ${train[0]}, with ${train[1]}. The stations are ${STATION[a]} and ${STATION[b]}, so add a ride at each end.`);
  if (bus) p.push(`The public bus is the cheapest way: ${bus[0]} between ${a} and ${b}, AED ${bus[1]} a person in fares published in 2024. It leaves from the city bus stations${r.from.kind === "airport" || r.to.kind === "airport" ? ", not from the airport" : ""}.`);
  p.push(`${train ? "Train or bus" : "The bus"} suits one person with a small bag. For ${r.from.short} to ${r.to.short} with family, suitcases or a late flight, a car takes you door to door.`);
  return { h: `Is there a ${train && bus ? "train or bus" : train ? "train" : "bus"} from ${r.from.short} to ${r.to.short}?`, p };
}

/** What is at the other end: [text, trip page]. Only places people go to outside Dubai. */
const PLACES: Record<string, [string, string?]> = {
  rak: ["Ras Al Khaimah city sits on a creek, with the corniche on one side and the Hajar mountains behind it. Most beach hotels are further south, on Al Marjan Island and at Al Hamra, so check which one your hotel is near.", "ras-al-khaimah"],
  "al-marjan-island": ["Al Marjan Island is a group of man-made islands lined with beach hotels, south of Ras Al Khaimah city. Each hotel has its own entrance road, so send the hotel name and not only the island.", "al-marjan-island"],
  "al-hamra-rak": ["Al Hamra is a beach community with a marina, a golf course and a mall, next to Al Marjan Island. Villas and towers have separate gates, so send the building name.", "ras-al-khaimah"],
  "mina-al-arab": ["Mina Al Arab is a quiet waterfront community with lagoons and beach hotels, between Al Hamra and Ras Al Khaimah city.", "ras-al-khaimah"],
  "al-nakheel-rak": ["Al Nakheel is the busy shopping side of Ras Al Khaimah city, with markets, clinics and apartment blocks.", "ras-al-khaimah"],
  "jebel-jais": ["Jebel Jais is the highest mountain in the UAE. The road climbs in long bends to viewing decks near the top, and it is much cooler than the coast, so take a jacket in winter.", "jebel-jais"],
  fujairah: ["Fujairah is the only emirate entirely on the east coast. The city has the fort and the big white mosque, and most beach hotels are north of it, towards Al Aqah and Dibba."],
  "al-aqah": ["Al Aqah is the hotel beach north of Fujairah city, with Snoopy Island just offshore for snorkelling. It is well past the city, so make sure the address says Al Aqah."],
  dibba: ["Dibba is a fishing town at the north end of the east coast, close to the Oman border and the start of many boat trips."],
  "khor-fakkan": ["Khor Fakkan is part of Sharjah, on the east coast. It has a long bay beach, an amphitheatre with a waterfall, and mountain viewpoints above the town.", "khor-fakkan"],
  kalba: ["Kalba is Sharjah’s quiet town south of Fujairah, known for its mangroves and a long, calm beach.", "khor-fakkan"],
  "al-ain": ["Al Ain is the garden city of Abu Dhabi emirate, on the Oman border. People come for the palm oasis, the old forts and the drive up Jebel Hafeet.", "al-ain"],
  "al-jimi": ["Al Jimi is a central part of Al Ain, close to the mall, the hospital and one of the old oases.", "al-ain"],
  uaq: ["Umm Al Quwain is the quietest emirate on the west coast, with a lagoon, mangroves and simple beach resorts."],
  sharjah: ["Sharjah is the next city to Dubai and the museum capital of the UAE. Morning traffic runs towards Dubai and evening traffic runs back, so a ride against the flow is much quicker.", "sharjah"],
  ajman: ["Ajman is the smallest emirate, just past Sharjah. The corniche beach is free and lined with hotels and cafés."],
  "abu-dhabi": ["Central Abu Dhabi is an island reached by bridges. The Corniche, the embassies and most offices are on it, while the Grand Mosque is near the bridges, before you reach the centre.", "abu-dhabi"],
  "abu-dhabi-corniche": ["The Corniche is an 8 km seafront with a free public beach, cycle paths and a row of hotels.", "abu-dhabi"],
  "yas-island": ["Yas Island has the theme parks, the Formula 1 circuit, Etihad Arena and a large mall. On concert nights leave extra time, because every car uses the same bridges.", "abu-dhabi"],
  saadiyat: ["Saadiyat is the museum and beach island of Abu Dhabi, home to Louvre Abu Dhabi and a soft natural beach.", "abu-dhabi"],
  "al-reem": ["Al Reem Island is a district of apartment towers beside downtown Abu Dhabi. Send the tower name, because many share the same street."],
  "mbz-city": ["Mohamed bin Zayed City is a residential area on the mainland side of Abu Dhabi. The Etihad Rail station for Abu Dhabi is here."],
  "al-raha-beach": ["Al Raha Beach is a waterfront district on the road from Dubai, close to Yas Island and the airport."],
};
const AIRPORT_TOWN: Record<string, string> = { rkt: "rak", fjr: "fujairah", aan: "al-ain" };

export function placeBlock(r: Route): GuideBlock | null {
  const ends = [r.to, r.from].filter((s) => s.kind !== "airport" && PLACES[s.key]);
  if (!ends.length) return null;
  return { h: `About ${ends.map((s) => s.short).join(" and ")}`, p: ends.map((s) => PLACES[s.key][0]) };
}

/** Chauffeur-trip pages that fit this route. */
export function routeTrips(r: Route): string[] {
  return [...new Set([r.to, r.from].map((s) => PLACES[AIRPORT_TOWN[s.key] ?? s.key]?.[1]).filter((x): x is string => Boolean(x)))];
}
