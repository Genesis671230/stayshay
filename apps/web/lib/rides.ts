/**
 * Airport transfers, city-to-city rides and car rental: every route is its own page (/transfers/<slug>),
 * every car-rental need its own page (/car-rental/<slug>). Each page books into the normal lead inbox
 * (kind "ride") with a Telegram alert, and offers one-tap WhatsApp to confirm.
 *
 * Fares are ESTIMATES from road distance (see fare()). The team confirms the exact fixed price on WhatsApp
 * before the ride. Change the rates in RATE to change every page at once.
 */

export type PlaceKind = "airport" | "area" | "city";
export interface Place {
  key: string;
  name: string;
  /** Short name for titles: "DXB", "Dubai Marina". */
  short: string;
  kind: PlaceKind;
  emirate: "Dubai" | "Abu Dhabi" | "Sharjah" | "Ajman" | "Ras Al Khaimah" | "Fujairah" | "Umm Al Quwain";
  /** Stayshay area slug, for rooms nearby. */
  area?: string;
}

export const PLACES: Record<string, Place> = {
  dxb: { key: "dxb", name: "Dubai International Airport (DXB)", short: "Dubai Airport (DXB)", kind: "airport", emirate: "Dubai" },
  dwc: { key: "dwc", name: "Al Maktoum International Airport (DWC)", short: "Al Maktoum Airport (DWC)", kind: "airport", emirate: "Dubai" },
  auh: { key: "auh", name: "Zayed International Airport, Abu Dhabi (AUH)", short: "Abu Dhabi Airport (AUH)", kind: "airport", emirate: "Abu Dhabi" },
  shj: { key: "shj", name: "Sharjah International Airport (SHJ)", short: "Sharjah Airport (SHJ)", kind: "airport", emirate: "Sharjah" },
  dubai: { key: "dubai", name: "Dubai", short: "Dubai", kind: "city", emirate: "Dubai" },
  "abu-dhabi": { key: "abu-dhabi", name: "Abu Dhabi city", short: "Abu Dhabi", kind: "city", emirate: "Abu Dhabi" },
  sharjah: { key: "sharjah", name: "Sharjah", short: "Sharjah", kind: "city", emirate: "Sharjah" },
  ajman: { key: "ajman", name: "Ajman", short: "Ajman", kind: "city", emirate: "Ajman" },
  "al-ain": { key: "al-ain", name: "Al Ain", short: "Al Ain", kind: "city", emirate: "Abu Dhabi" },
  rak: { key: "rak", name: "Ras Al Khaimah", short: "Ras Al Khaimah", kind: "city", emirate: "Ras Al Khaimah" },
  fujairah: { key: "fujairah", name: "Fujairah", short: "Fujairah", kind: "city", emirate: "Fujairah" },
  uaq: { key: "uaq", name: "Umm Al Quwain", short: "Umm Al Quwain", kind: "city", emirate: "Umm Al Quwain" },
  hatta: { key: "hatta", name: "Hatta", short: "Hatta", kind: "city", emirate: "Dubai" },
  "yas-island": { key: "yas-island", name: "Yas Island", short: "Yas Island", kind: "area", emirate: "Abu Dhabi" },
  saadiyat: { key: "saadiyat", name: "Saadiyat Island", short: "Saadiyat", kind: "area", emirate: "Abu Dhabi" },
  "al-reem": { key: "al-reem", name: "Al Reem Island", short: "Al Reem Island", kind: "area", emirate: "Abu Dhabi" },
  deira: { key: "deira", name: "Deira", short: "Deira", kind: "area", emirate: "Dubai", area: "deira" },
  "al-nahda": { key: "al-nahda", name: "Al Nahda, Dubai", short: "Al Nahda", kind: "area", emirate: "Dubai", area: "al-nahda-dubai" },
  "bur-dubai": { key: "bur-dubai", name: "Bur Dubai", short: "Bur Dubai", kind: "area", emirate: "Dubai", area: "bur-dubai" },
  karama: { key: "karama", name: "Al Karama", short: "Karama", kind: "area", emirate: "Dubai", area: "al-karama" },
  "international-city": { key: "international-city", name: "International City", short: "International City", kind: "area", emirate: "Dubai", area: "international-city" },
  downtown: { key: "downtown", name: "Downtown Dubai", short: "Downtown Dubai", kind: "area", emirate: "Dubai", area: "downtown-dubai" },
  "business-bay": { key: "business-bay", name: "Business Bay", short: "Business Bay", kind: "area", emirate: "Dubai", area: "business-bay" },
  "al-barsha": { key: "al-barsha", name: "Al Barsha", short: "Al Barsha", kind: "area", emirate: "Dubai", area: "al-barsha-1" },
  jvc: { key: "jvc", name: "Jumeirah Village Circle (JVC)", short: "JVC", kind: "area", emirate: "Dubai", area: "jvc" },
  jlt: { key: "jlt", name: "Jumeirah Lakes Towers (JLT)", short: "JLT", kind: "area", emirate: "Dubai", area: "jlt" },
  marina: { key: "marina", name: "Dubai Marina", short: "Dubai Marina", kind: "area", emirate: "Dubai", area: "dubai-marina" },
  palm: { key: "palm", name: "Palm Jumeirah", short: "Palm Jumeirah", kind: "area", emirate: "Dubai" },
};

export type Vehicle = "sedan" | "suv" | "van" | "luxury";
export const VEHICLES: { key: Vehicle; name: string; seats: string; bags: string; examples: string; mult: number }[] = [
  { key: "sedan", name: "Sedan", seats: "Up to 3", bags: "2 large bags", examples: "Toyota Camry or similar", mult: 1 },
  { key: "suv", name: "SUV", seats: "Up to 4", bags: "4 large bags", examples: "Nissan Patrol / Kia Sorento or similar", mult: 1.4 },
  { key: "van", name: "Van (7 seats)", seats: "Up to 7", bags: "6 large bags", examples: "Toyota Innova / Hiace or similar", mult: 1.65 },
  { key: "luxury", name: "Luxury", seats: "Up to 3", bags: "2 large bags", examples: "Mercedes E or S class or similar", mult: 2.6 },
];

/**
 * Sedan fare from road distance, rounded to AED 5. Minimum AED 120 (airport pick-up includes 60 min waiting,
 * Salik and parking). Set 14 Dec 2026 by the founder: Dubai Airport to Al Ain is AED 450 in a sedan, and every
 * other route is scaled from the same per-km rate.
 */
const RATE = { base: 80, perKm: 2.65, min: 120 };
/** Fixed sedan prices that override the formula, keyed "from>to" (place keys). */
const FIXED: Record<string, number> = { "dxb>al-ain": 450, "dubai>al-ain": 450 };
export function fare(km: number, v: Vehicle = "sedan", key?: string): number {
  const sedan = (key && FIXED[key]) || Math.max(RATE.min, RATE.base + RATE.perKm * km);
  const m = VEHICLES.find((x) => x.key === v)?.mult ?? 1;
  return Math.round((sedan * m) / 5) * 5;
}
/** The fare of a route (uses the fixed price when the founder set one). */
export const routeFare = (r: { from: { key: string }; to: { key: string }; km: number }, v: Vehicle = "sedan") => fare(r.km, v, `${r.from.key}>${r.to.key}`);

export interface Route {
  slug: string;
  from: Place;
  to: Place;
  km: number;
  minutes: number;
}

// [from, to, km, minutes]
const RAW: [string, string, number, number][] = [
  // Dubai International (DXB)
  ["dxb", "deira", 7, 15], ["dxb", "al-nahda", 8, 15], ["dxb", "bur-dubai", 11, 20], ["dxb", "karama", 10, 18], ["dxb", "international-city", 15, 20],
  ["dxb", "downtown", 16, 22], ["dxb", "business-bay", 17, 22], ["dxb", "al-barsha", 29, 30], ["dxb", "jvc", 34, 35], ["dxb", "jlt", 36, 35],
  ["dxb", "marina", 38, 40], ["dxb", "palm", 37, 40], ["dxb", "sharjah", 18, 25], ["dxb", "ajman", 32, 35], ["dxb", "uaq", 55, 45],
  ["dxb", "rak", 105, 75], ["dxb", "fujairah", 125, 90], ["dxb", "hatta", 125, 85], ["dxb", "abu-dhabi", 150, 100], ["dxb", "al-ain", 140, 95],
  ["dxb", "yas-island", 125, 85],
  // Al Maktoum (DWC)
  ["dwc", "marina", 32, 30], ["dwc", "jlt", 30, 28], ["dwc", "jvc", 28, 28], ["dwc", "downtown", 52, 40], ["dwc", "deira", 62, 50],
  ["dwc", "abu-dhabi", 110, 75], ["dwc", "sharjah", 75, 60],
  // Abu Dhabi (AUH)
  ["auh", "abu-dhabi", 30, 30], ["auh", "yas-island", 12, 15], ["auh", "saadiyat", 27, 25], ["auh", "al-reem", 32, 30], ["auh", "al-ain", 165, 105],
  ["auh", "dubai", 140, 95], ["auh", "marina", 120, 80], ["auh", "jlt", 118, 80], ["auh", "downtown", 145, 95], ["auh", "deira", 160, 105],
  ["auh", "sharjah", 180, 120],
  // Sharjah (SHJ)
  ["shj", "sharjah", 13, 20], ["shj", "deira", 22, 30], ["shj", "al-nahda", 16, 25], ["shj", "bur-dubai", 28, 35], ["shj", "marina", 58, 55],
  ["shj", "ajman", 20, 25], ["shj", "abu-dhabi", 175, 120],
  // City to city
  ["dubai", "abu-dhabi", 140, 95], ["abu-dhabi", "dubai", 140, 95], ["dubai", "sharjah", 25, 30], ["sharjah", "dubai", 25, 30], ["dubai", "ajman", 35, 40],
  ["dubai", "al-ain", 130, 90], ["dubai", "rak", 110, 75], ["dubai", "fujairah", 125, 90], ["dubai", "hatta", 130, 85], ["dubai", "uaq", 60, 45],
  ["abu-dhabi", "al-ain", 160, 100], ["abu-dhabi", "sharjah", 170, 115], ["sharjah", "abu-dhabi", 170, 115], ["dubai", "yas-island", 120, 80],
];

const slugOf = (p: Place) => (p.kind === "airport" ? `${p.key}-airport` : p.key);

export const ROUTES: Route[] = RAW.map(([f, t, km, minutes]) => {
  const from = PLACES[f]!;
  const to = PLACES[t]!;
  return { slug: `${slugOf(from)}-to-${slugOf(to)}`, from, to, km, minutes };
});
export const ROUTE_BY_SLUG = new Map(ROUTES.map((r) => [r.slug, r]));

export const routeTitle = (r: Route) => `${r.from.short} to ${r.to.short}`;
export const isAirport = (r: Route) => r.from.kind === "airport" || r.to.kind === "airport";

export function routeH1(r: Route): string {
  if (r.from.kind === "airport") return `${r.from.short} to ${r.to.short} transfer: private car, fixed price`;
  if (r.to.kind === "airport") return `${r.from.short} to ${r.to.short} drop-off: private car, fixed price`;
  return `${r.from.short} to ${r.to.short} car service: private driver, fixed price`;
}

export function routeAnswer(r: Route): string {
  const p = routeFare(r);
  const air = r.from.kind === "airport";
  return `A private ${air ? "airport pick-up" : "car"} from ${r.from.name} to ${r.to.name} takes about ${r.minutes} minutes (${r.km} km). Fares start around AED ${p} for a sedan, and the exact fixed price is confirmed on WhatsApp before you travel: no meter, no surge.${air ? " Your driver tracks the flight and waits at arrivals with a name sign." : ""}`;
}

export const ROUTE_GROUPS: { title: string; pick: (r: Route) => boolean }[] = [
  { title: "Dubai Airport (DXB) transfers", pick: (r) => r.from.key === "dxb" },
  { title: "Abu Dhabi Airport (AUH) transfers", pick: (r) => r.from.key === "auh" },
  { title: "Al Maktoum Airport (DWC) transfers", pick: (r) => r.from.key === "dwc" },
  { title: "Sharjah Airport (SHJ) transfers", pick: (r) => r.from.key === "shj" },
  { title: "City to city", pick: (r) => r.from.kind !== "airport" },
];

export function relatedRoutes(r: Route, n = 8): Route[] {
  return ROUTES.filter((x) => x.slug !== r.slug)
    .map((x) => ({ x, s: (x.from.key === r.from.key ? 0 : 2) + (x.to.key === r.to.key ? 0 : 1) + (x.to.emirate === r.to.emirate ? 0 : 1) }))
    .sort((a, b) => a.s - b.s)
    .slice(0, n)
    .map((v) => v.x);
}

export const RIDE_FAQ: [string, string][] = [
  ["Is the price fixed?", "Yes. We confirm one fixed price on WhatsApp before the ride, including tolls (Salik) and airport parking. No meter and no surge pricing."],
  ["What if my flight is late?", "Your driver tracks the flight number and adjusts. Waiting time at arrivals is included for 60 minutes after landing."],
  ["How do I pay?", "Pay the driver in cash or by card, or get a secure card payment link on WhatsApp before the ride."],
  ["Can I book for tonight?", "Usually yes. Send the request and we confirm a car within minutes when one is free. For early-morning airport runs, book the day before."],
  ["Do you have child seats?", "Yes, on request at no extra charge. Mention the child's age in the note."],
  ["Can I cancel?", "Free cancellation up to 6 hours before pick-up. Tell us on WhatsApp."],
];

/* ---------------- Car rental ---------------- */

export interface Rental {
  slug: string;
  name: string;
  h1: string;
  title: string;
  description: string;
  answer: string;
  /** Typical market price line shown on the page (an estimate, confirmed with the quote). */
  priceLine: string;
  city: string;
  period: "day" | "week" | "month" | "driver";
  points: string[];
  keywords: string[];
  photo: string;
}

const CAR_PHOTO = "/visuals/pickdrop.webp";

export const RENTALS: Rental[] = [
  { slug: "monthly-transport-dubai", name: "Monthly transport to work in Dubai", h1: "Monthly transport in Dubai: daily pick-up and drop to work", title: "Monthly transport Dubai: daily office pick & drop from about AED 450", description: "Daily pick-up from your building to work and back, paid monthly. Shared van seats or a private car, Dubai, Sharjah and Ajman. Get a fixed monthly price on WhatsApp.", answer: "Monthly transport is a fixed seat in a van or car that picks you up at the same time every working day and brings you home. A shared seat usually costs about AED 450–700 a month depending on distance; a private car route costs more. Tell us your building, your office and your hours and we send a fixed monthly price.", priceLine: "Typically AED 450–700 / month for a shared seat", city: "Dubai", period: "month", points: ["Same driver, same time every day", "Shared van seat or private car", "Paid monthly, no car to own", "Pairs with your room: live near your route"], keywords: ["monthly transport dubai", "pick and drop service dubai monthly", "office transport dubai", "monthly car lift dubai"], photo: "/visuals/ride-car.webp" },
  { slug: "sharjah-to-dubai-monthly-transport", name: "Sharjah to Dubai monthly transport", h1: "Sharjah to Dubai daily transport, paid monthly", title: "Sharjah to Dubai monthly pick & drop from about AED 550", description: "Daily commute from Sharjah or Ajman to your office in Dubai and back, one fixed monthly price. Shared van or private car. Quotes on WhatsApp.", answer: "Living in Sharjah and working in Dubai is the most common commute in the UAE. A shared seat from Al Nahda, Al Taawun or Al Majaz to Deira, Bur Dubai or Business Bay usually costs about AED 550–850 a month. Send your pick-up area, office and hours for a fixed price.", priceLine: "Typically AED 550–850 / month for a shared seat", city: "Sharjah", period: "month", points: ["Morning pick-up, evening drop", "Avoid parking and Salik costs", "Shared van seat or private car", "Fixed monthly price"], keywords: ["sharjah to dubai monthly transport", "sharjah to dubai pick and drop", "car lift sharjah to dubai"], photo: "/visuals/ride-car.webp" },
  { slug: "monthly-car-rental-dubai", name: "Monthly car rental in Dubai", h1: "Monthly car rental in Dubai: no deposit options, insurance included", title: "Monthly car rental Dubai from about AED 1,500", description: "Rent a car monthly in Dubai with insurance and maintenance included. Sedans, SUVs and 7-seaters, delivered to your door. Get quotes on WhatsApp in minutes.", answer: "Monthly rental is usually the cheapest way to have a car in Dubai if you can't buy yet. A small sedan typically costs about AED 1,500–2,200 a month with insurance and servicing included. Tell us the car, start date and your area and we send you quotes from licensed rental companies.", priceLine: "Typically AED 1,500–2,200 / month for a small sedan", city: "Dubai", period: "month", points: ["Insurance and maintenance included", "Delivered to your building", "Low or no deposit options", "Swap the car if it breaks down"], keywords: ["monthly car rental dubai", "cheap monthly car rental dubai", "car rental dubai monthly no deposit"], photo: CAR_PHOTO },
  { slug: "cheap-car-rental-dubai", name: "Cheap car rental in Dubai", h1: "Cheap car rental in Dubai by the day, week or month", title: "Cheap car rental in Dubai: daily, weekly, monthly", description: "Budget car rental in Dubai from about AED 80 a day. Compare quotes from licensed companies on WhatsApp. Delivery to your door.", answer: "Budget cars (Nissan Sunny, Toyota Yaris or similar) usually rent for about AED 80–120 a day, AED 450–650 a week, or AED 1,500–2,000 a month. Send your dates and we reply with the best live quotes.", priceLine: "Typically from AED 80 / day", city: "Dubai", period: "day", points: ["Economy cars from licensed companies", "Daily, weekly and monthly", "Free delivery in most areas", "Clear deposit and mileage terms"], keywords: ["cheap car rental dubai", "car rental dubai daily", "budget car hire dubai"], photo: CAR_PHOTO },
  { slug: "weekly-car-rental-dubai", name: "Weekly car rental in Dubai", h1: "Weekly car rental in Dubai: delivered, insured, fixed price", title: "Weekly car rental Dubai from about AED 450", description: "Rent a car for a week in Dubai. Economy, SUV and 7-seater, insurance included, delivered to you. Quotes on WhatsApp.", answer: "A week's rental usually costs about AED 450–650 for an economy car and AED 900+ for an SUV. Tell us the dates and pick-up point and we confirm a car the same day.", priceLine: "Typically AED 450–650 / week for economy", city: "Dubai", period: "week", points: ["Insurance included", "Pick-up at the airport or your building", "Unlimited or high-mileage options", "Same-day delivery"], keywords: ["weekly car rental dubai", "car hire one week dubai"], photo: CAR_PHOTO },
  { slug: "car-rental-with-driver-dubai", name: "Car with driver in Dubai", h1: "Car with driver in Dubai: hourly, daily or monthly chauffeur", title: "Car with driver Dubai: hourly, full day, monthly", description: "Hire a car with a driver in Dubai by the hour, the day or the month. Office runs, shopping, viewings, family days out. Fixed price on WhatsApp.", answer: "A car with a driver usually costs about AED 80–120 an hour (minimum 3–4 hours) or AED 450–700 for a full day in a sedan. Monthly office and school routes are quoted per route.", priceLine: "Typically AED 450–700 / full day (sedan)", city: "Dubai", period: "driver", points: ["Hourly, half day and full day", "Monthly office or school route", "Airport and city to city", "Professional licensed drivers"], keywords: ["car with driver dubai", "chauffeur service dubai", "hire driver dubai per hour"], photo: CAR_PHOTO },
  { slug: "suv-rental-dubai", name: "SUV rental in Dubai", h1: "SUV rental in Dubai: family SUVs and 4x4s", title: "SUV rental Dubai: daily, weekly, monthly", description: "Rent an SUV or 4x4 in Dubai for family trips, desert drives or a month. Delivered to you, insurance included.", answer: "Mid-size SUVs usually rent for about AED 150–250 a day or AED 3,000–4,500 a month; big 4x4s cost more. Send the dates and we send quotes.", priceLine: "Typically AED 150–250 / day", city: "Dubai", period: "day", points: ["Family SUVs and 4x4s", "Child seats on request", "Delivered to your door", "Insurance included"], keywords: ["suv rental dubai", "4x4 rental dubai", "rent suv dubai monthly"], photo: CAR_PHOTO },
  { slug: "7-seater-van-rental-dubai", name: "7-seater and van rental", h1: "7-seater and van rental in Dubai, with or without driver", title: "7-seater car and van rental in Dubai", description: "Rent a 7-seater or a van in Dubai for families, groups and moving day. With or without a driver.", answer: "A 7-seater (Toyota Innova or similar) usually rents for about AED 180–280 a day. With a driver, groups and families get one fixed price per trip or per day.", priceLine: "Typically AED 180–280 / day", city: "Dubai", period: "day", points: ["7 seats and big boot", "With or without a driver", "Airport group pick-ups", "Moving day vans"], keywords: ["7 seater rental dubai", "van rental dubai", "van with driver dubai"], photo: CAR_PHOTO },
  { slug: "car-rental-dubai-airport", name: "Car rental at Dubai Airport", h1: "Car rental at Dubai Airport (DXB): collect when you land", title: "Car rental at Dubai Airport DXB", description: "Rent a car and collect it at Dubai International Airport when you land. Or take a private transfer to your room. Quotes on WhatsApp.", answer: "Book before you fly and the car is waiting at DXB arrivals. If you don't drive yet in the UAE, take a fixed-price transfer to your room instead.", priceLine: "Typically from AED 90 / day", city: "Dubai", period: "day", points: ["Meet at arrivals", "Daily, weekly, monthly", "Return anywhere in Dubai", "Or a fixed-price transfer"], keywords: ["car rental dubai airport", "dxb car hire", "rent a car dubai airport"], photo: CAR_PHOTO },
  { slug: "car-rental-abu-dhabi", name: "Car rental in Abu Dhabi", h1: "Car rental in Abu Dhabi: daily, weekly and monthly", title: "Car rental Abu Dhabi: daily, weekly, monthly quotes", description: "Rent a car in Abu Dhabi or at Abu Dhabi Airport (AUH). Economy to SUV, delivered, insurance included.", answer: "Economy cars in Abu Dhabi usually rent for about AED 90–130 a day or AED 1,600–2,300 a month. We send live quotes from licensed companies.", priceLine: "Typically from AED 90 / day", city: "Abu Dhabi", period: "day", points: ["Collect at AUH or your building", "Daily, weekly, monthly", "Drive to Dubai allowed", "Insurance included"], keywords: ["car rental abu dhabi", "monthly car rental abu dhabi", "auh airport car hire"], photo: CAR_PHOTO },
  { slug: "car-rental-sharjah", name: "Car rental in Sharjah", h1: "Car rental in Sharjah: cheap daily and monthly cars", title: "Car rental Sharjah: daily and monthly", description: "Cheap car rental in Sharjah and Sharjah Airport. Daily, weekly and monthly, delivered to you.", answer: "Sharjah rentals are often a little cheaper than Dubai: economy cars from about AED 75 a day or AED 1,400 a month.", priceLine: "Typically from AED 75 / day", city: "Sharjah", period: "day", points: ["Delivered in Sharjah and Ajman", "Daily, weekly, monthly", "Drive in Dubai allowed", "Insurance included"], keywords: ["car rental sharjah", "monthly car rental sharjah", "cheap car hire sharjah"], photo: CAR_PHOTO },
  { slug: "luxury-car-rental-dubai", name: "Luxury car rental in Dubai", h1: "Luxury car rental in Dubai: Mercedes, BMW, Range Rover", title: "Luxury car rental Dubai", description: "Rent a luxury car in Dubai by the day or week, or book a chauffeur in a Mercedes S class. Quotes on WhatsApp.", answer: "Luxury rentals usually start around AED 600 a day for a Mercedes E class and go up from there. Chauffeur service in an S class is quoted per trip or per day.", priceLine: "Typically from AED 600 / day", city: "Dubai", period: "day", points: ["Mercedes, BMW, Range Rover", "With or without a chauffeur", "Delivered to your hotel or home", "Insurance included"], keywords: ["luxury car rental dubai", "rent mercedes dubai", "chauffeur s class dubai"], photo: CAR_PHOTO },
];
export const RENTAL_BY_SLUG = new Map(RENTALS.map((r) => [r.slug, r]));

export const RENTAL_FAQ: [string, string][] = [
  ["What do I need to rent a car in the UAE?", "A valid UAE driving licence, or for visitors an international driving permit or a licence from an accepted country, plus your passport or Emirates ID and a credit card for the deposit."],
  ["Is there a deposit?", "Usually AED 1,000–1,500 held on a card and released after the rental, minus any fines or Salik tolls. Some monthly offers have low or no deposit."],
  ["Who is the rental company?", "Licensed UAE rental companies we work with. You get the company name, the car and the full terms before you pay."],
  ["Are tolls and fines included?", "Salik tolls and traffic fines are charged at cost after the rental, as with every UAE rental company."],
];
