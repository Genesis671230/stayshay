/**
 * Public market facts used across ride and rent pages, each with its source and period, so one edit updates every
 * page. Checked 24 Dec 2026. Text around them is ours; only the figures come from the sources.
 *  - Taxi tariff: Dubai Taxi Company service page (AED 2.45/km, AED 12 minimum, AED 20 when passing through Sharjah);
 *    AED 25 airport flagfall from two published fare guides.
 *  - Yearly asking rents: Bayut H1 2026 rental report as quoted by property guides; Dubai Silicon Oasis Q3 2026.
 *  - JLT, Discovery Gardens, Sports City: median of registered Ejari leases, July 2026.
 *  - Move-in costs: DEWA service guide (AED 2,000 deposit for an apartment), Gulf News (Ejari).
 */
import type { GuideBlock } from "./ride-content";
import type { Route } from "./rides";

export const FACTS_CHECKED = "24 December 2026";
const n = (x: number) => x.toLocaleString("en-US");
const aed = (x: number) => `AED ${n(x)}`;

/* ---------- Taxi vs booked car ---------- */

const TAXI = { airportStart: 25, perKm: 2.45, sharjah: 20 };

/** Metered taxi estimate from Dubai's airports inside Dubai, or to Sharjah/Ajman. Null where we have no tariff. */
export function taxiEstimate(r: Pick<Route, "from" | "to" | "km">): [number, number] | null {
  if (r.from.kind !== "airport" || r.from.emirate !== "Dubai" || !["Dubai", "Sharjah", "Ajman"].includes(r.to.emirate)) return null;
  const mid = TAXI.airportStart + TAXI.perKm * r.km + (r.to.emirate === "Dubai" ? 0 : TAXI.sharjah);
  const to5 = (x: number) => Math.round(x / 5) * 5;
  return [to5(mid * 0.92), to5(mid * 1.15)];
}

export function taxiBlock(r: Route): GuideBlock | null {
  const t = taxiEstimate(r);
  if (!t) return null;
  return {
    h: `Metered taxi or booked car from ${r.from.short} to ${r.to.short}?`,
    p: [
      `A metered airport taxi to ${r.to.short} works out at about ${aed(t[0])} to ${aed(t[1])}, plus Salik tolls: AED 25 on the meter at the airport and AED 2.45 for each of the ${r.km} km${r.to.emirate === "Dubai" ? "" : ", plus AED 20 for the trip through Sharjah"}. For one or two people with light bags, that is the cheaper choice.`,
      "Book a car when you want someone waiting inside with your name, a van that takes the whole family and the suitcases in one trip, or a price that traffic cannot change.",
    ],
    table: [
      ["Metered taxi, estimate", `${aed(t[0])}–${n(t[1])} + Salik`],
      ["Queue at the rank", "Taxi: yes · Booked car: no"],
      ["If you are held at immigration", "Booked car: 60 min waiting included"],
      ["Five or more people with bags", "Booked 7-seat van: one trip"],
    ],
  };
}

/** For the airport hub page. */
export const AIRPORT_HUB_GUIDE: GuideBlock[] = [
  {
    h: "Which DXB terminal will I land at?",
    p: ["Your airline decides it, and it changes where the driver waits. Check the terminal on your booking, then send us the flight number."],
    table: [
      ["Terminal 1", "Most international airlines"],
      ["Terminal 2", "flydubai and regional flights; a separate building"],
      ["Terminal 3", "Emirates; some flydubai flights"],
    ],
  },
  {
    h: "Taxi rank or a booked pick-up?",
    p: [
      "Dubai airport taxis start at AED 25 and run at about AED 2.45 a kilometre plus Salik tolls, so a short trip with one suitcase is cheapest by taxi.",
      "A booked pick-up earns its price when you land with family, many bags or no local SIM, when you go to another emirate, or when you want the cost agreed before you fly.",
    ],
  },
  {
    h: "What should I send to book?",
    p: ["Four things get you a price in one reply:"],
    list: ["Flight number and landing date", "Building, hotel or map pin", "How many people and big suitcases", "A WhatsApp number that works when you land"],
  },
];

/** For the car lift hub page. */
export const CAR_LIFT_HUB_GUIDE: GuideBlock[] = [
  {
    h: "Is a car lift legal in Dubai?",
    p: [
      "Yes, when a licensed transport operator runs it. A private driver taking money from passengers is not allowed: press reports and UAE guides put the fine at AED 3,000 to AED 5,000, and the car can be impounded.",
      "Sharing a ride with friends or colleagues for free is a different thing. Payment is what makes it a transport service.",
    ],
  },
  {
    h: "What should I check before I pay for a month?",
    p: ["Ask for these in writing, whoever you book with:"],
    list: ["The operator's trade licence and the vehicle's plate number", "Driver's name and phone", "Exact pick-up point and time, both ways", "What happens on public holidays and sick days", "Notice period to stop"],
  },
  {
    h: "Shared seat or private car?",
    p: ["A shared seat costs least and makes a few stops on the way. A private car goes straight to your door and keeps your hours, so it suits shift work, school runs and people who travel with equipment."],
  },
];

/* ---------- Studio and 1BHK rents ---------- */

type Rent = { studio?: number; one?: number; src: string };
const BAYUT = "average asking rents, Bayut, first half of 2026";
const EJARI = "median of registered leases, July 2026";
const RENTS: Record<string, Rent> = {
  deira: { studio: 40000, one: 66000, src: BAYUT },
  "international-city": { studio: 41000, one: 61000, src: BAYUT },
  "al-nahda-dubai": { studio: 44000, one: 56000, src: BAYUT },
  jvc: { studio: 54000, one: 79000, src: BAYUT },
  "al-barsha-south-arjan": { studio: 53000, one: 79000, src: BAYUT },
  "business-bay": { studio: 73000, one: 104000, src: BAYUT },
  dso: { studio: 45500, one: 63400, src: "average asking rents, Bayut, third quarter of 2026" },
  "dubai-marina": { one: 103000, src: BAYUT },
  "downtown-dubai": { one: 133000, src: BAYUT },
  jlt: { studio: 60000, src: EJARI },
  "discovery-gardens": { studio: 41000, src: EJARI },
  "dubai-sports-city": { studio: 40500, src: EJARI },
};
const ALIAS: Record<string, string> = { "jumeirah-village-circle": "jvc", "dubai-silicon-oasis-dso": "dso", "dubai-silicon-oasis": "dso", arjan: "al-barsha-south-arjan", "jumeirah-lakes-towers": "jlt" };
const CITY: Rent = { studio: 44100, one: 68000, src: "median of registered Dubai leases, 2026" };

export const areaRent = (slug?: string): Rent | undefined => (slug ? RENTS[ALIAS[slug] ?? slug] : CITY);
const perMonth = (y: number) => Math.round(y / 12 / 50) * 50;

export interface LeaseCost { place: string; src: string; rows: [string, string][]; studio?: number; one?: number; total?: number }

/** What a normal yearly studio lease costs on day one, next to renting by the month. */
export function leaseCost(place: string, slug?: string): LeaseCost | null {
  const r = areaRent(slug);
  if (!r) return null;
  const y = r.studio ?? r.one!;
  const deposit = Math.round(y * 0.05);
  const fee = Math.round(y * 0.05);
  const cheque = Math.round(y / 4);
  return {
    place,
    src: r.src,
    studio: r.studio,
    one: r.one,
    total: cheque + deposit + fee + 2000 + 220,
    rows: [
      [`First of 4 cheques (${r.studio ? "studio" : "1BHK"}, ${aed(y)} a year)`, aed(cheque)],
      ["Security deposit, 5% unfurnished (10% furnished)", aed(deposit)],
      ["Agency fee, usually 5%", aed(fee)],
      ["DEWA deposit, apartment", aed(2000)],
      ["Ejari registration, about", aed(220)],
    ],
  };
}

export function leaseFaq(place: string, slug?: string): [string, string][] {
  const r = areaRent(slug);
  if (!r) return [];
  const bits = [r.studio && `a studio costs about ${aed(r.studio)} a year (roughly ${aed(perMonth(r.studio))} a month)`, r.one && `a 1BHK about ${aed(r.one)} a year (roughly ${aed(perMonth(r.one))} a month)`].filter(Boolean).join(" and ");
  return [
    [`What is the average studio and 1BHK rent in ${place} in 2026?`, `On a yearly lease, ${bits}: ${r.src}. Monthly furnished places usually cost more per month, but you skip the cheques, the agency fee and the DEWA set-up.`],
  ];
}

/** Plain-words shared housing answer for bed space and partition pages. */
export const SHARED_HOUSING_FAQ: [string, string] = [
  "What does Dubai's 2026 shared housing law mean for renters?",
  "Law No. 4 of 2026 brings in a Dubai Municipality permit for homes let as shared housing, with limits on how many people can live there. It took effect in the second half of 2026, and existing operators were given time to comply. Before you pay, ask the operator for the permit, a written agreement and a receipt, and avoid windowless or overcrowded rooms.",
];
