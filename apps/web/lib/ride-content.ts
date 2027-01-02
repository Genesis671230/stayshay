/**
 * Long-form, answer-first content for every ride and car-rental page. Each page gets text built from its own
 * facts (distance, time, fares per car, airport terminals, the area's rooms) so no two pages read the same,
 * and every section answers one question people ask Google and ChatGPT.
 *
 * Honesty rules: no invented reviews, ratings or "X people booked". Fares are our fixed prices; competitor
 * prices are described, not quoted, unless they are public tariffs.
 */
import { taxiBlock } from "./market-facts";
import { hasTrain, otherWays, placeBlock } from "./route-extra";
import { VEHICLES, routeFare, startingAed, type Route, type Rental } from "./rides";

export type GuideBlock = { h: string; p: string[]; list?: string[]; table?: [string, string][] };

/** Where the driver meets you at each airport (public airport facts). */
export const AIRPORT_MEET: Record<string, { terminals: string; meet: string; tip: string }> = {
  dxb: {
    terminals: "Terminal 1 (most international airlines), Terminal 2 (flydubai and regional flights) and Terminal 3 (Emirates)",
    meet: "Your driver waits in the arrivals hall of your terminal holding a sign with your name, then walks you to the car park. Share your terminal and flight number when you book.",
    tip: "Immigration at DXB can take 20 to 60 minutes at peak times. Your 60 free minutes start when the flight lands, and the driver tracks delays.",
  },
  dwc: {
    terminals: "one passenger terminal at Dubai World Central (Al Maktoum International)",
    meet: "Your driver waits at the arrivals exit with your name sign.",
    tip: "DWC is far from central Dubai and has few taxis waiting late at night, so a booked car matters more here than at DXB.",
  },
  auh: {
    terminals: "Terminal A, the airport's main terminal since November 2023",
    meet: "Your driver waits in the Terminal A arrivals hall with your name sign.",
    tip: "Abu Dhabi to Dubai is a long ride, so book an SUV or van if you have more than two big bags.",
  },
  "dxb-t1": {
    terminals: "Terminal 1 for most international airlines that are not Emirates or flydubai, with Concourse D linked to it by an automated train",
    meet: "Your driver waits in the Terminal 1 arrivals hall, just after customs, holding a sign with your name, then walks you to the short-stay car park opposite the exit.",
    tip: "If your gate is in Concourse D, add about 15 minutes for the train and the walk to immigration. Your 60 free waiting minutes start at landing, not at the gate.",
  },
  "dxb-t2": {
    terminals: "Terminal 2, a smaller terminal on the north-east side of the airport, mainly used by flydubai and regional airlines",
    meet: "Your driver waits right outside the Terminal 2 arrivals exit with your name sign. Terminal 2 is a separate building, about a 15-minute drive from Terminals 1 and 3, so tell us the terminal when you book.",
    tip: "Some flydubai flights use Terminal 3 instead. Check the terminal on your booking and send it with your flight number so the driver goes to the right building.",
  },
  "dxb-t3": {
    terminals: "Terminal 3, the Emirates terminal, with Concourses A, B and C",
    meet: "Your driver waits in the Terminal 3 arrivals hall after baggage and customs with your name sign, then takes you to the car park on the arrivals level.",
    tip: "Terminal 3 is one of the busiest terminals in the world. Immigration plus bags can take 30 to 60 minutes at night peaks; eligible passports can use the smart gates. The driver tracks your Emirates flight number.",
  },
  shj: {
    terminals: "one passenger terminal at Sharjah International",
    meet: "Your driver waits outside arrivals with your name sign.",
    tip: "Sharjah Airport is mainly used by Air Arabia. Late-night arrivals are common: book ahead so a car is ready.",
  },
  rkt: {
    terminals: "one passenger terminal, about 30 minutes south of Ras Al Khaimah city",
    meet: "Your driver waits outside arrivals with your name sign.",
    tip: "Flights are few and land close together, so a booked car saves you waiting for a taxi to come back. Al Marjan Island is about 50 minutes away.",
  },
  fjr: {
    terminals: "one passenger terminal, a few minutes from Fujairah city",
    meet: "Your driver waits outside arrivals with your name sign.",
    tip: "Only a few passenger flights use Fujairah. Check that your ticket says FJR before you book the car. Most visitors to the east coast land at Dubai or Sharjah and drive across.",
  },
  aan: {
    terminals: "one passenger terminal, about 25 minutes from the centre of Al Ain",
    meet: "Your driver waits outside arrivals with your name sign.",
    tip: "Only a few passenger flights use Al Ain. Check that your ticket says AAN before you book the car.",
  },
};

const rush = (m: number) => Math.round((m * 1.45) / 5) * 5;

/** The long guide under the price table on /transfers/<slug>. */
export function routeGuide(r: Route): GuideBlock[] {
  const sedan = routeFare(r);
  const van = routeFare(r, "van");
  const lux = routeFare(r, "luxury");
  const fromAir = r.from.kind === "airport" ? AIRPORT_MEET[r.from.key] : undefined;
  const toAir = r.to.kind === "airport" ? AIRPORT_MEET[r.to.key] : undefined;
  const long = r.km >= 90;
  const blocks: GuideBlock[] = [];

  blocks.push({
    h: `How far is ${r.from.short} from ${r.to.short}?`,
    p: [
      `About ${r.km} km by road. In normal traffic the drive takes around ${r.minutes} minutes; at rush hour (7–9:30am and 5–8pm on weekdays) allow up to ${rush(r.minutes)} minutes.${long && !hasTrain(r) ? " No passenger train covers this route yet." : ""}`,
    ],
  });

  blocks.push({
    h: `How much does ${r.from.short} to ${r.to.short} cost?`,
    p: [
      `A private sedan starts from AED ${sedan} one way with Stayshay, and we confirm the final price before you travel. It includes Salik road tolls${fromAir ? ", airport parking and 60 minutes of free waiting after landing" : " and waiting time at pick-up"}.`,
      `Travelling as a group? A 7-seat van starts from AED ${van}, about AED ${Math.ceil(van / 7)} per person when full. For business travel or a special arrival, a luxury car (Mercedes E or S class or similar) starts from AED ${lux}.`,
    ],
    table: VEHICLES.map((v) => [`${v.name} · ${v.seats}, ${v.bags}`, startingAed(routeFare(r, v.key))]),
  });

  if (fromAir) {
    blocks.push({
      h: `Where will my driver meet me at ${r.from.short}?`,
      p: [`${r.from.name} has ${fromAir.terminals}. ${fromAir.meet}`, fromAir.tip],
    });
  }
  if (toAir) {
    blocks.push({
      h: `What time should I leave for ${r.to.short}?`,
      p: [
        `Plan to reach the airport 3 hours before an international flight. With about ${r.minutes} minutes of driving (${rush(r.minutes)} at rush hour), book your pick-up at least ${Math.ceil((180 + rush(r.minutes) + 15) / 60)} hours before departure.`,
        `${r.to.name} has ${toAir.terminals}. Tell us your airline and the driver drops you at the right door.`,
      ],
    });
  }

  const taxi = taxiBlock(r);
  if (taxi) blocks.push(taxi);
  blocks.push({
    h: `Taxi, ride app or a booked car: which is better for ${r.from.short} to ${r.to.short}?`,
    p: [
      `A metered taxi or a ride app is fine for short hops when you travel light. A booked private car is better when ${fromAir ? "you land tired with luggage, arrive late at night, or don't want to queue at the taxi rank" : "you travel with luggage or family, need to be somewhere on time, or want to know the price before you go"}.`,
      `With a booked car you know the price before you travel, the driver ${fromAir ? "tracks your flight" : "is confirmed in advance"}, and you can choose a van for 7 people or a luxury car.`,
    ],
    list: [
      "Final price confirmed before you travel, Salik included",
      "Salik tolls and airport parking already included",
      "Driver's name and car sent on WhatsApp before pick-up",
      "Child seats free on request",
      "Free cancellation up to 6 hours before",
    ],
  });

  const ways = otherWays(r);
  if (ways) blocks.push(ways);
  const place = placeBlock(r);
  if (place) blocks.push(place);

  const local = r.to.kind === "area" ? r.to : r.from.kind === "area" ? r.from : undefined;
  if (local?.metro) {
    blocks.push({
      h: `Getting around ${local.short}`,
      p: [
        `The nearest metro station to ${local.short} is ${local.metro}. The metro is the cheapest way to move around day to day, but it does not suit an arrival with luggage: big suitcases are awkward at rush hour and some stations are a long walk from the buildings.`,
        `For the airport run, book the car door to door. For daily trips${local.emirate === "Dubai" ? ", a Nol card and the metro or a monthly car lift" : ", a monthly car lift"} usually costs far less than taxis.`,
      ],
    });
  }

  if (r.to.area) {
    blocks.push({
      h: `Moving to ${r.to.short}?`,
      p: [
        `Many of our riders are moving to the UAE for work. Stayshay lists monthly bed spaces, partitions, rooms and studios in ${r.to.short} with the real rent, deposit and bills shown up front, and no commission for renters. Book your room and your airport pick-up together and the driver takes you straight to your new door.`,
      ],
    });
  }

  if (long) {
    blocks.push({
      h: `Can I stop on the way from ${r.from.short} to ${r.to.short}?`,
      p: ["Yes. A short stop for food, a pharmacy or to pick someone up is free; add it in the booking note. Longer stops or a second drop-off are priced before the ride."],
    });
  }

  return blocks;
}

/* -------- Car-rental long form -------- */

export type RentalTier = "budget" | "monthly" | "commute" | "driver" | "premium";

export interface RentalExtra {
  tier: RentalTier;
  /** Price table shown on the page: [label, typical price]. */
  table?: [string, string][];
  /** Extra page-specific FAQ. */
  faq?: [string, string][];
  /** Extra guide sections. */
  guide?: GuideBlock[];
}

const BUDGET_TABLE: [string, string][] = [
  ["Economy (Nissan Sunny, Toyota Yaris or similar)", "Starting from AED 200 / day · from AED 1,100 / month"],
  ["Sedan (Toyota Camry, Nissan Altima or similar)", "Starting from AED 250 / day · from AED 2,200 / month"],
  ["Mid SUV (Kia Sportage, Nissan X-Trail or similar)", "Starting from AED 300 / day · from AED 3,000 / month"],
  ["7-seater (Toyota Innova, Mitsubishi Xpander or similar)", "Starting from AED 350 / day · from AED 3,500 / month"],
];

const PREMIUM_TABLE: [string, string][] = [
  ["BMW 530Li", "Starting from AED 600 / day"],
  ["Mercedes S 500", "Starting from AED 1,200 / day"],
  ["Range Rover Sport", "Starting from AED 1,400 / day"],
  ["Mercedes-AMG G 63", "Starting from AED 1,600 / day"],
  ["Rolls-Royce Ghost / Cullinan", "Starting from AED 2,800 / day (Ghost) · from AED 3,600 (Cullinan)"],
  ["Lamborghini Urus / Huracán", "Starting from AED 3,000 / day"],
  ["Ferrari Roma", "Starting from AED 3,000 / day"],
  ["Chauffeur in an S class", "Quoted per trip, per hour or per day"],
];

export const RENTAL_REQUIREMENTS = [
  "UAE residents: a UAE driving licence and Emirates ID",
  "Visitors: passport, visit visa stamp, and a home licence from an accepted country or an International Driving Permit",
  "A credit card for the security deposit (some monthly offers need low or no deposit)",
  "Minimum age is usually 21 (25 for luxury and sports cars)",
];

/** Typical price table + tier per rental slug. Prices are market ranges, the quote gives the exact number. */
export const RENTAL_EXTRA: Record<string, RentalExtra> = {
  "monthly-transport-dubai": { tier: "commute" },
  "sharjah-to-dubai-monthly-transport": { tier: "commute" },
  "ajman-to-dubai-monthly-transport": { tier: "commute" },
  "abu-dhabi-to-dubai-monthly-transport": { tier: "commute" },
  "dubai-to-abu-dhabi-car-lift": { tier: "commute" },
  "ladies-car-lift-dubai": { tier: "commute" },
  "school-transport-dubai": { tier: "commute" },
  "monthly-car-rental-dubai": { tier: "monthly", table: BUDGET_TABLE },
  "monthly-car-rental-sharjah": { tier: "monthly", table: BUDGET_TABLE },
  "monthly-car-rental-abu-dhabi": { tier: "monthly", table: BUDGET_TABLE },
  "car-rental-no-deposit-dubai": { tier: "budget", table: BUDGET_TABLE },
  "cheap-car-rental-dubai": { tier: "budget", table: BUDGET_TABLE },
  "weekly-car-rental-dubai": { tier: "budget", table: BUDGET_TABLE },
  "suv-rental-dubai": { tier: "budget", table: BUDGET_TABLE },
  "7-seater-van-rental-dubai": { tier: "budget", table: BUDGET_TABLE },
  "car-rental-dubai-airport": { tier: "budget", table: BUDGET_TABLE },
  "car-rental-abu-dhabi": { tier: "budget", table: BUDGET_TABLE },
  "car-rental-sharjah": { tier: "budget", table: BUDGET_TABLE },
  "car-rental-with-driver-dubai": {
    tier: "driver",
    table: [
      ["Sedan with driver, per hour (min. 3–4 h)", "Starting from AED 200 / hour"],
      ["Sedan with driver, full day (10 h)", "Starting from AED 450"],
      ["7-seat van with driver, full day", "Starting from AED 650"],
      ["Luxury (S class) with chauffeur, full day", "Starting from AED 1,500"],
    ],
  },
  "chauffeur-service-dubai": {
    tier: "premium",
    table: [
      ["Mercedes E class with chauffeur, per hour", "Starting from AED 200 / hour"],
      ["Mercedes S class with chauffeur, per hour", "Starting from AED 250 / hour"],
      ["Mercedes V class (7 seats) with chauffeur, per hour", "Starting from AED 200 / hour"],
      ["Full day (10 h) in an S class", "Starting from AED 1,800"],
    ],
  },
  "luxury-car-rental-dubai": { tier: "premium", table: PREMIUM_TABLE },
  "rolls-royce-rental-dubai": { tier: "premium", table: PREMIUM_TABLE },
  "lamborghini-rental-dubai": { tier: "premium", table: PREMIUM_TABLE },
  "ferrari-rental-dubai": { tier: "premium", table: PREMIUM_TABLE },
  "mclaren-rental-dubai": { tier: "premium", table: PREMIUM_TABLE },
  "porsche-rental-dubai": { tier: "premium", table: PREMIUM_TABLE },
  "bentley-rental-dubai": { tier: "premium", table: PREMIUM_TABLE },
  "g-class-rental-dubai": { tier: "premium", table: PREMIUM_TABLE },
  "range-rover-rental-dubai": { tier: "premium", table: PREMIUM_TABLE },
  "wedding-car-rental-dubai": { tier: "premium", table: PREMIUM_TABLE },
};

export const rentalExtra = (r: Rental): RentalExtra => RENTAL_EXTRA[r.slug] ?? { tier: r.period === "month" ? "monthly" : "budget" };

/** "Monthly car rental in Dubai" → "monthly car rental in Dubai", but keep brands and places capitalised. */
export const phrase = (name: string) => (/^(Rolls|Lamborghini|Ferrari|McLaren|Porsche|Bentley|Mercedes|Range|Sharjah|Ajman|Abu|SUV|Dubai)/.test(name) ? name : name[0].toLowerCase() + name.slice(1));

export function rentalGuide(r: Rental): GuideBlock[] {
  const x = rentalExtra(r);
  const city = r.city;
  if (x.tier === "commute") {
    return [
      {
        h: `How does ${phrase(r.name)} work?`,
        p: [
          `You get a fixed seat in a van or car that collects you at the same time every working day and brings you home in the evening. You pay once a month. No car to buy, no insurance, no parking or Salik to pay, and no fighting for a taxi at 7am.`,
          `Send your pick-up building, your office, your working days and hours. We match you with a route that already runs past you, or set up a new one, and send one monthly payment on WhatsApp.`,
        ],
        list: ["Same driver and same time each day", "Shared seat (cheapest) or a private car", "Pay monthly, cancel with one month's notice", "Air-conditioned, licensed vehicles"],
      },
      {
        h: "Is a monthly car lift cheaper than a taxi or a car?",
        p: [
          `Usually by a lot. Two taxi rides a day for 22 working days add up fast, and owning a car in ${city} means instalments, insurance, fuel, parking and Salik on top. Use the calculator on this page with your own taxi fare to see what you'd save.`,
        ],
      },
      {
        h: "Live closer to your route",
        p: [
          "If your commute is long, moving closer can save more than any transport deal. Stayshay lists monthly rooms, partitions and studios near metro lines and business hubs, with the real rent shown and no commission for renters.",
        ],
      },
    ];
  }
  if (x.tier === "premium") {
    return [
      {
        h: `What does ${phrase(r.name)} include?`,
        p: [
          "The car arrives clean and fully insured at your hotel, home or the airport, with a handover of the car's features. Chauffeur bookings come with a suited, licensed driver who knows Dubai's hotels, malls and venues.",
          "Every quote names the rental company, the exact car and model year, the deposit, the daily mileage allowance and the insurance excess before you pay anything.",
        ],
        list: ["Delivery and collection anywhere in Dubai", "Fully comprehensive insurance", "Exact car and model year confirmed in writing", "Chauffeur on request, by the hour or the day"],
      },
      {
        h: "What deposit is needed for a luxury car in Dubai?",
        p: [
          "Supercars and top luxury models usually need a larger card deposit than everyday cars, often AED 3,000–10,000, held on a credit card and released after the rental minus any Salik tolls or fines. Your quote shows the exact amount. If you'd rather not drive, a chauffeur booking needs no deposit.",
        ],
      },
      {
        h: "Self-drive or chauffeur?",
        p: [
          "Self-drive is for the experience of driving it yourself. A chauffeur is better for weddings, business meetings, airport arrivals and evenings out: no parking, no fines, no drinking-and-driving worries, and you arrive at the door.",
        ],
      },
    ];
  }
  if (x.tier === "driver") {
    return [
      {
        h: "When is a car with a driver worth it?",
        p: [
          "When you have several stops in one day: property viewings, visa and medical appointments, shopping with family, or meetings across the city. One driver waits for you all day for one price, instead of five separate taxis and the waiting between them.",
        ],
        list: ["Hourly (minimum 3–4 hours), half day or full day", "Sedan, SUV, 7-seat van or luxury", "Monthly office or school routes", "Airport pick-ups and Abu Dhabi day trips"],
      },
    ];
  }
  return [
    {
      h: `What do I need to rent a car in ${city}?`,
      p: ["The rental company will ask for these at handover:"],
      list: RENTAL_REQUIREMENTS,
    },
    {
      h: "How much is the deposit, and when do I get it back?",
      p: [
        "Most companies hold AED 1,000–1,500 on a credit card for an everyday car. It is released 15–30 days after you return the car, once any Salik tolls or traffic fines have come in. Some monthly deals have a low or zero deposit; ask for it and we include those quotes.",
      ],
    },
    {
      h: x.tier === "monthly" ? "Monthly rental or buying a car?" : "Daily, weekly or monthly: which is cheapest?",
      p: [
        x.tier === "monthly"
          ? "If you're new to the UAE, on probation, or not sure how long you'll stay, monthly rental beats buying: insurance, servicing and registration are included, there's no down payment, and you can swap or return the car. Buying wins only once you're settled for several years."
          : "The longer you rent, the lower the daily rate. A week usually costs about the same as 5 days, and a month about the same as 15–18 days. If you'll need the car for more than two weeks, ask for the monthly price.",
      ],
    },
    {
      h: "What's not included?",
      p: ["Fuel, Salik tolls and traffic fines are charged at cost by every UAE rental company. Ask about the daily mileage limit (usually 250 km a day or about 4,500 km a month) if you'll drive between emirates."],
    },
  ];
}

/** Rooms-side bundle line shown on ride pages. */
export const MOVE_BUNDLE = {
  title: "Moving to the UAE? Room + airport pick-up in one go",
  body: "Reserve a bed space, room or studio on Stayshay, book your arrival transfer on the same WhatsApp, and your driver takes you straight from the plane to your new door.",
};
