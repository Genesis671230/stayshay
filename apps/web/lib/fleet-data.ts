/**
 * The fleet and the ride services built on it. Client-safe (no fs): types, the default fleet, the services
 * and the price rules. The live fleet is fleet.json in the data dir (lib/fleet.ts), edited in Admin → Fleet;
 * these defaults seed it the first time.
 *
 * Honesty rules: cars are booked through licensed partner operators, the model shown "or similar", photos are
 * representative, and every price is "from", confirmed in writing before anyone pays.
 */

export type ServiceKey = "airport-pickup" | "desert-safari" | "city-tours" | "weekend-trips" | "student-transport" | "student-limousine" | "corporate-fleet" | "wedding-cars";

export interface Vehicle {
  key: string;
  name: string;
  /** "Business sedan", "Luxury SUV", "Stretch limousine"… */
  class: string;
  seats: number;
  bags: number;
  photo: string;
  /** Rates in AED. 0 = not offered at that rate. */
  hour: number;
  minHours: number;
  day: number;
  transfer: number;
  /** Monthly private pick & drop (student / office), one route, working days. */
  month: number;
  /** Private desert safari, per car (pickup, dunes, camp and back). */
  safari: number;
  /** Wedding / event package, 5 hours with decoration where it applies. */
  package5: number;
  services: ServiceKey[];
  active: boolean;
  note?: string;
}

export const DEFAULT_FLEET: Vehicle[] = [
  { key: "lexus-es", name: "Lexus ES 300h", class: "Business sedan", seats: 3, bags: 2, photo: "/visuals/rides/line-lexus-es.webp", hour: 160, minHours: 3, day: 1200, transfer: 240, month: 3200, safari: 0, package5: 0, services: ["airport-pickup", "city-tours", "weekend-trips", "student-transport", "corporate-fleet"], active: true },
  { key: "e-class", name: "Mercedes-Benz E-Class", class: "Executive sedan", seats: 3, bags: 2, photo: "/visuals/rides/line-e-class.webp", hour: 190, minHours: 3, day: 1450, transfer: 280, month: 3800, safari: 0, package5: 950, services: ["airport-pickup", "city-tours", "weekend-trips", "student-transport", "corporate-fleet", "wedding-cars"], active: true },
  { key: "s-class", name: "Mercedes-Benz S-Class", class: "First-class sedan", seats: 3, bags: 2, photo: "/visuals/rides/line-s-class.webp", hour: 380, minHours: 3, day: 2900, transfer: 550, month: 0, safari: 0, package5: 1750, services: ["airport-pickup", "city-tours", "student-limousine", "corporate-fleet", "wedding-cars"], active: true },
  { key: "yukon", name: "GMC Yukon Denali", class: "Luxury SUV", seats: 6, bags: 5, photo: "/visuals/rides/line-yukon.webp", hour: 240, minHours: 3, day: 1750, transfer: 340, month: 4200, safari: 1450, package5: 1200, services: ["airport-pickup", "desert-safari", "city-tours", "weekend-trips", "student-limousine", "corporate-fleet", "wedding-cars"], active: true },
  { key: "v-class", name: "Mercedes-Benz V-Class", class: "VIP van", seats: 7, bags: 6, photo: "/visuals/rides/line-v-class.webp", hour: 250, minHours: 3, day: 1850, transfer: 360, month: 4500, safari: 0, package5: 1300, services: ["airport-pickup", "city-tours", "weekend-trips", "student-transport", "student-limousine", "corporate-fleet", "wedding-cars"], active: true },
  { key: "land-cruiser", name: "Toyota Land Cruiser", class: "Desert 4x4", seats: 6, bags: 4, photo: "/visuals/rides/line-land-cruiser.webp", hour: 220, minHours: 4, day: 1600, transfer: 0, month: 0, safari: 1250, package5: 0, services: ["desert-safari", "weekend-trips"], active: true },
  { key: "g-class", name: "Mercedes-AMG G 63", class: "Statement SUV", seats: 4, bags: 3, photo: "/visuals/rides/line-g63.webp", hour: 480, minHours: 3, day: 3600, transfer: 0, month: 0, safari: 2400, package5: 2300, services: ["desert-safari", "student-limousine", "wedding-cars"], active: true },
  { key: "stretch", name: "Cadillac Escalade stretch", class: "Stretch limousine, up to 10", seats: 10, bags: 2, photo: "/visuals/rides/fleet-stretch.webp", hour: 600, minHours: 3, day: 0, transfer: 0, month: 0, safari: 0, package5: 2900, services: ["student-limousine", "wedding-cars"], active: true },
  { key: "ghost", name: "Rolls-Royce Ghost", class: "Wedding & VIP", seats: 3, bags: 1, photo: "/visuals/rides/fleet-ghost.webp", hour: 950, minHours: 4, day: 6500, transfer: 0, month: 0, safari: 0, package5: 3900, services: ["wedding-cars", "student-limousine"], active: true },
  { key: "hiace", name: "Toyota Hiace, 12 seats", class: "Group van", seats: 12, bags: 10, photo: "/visuals/rides/line-hiace.webp", hour: 190, minHours: 4, day: 1350, transfer: 380, month: 5200, safari: 0, package5: 0, services: ["student-transport", "corporate-fleet", "weekend-trips", "airport-pickup"], active: true },
];

/* ---------------------------------------------------------------- services */

export type Unit = "transfer" | "safari" | "hour" | "day" | "month" | "package5";

export interface RideService {
  key: ServiceKey;
  /** Menu name: "Desert safari". */
  name: string;
  /** "Desert safari with private pickup from {area}". */
  h1: (area: string) => string;
  title: (area: string) => string;
  eyebrow: string;
  unit: Unit;
  photo: string;
  /** The direct answer AI engines quote (no price, the table carries it). */
  answer: (area: string) => string;
  included: string[];
  /** What to check before paying: the section ChatGPT quotes most for rides. */
  checks: string[];
  faq: (area: string) => [string, string][];
  keywords: string[];
  /** Where the trip goes, for drive times from each area. */
  destinations: { name: string; lat: number; lng: number }[];
  wa: (area: string) => string;
  premium?: boolean;
  /** The car the booking stage opens on (the one the page sells). */
  lead?: string;
}

const D = (name: string, lat: number, lng: number) => ({ name, lat, lng });

export const RIDE_SERVICES: RideService[] = [
  {
    key: "desert-safari",
    name: "Desert safari",
    eyebrow: "Private desert safari",
    h1: (a) => `Private desert safari with pickup from ${a}`,
    title: (a) => `Private desert safari with pickup from ${a} | Land Cruiser, your group only`,
    unit: "safari",
    lead: "land-cruiser",
    photo: "/visuals/rides/fleet-landcruiser.webp",
    answer: (a) => `A private desert safari picks you up at your door in ${a} in a 4x4 for your group only, drives you to the red dunes for dune bashing and sunset, then a desert camp with dinner, and brings you home. Morning, evening and overnight trips. The price is per car, not per person.`,
    included: ["Pickup and drop at your building", "Private 4x4, your group only", "Dune drive with a trained desert driver", "Sunset stop and photos", "Camp with BBQ dinner and shows (evening)", "Water on board"],
    checks: ["Is the price per car or per person?", "Is the camp shared or private?", "Quad bikes and sandboarding: included or extra?", "Pickup time and the time you are back home", "Child seats and the driver's desert licence"],
    faq: (a) => [
      [`How long is the drive from ${a} to the dunes?`, `It depends on the camp; the table above shows the drive from ${a} to the main desert areas. Evening safaris usually pick up between 2:30 and 3:30 pm.`],
      ["Is a private safari worth it over a shared one?", "Shared trips seat you with strangers and run to a fixed plan. A private car stops when you want, suits families with small children and costs less per person once you are four or more."],
      ["Can pregnant guests or small children go?", "Dune driving is not recommended in pregnancy or with back problems. Ask for a soft drive or a camp-only trip; children need a car seat, which we arrange on request."],
    ],
    keywords: ["private desert safari dubai", "desert safari with pickup", "private desert safari land cruiser", "vip desert safari dubai"],
    destinations: [D("Lahbab red dunes", 24.995, 55.613), D("Al Marmoom desert", 24.83, 55.37), D("Al Awir desert", 25.15, 55.56)],
    wa: (a) => `Hi Stayshay, I'd like a private desert safari with pickup from ${a}. Date and number of people: `,
  },
  {
    key: "city-tours",
    name: "City tours",
    eyebrow: "Private city tour",
    h1: (a) => `Private Dubai city tour with a driver, from ${a}`,
    title: (a) => `Private Dubai city tour with driver from ${a} | by the hour`,
    unit: "hour",
    photo: "/visuals/rides/night.webp",
    answer: (a) => `A private city tour is a car and driver by the hour, starting at your building in ${a}. You choose the stops: Burj Khalifa, Dubai Mall, Old Dubai and the souks, Jumeirah Mosque, Palm Jumeirah, Dubai Marina. The driver waits while you visit.`,
    included: ["Car and driver for the hours you book", "Pickup and drop at your building", "Waiting at every stop", "Fuel, Salik tolls and parking", "Water and Wi-Fi on board", "A suggested route or your own"],
    checks: ["Minimum hours and the price of each extra hour", "Are Salik tolls and parking included?", "Entry tickets are separate", "The exact car model, not just the class", "English-speaking driver if you need one"],
    faq: (a) => [
      ["How many hours do I need?", "Three hours covers Downtown and the Marina; five covers Old Dubai, Jumeirah and the Palm too; a full day (10 hours) adds Abu Dhabi or Hatta."],
      [`Can the driver pick us up from a hotel instead of ${a}?`, "Yes, from any address in Dubai. Tell us when you book."],
    ],
    keywords: ["private city tour dubai", "dubai tour with driver", "hire car with driver for sightseeing dubai"],
    destinations: [D("Burj Khalifa", 25.197, 55.274), D("Old Dubai souks", 25.268, 55.296), D("Palm Jumeirah", 25.112, 55.139)],
    wa: (a) => `Hi Stayshay, I'd like a private city tour from ${a}. Date, hours and people: `,
  },
  {
    key: "weekend-trips",
    name: "Weekend trips",
    eyebrow: "Weekend day trips",
    h1: (a) => `Weekend day trips from ${a} with a private driver`,
    title: (a) => `Weekend day trips from ${a}: Abu Dhabi, Hatta, Fujairah, RAK with a driver`,
    unit: "day",
    photo: "/visuals/rides/abudhabi.webp",
    answer: (a) => `Pick a weekend plan and a car; the driver collects you in ${a} in the morning and brings you back at night. Popular plans: Abu Dhabi (Grand Mosque and Louvre), Hatta (dam and kayaks), Fujairah and Khor Fakkan beaches, Jebel Jais in Ras Al Khaimah, and Al Ain.`,
    included: ["Full day, up to 10 hours", "Pickup and drop in your area", "Fuel and tolls", "Driver's waiting time at every stop", "A route plan for the day"],
    checks: ["Hours included and the price of overtime", "Driver's meal and rest stops", "Entry tickets are separate", "Return time on the last day of the weekend"],
    faq: (a) => [
      [`What is the easiest weekend trip from ${a}?`, `Abu Dhabi or Hatta. The table above shows the drive time from ${a} to each one.`],
      ["Can we stay overnight?", "Yes. Two-day trips are priced as two days plus the driver's room, or the car can go back and collect you the next day."],
    ],
    keywords: ["day trip from dubai with private driver", "weekend trips from dubai", "hatta trip with driver", "abu dhabi day trip private car"],
    destinations: [D("Abu Dhabi", 24.413, 54.475), D("Hatta", 24.8, 56.12), D("Fujairah", 25.128, 56.326), D("Jebel Jais, RAK", 25.94, 56.13), D("Al Ain", 24.207, 55.745)],
    wa: (a) => `Hi Stayshay, I'd like a weekend day trip from ${a}. Where, date and people: `,
  },
  {
    key: "student-transport",
    name: "Student pick & drop",
    eyebrow: "Student pick & drop",
    h1: (a) => `Student pick & drop from ${a}, monthly`,
    title: (a) => `Student pick and drop from ${a} to university and school, monthly`,
    unit: "month",
    lead: "hiace",
    photo: "/visuals/rides/commute.webp",
    answer: (a) => `A fixed driver collects the student in ${a} at the same time every school day and brings them home after class, paid monthly. Private car for one student, or a seat in a van shared with students on the same route to Dubai Academic City, Knowledge Park, Silicon Oasis or University City in Sharjah.`,
    included: ["Same driver, same times, every school day", "Door-to-door, private car or shared van", "Driver's name, photo and car plate before day one", "Live location on WhatsApp", "Paid monthly, cancel with one month's notice"],
    checks: ["RTA permit for school transport, especially for children", "What happens on exam days and holidays", "Waiting time if class runs late", "Replacement car if the usual one is off", "Female driver on request"],
    faq: (a) => [
      [`Which universities can you reach from ${a}?`, `All of them; the table above shows the drive from ${a} to the main campuses. Tell us the campus and class times.`],
      ["Is a shared van cheaper?", "Yes, a seat in a shared van costs much less than a private car, but the route depends on other students joining. We confirm the route and the seat before you pay."],
      ["Do you take school children?", "Yes, with an RTA-permitted operator and a female attendant on request. We share the operator's permit before the first day."],
    ],
    keywords: ["student pick and drop dubai", "university transport dubai monthly", "academic city transport", "school pick and drop dubai"],
    destinations: [D("Dubai Academic City", 25.121, 55.418), D("Dubai Knowledge Park", 25.1, 55.164), D("Dubai Silicon Oasis", 25.12, 55.386), D("University City, Sharjah", 25.288, 55.476)],
    wa: (a) => `Hi Stayshay, I need monthly student pick and drop from ${a}. University/school and class times: `,
  },
  {
    key: "student-limousine",
    name: "Graduation & prom limo",
    eyebrow: "Graduation & prom limousine",
    h1: (a) => `Graduation and prom limousine from ${a}`,
    title: (a) => `Graduation & prom limousine from ${a} | stretch limo, G 63, Rolls-Royce`,
    unit: "hour",
    premium: true,
    lead: "stretch",
    photo: "/visuals/rides/fleet-stretch.webp",
    answer: (a) => `Arrive at graduation, prom or a birthday together: a stretch limousine for up to ten, a G 63 or a Rolls-Royce, with a uniformed chauffeur who collects everyone in ${a}, waits at the venue and takes everyone home. Booked by the hour, minimum three.`,
    included: ["Uniformed chauffeur", "Pickup from one or more addresses", "Waiting at the venue", "Fuel, tolls and parking", "Soft drinks and water", "No alcohol for under-21 bookings"],
    checks: ["The exact car (ask for photos of the real car)", "Minimum hours and overtime price", "How many passengers by law", "Return time and extra stops", "Deposit and cancellation terms"],
    faq: (a) => [
      ["How many students fit in a stretch limousine?", "Up to ten seated with seatbelts. For larger groups book two cars or a VIP van."],
      [`Can parents book it from ${a} and pay online?`, "Yes. A parent books, we send the chauffeur's details and a card link, and you can track the car on WhatsApp."],
    ],
    keywords: ["prom limousine dubai", "graduation limo dubai", "limousine for students dubai", "stretch limo hire dubai"],
    destinations: [D("Downtown Dubai", 25.197, 55.274), D("Dubai Marina", 25.08, 55.14), D("Atlantis, Palm", 25.13, 55.117)],
    wa: (a) => `Hi Stayshay, I'd like a limousine for graduation/prom from ${a}. Date, hours and number of students: `,
  },
  {
    key: "corporate-fleet",
    name: "Book a fleet",
    eyebrow: "Corporate & event fleet",
    h1: (a) => `Book a fleet for events and staff in ${a}`,
    title: (a) => `Corporate fleet booking in ${a} | sedans, SUVs, VIP vans, buses by the day`,
    unit: "day",
    photo: "/visuals/rides/chauffeur.webp",
    answer: (a) => `One booking for many cars: executive sedans, SUVs, VIP vans and 12-seat vans for conferences, roadshows, guest transfers and staff transport, with one coordinator, one WhatsApp group and one invoice. Cars start from ${a} or wherever your guests are.`,
    included: ["A dedicated coordinator on the day", "Matched cars and uniformed drivers", "Airport meet and greet with name boards", "Standby car on larger bookings", "One VAT invoice for the whole fleet"],
    checks: ["Written service agreement with times and cars", "Replacement car if one breaks down", "Overtime and waiting rates per car", "Dispatch contact on the day", "Trade licence and insurance of the operator"],
    faq: (a) => [
      ["How many cars can you supply?", "From two to fifty on one booking, with notice. Tell us the dates, the venues and the guest list size."],
      [`Do you cover venues outside ${a}?`, "Yes, anywhere in the UAE: the table above shows the main venues and the drive from here."],
    ],
    keywords: ["corporate fleet booking dubai", "event transport dubai", "chauffeur fleet hire dubai", "staff transport dubai"],
    destinations: [D("Dubai World Trade Centre", 25.224, 55.287), D("Expo City Dubai", 24.963, 55.15), D("Dubai Exhibition Centre", 24.96, 55.153)],
    wa: (a) => `Hi Stayshay, I need a fleet for an event/staff in ${a}. Dates, cars and guests: `,
  },
  {
    key: "wedding-cars",
    name: "Wedding cars",
    eyebrow: "Wedding fleet",
    h1: (a) => `Wedding cars and convoy from ${a}`,
    title: (a) => `Wedding car hire from ${a} | Rolls-Royce, S-Class, convoy`,
    unit: "package5",
    premium: true,
    lead: "ghost",
    photo: "/visuals/rides/fleet-ghost.webp",
    answer: (a) => `A Rolls-Royce or S-Class for the couple, matching cars for the family and a VIP van for guests, decorated and driven by uniformed chauffeurs. Five-hour packages from ${a} to the venue, the photo shoot and the hotel.`,
    included: ["Five hours with the car and chauffeur", "Flowers and ribbon decoration", "Red carpet and door service", "Convoy coordination for several cars", "Fuel, tolls and parking"],
    checks: ["Photos of the actual car, not a catalogue", "Decoration included or extra", "Overtime price per hour", "Arrival time buffer before the ceremony", "Deposit and the date it becomes non-refundable"],
    faq: (a) => [
      ["How far ahead should we book?", "Rolls-Royce dates in the wedding season (October to April) go two to three months ahead. Convoys need at least two weeks."],
      [`Can the convoy start in ${a} and end at a hotel?`, "Yes. The package covers the route you give us inside five hours; extra hours are billed per car."],
    ],
    keywords: ["wedding car hire dubai", "rolls royce wedding car dubai", "wedding convoy dubai", "bridal car dubai"],
    destinations: [D("Jumeirah beach hotels", 25.141, 55.185), D("Downtown Dubai venues", 25.197, 55.274), D("Palm Jumeirah", 25.112, 55.139)],
    wa: (a) => `Hi Stayshay, we'd like wedding cars from ${a}. Date, cars and hours: `,
  },
];

export const SERVICE_BY_KEY = new Map(RIDE_SERVICES.map((s) => [s.key, s]));

const UNIT_LABEL: Record<Unit, string> = { transfer: "per transfer", safari: "per car", hour: "per hour", day: "per day (10 h)", month: "per month", package5: "5-hour package" };
export const unitLabel = (u: Unit) => UNIT_LABEL[u];

const r50 = (n: number) => Math.round(n / 50) * 50;

/**
 * A car's price for a service, from an area that is `km` from the service's nearest destination.
 * Longer runs add distance; everything rounds to AED 50. Returns 0 when the car doesn't do that service.
 */
export function priceFor(v: Vehicle, s: RideService, km = 0): number {
  if (!v.active || !v.services.includes(s.key)) return 0;
  switch (s.unit) {
    case "safari":
      return v.safari ? r50(v.safari + Math.max(0, km - 40) * 4) : 0;
    case "hour":
      return v.hour ? v.hour : 0;
    case "day":
      return v.day ? r50(v.day + Math.max(0, km - 120) * 3) : 0;
    case "month":
      return v.month ? r50(v.month + km * 30) : 0;
    case "package5":
      return v.package5 ? v.package5 : 0;
    default:
      return v.transfer;
  }
}

export const fleetFor = (fleet: Vehicle[], s: RideService) => fleet.filter((v) => v.active && v.services.includes(s.key) && priceFor(v, s) > 0);
