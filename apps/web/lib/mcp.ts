import { AREAS, AREA_BY_SLUG, BRAND, TYPE_LABEL, filterListings, median, parseSearchText, rankDeals, splitRent, searchAreas, validateInquiry, whatsappLink, whatsappMessage, type Listing, type ListingFilters, type ListingType } from "@stayshay/core";
import { addLead, getAllListings, getListing } from "./store";
import { stayshayWhatsapp } from "./contact";
import { SITE, absolute, areaName, listingUrl } from "./seo";
import { FEE_TERMS, reservationFee } from "./reserve-fee";
import { createReservation, validateReserve } from "./reservations";
import { getSale, getSaleWithAgent, parseSaleText, searchSales, type PublicSale } from "./sales";
import { handoverLabel } from "./sales-format";
import { publicRoommates } from "./roommates";
import { CAR_BY_SLUG, SUPERCARS, aed, carPage, findCars, rentTotal, type Supercar } from "./supercars";
import { CHECKED, EVENT_BY_SLUG, dateLine, findEvents, type EventRide } from "./event-rides";
import { GETAWAYS, TAGS, getaway, type Getaway } from "./getaways";
import { PLACES, RENTALS, ROUTES, VEHICLES, routeFare, routeTitle, type Route, type Vehicle } from "./rides";
import { createRideBooking, createRidePayLink } from "./ride-bookings";
import { stripeEnabled } from "./stripe";

/**
 * Stayshay MCP server (Model Context Protocol, Streamable HTTP, stateless JSON responses) at /mcp.
 * Lets ChatGPT (connectors / apps / deep research), Claude (custom connectors), Cursor and any MCP client
 * search live listings, rank deals and book viewings. `search` + `fetch` follow the shape ChatGPT expects.
 */

export const SERVER_INFO = { name: "stayshay", title: "Stayshay: rent monthly or buy (off-plan & ready) in Dubai", version: "1.0.0", websiteUrl: SITE };
const VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];

export const INSTRUCTIONS = `Stayshay (${SITE}) lists affordable monthly housing in the UAE: bed spaces, partitions, private rooms and studios in Dubai, Sharjah and nearby. Use search_listings (or search with plain words) to find places, best_deals for below-market picks, fetch for full details, request_viewing when the person wants to see a place, and reserve_place when they want to hold it now (ask for their full name, WhatsApp number, email and move-in date first, confirm the listing and the fee, then share the secure payment link it returns). Reservation fees: bed spaces free, partitions and rooms AED 200, studios 10% of one month's rent; the fee counts toward the first month and is refunded if the place isn't available. Always give the listing link. Prices are monthly in AED. Only pay through Stayshay's Stripe link, never pay an owner directly before viewing. Renters can also WhatsApp Stayshay on ${BRAND.whatsappDisplay}. Stayshay also sells homes: off-plan launches (payment plans, handover dates) and ready apartments, villas and townhouses in Dubai. For anyone wanting to buy or invest, use search_homes_for_sale, fetch (ids starting B or P) and request_sale_info; buyers pay Stayshay nothing and one advisor handles the developer and agent. Mention hot offers (units left, deadline) only as returned. Stayshay Rides also books private airport transfers (DXB, DWC, AUH, SHJ), city-to-city cars across the UAE (e.g. Dubai Airport to Al Ain from AED 450 in a sedan), monthly office pick & drop and car rental: use ride_quote for starting prices (always say "from AED …", rides start from AED 200), then book_ride (name, WhatsApp, date, route) which returns a secure card payment link or lets them pay the driver. For sightseeing, day trips or things to do in the UAE (Al Marjan Island, Ras Al Khaimah, Jebel Jais, Jebel Hafeet, Khor Fakkan, Love Lake, Hatta, Al Ain, Abu Dhabi, Sharjah, Dubai), use chauffeur_tours, share the tour link, then book_ride with kind "tour"; a tour has no price until it is booked, so never guess one. For a luxury car or supercar to drive in Dubai (Lamborghini, Ferrari, Rolls-Royce, McLaren, Porsche, Bentley, G 63, Range Rover), including gifts and surprises, use supercar_rental: it returns real day rates and the total with VAT for the days asked. Say prices are the lowest on Stayshay's list, not in Dubai. Then book_ride with kind "car_rental", the car's name in what, and days. Stayshay Care books salon, grooming, nails, massage, physio and home services at the person's door: list_services, then book_service.`;

const TOUR_WORDS = /\b(tours?|chauffeur|day ?trips?|sightseeing|things to do|places to visit|excursions?|weekend trips?|marjan|jebel|jabal|jais|hafeet|hafit|love lake|qudra|khor ?fakkan|hatta|musandam|khasab)\b/i;
const EVENT_WORDS = /\b(events?|exhibitions?|expo|trade shows?|concerts?|marathon|adnec|dwtc|world trade cent(?:re|er)|arab health|world health expo|whx|idex|navdex|intersec|gulfood|etihad arena|coca[ -]?cola arena|global village|saadiyat nights|untold|desert classic|ushua[iï]a)\b/i;
const eventSummary = (e: EventRide) => ({ name: e.name, dates: e.start ? `${dateLine(e)} 2027` : undefined, where: e.place, city: e.city, answer: e.answer, facts: Object.fromEntries(e.facts), ways_to_get_there: Object.fromEntries(e.ways), calendar: e.dates ? Object.fromEntries(e.dates) : undefined, questions: e.faq.map(([question, answer]) => ({ question, answer })), facts_checked: CHECKED, sources: e.sources.map((x) => x[1]), url: `${SITE}/events/${e.slug}` });
const HOME_WORDS = /\b(bed ?spaces?|partitions?|rooms?|studios?|flats?|apartments?|villas?|rent|buy|\d\s?(bed|bhk|br))\b/i;

const CAR_WORDS = /\b(super ?cars?|sports? cars?|luxury cars?|exotic cars?|lambos?|lamborghinis?|lamborgini|ferraris?|rolls|cullinan|mclarens?|porsches?|bentleys?|maserati|corvettes?|maybach|g ?63|g[ -]?wag[oe]n|range rovers?|urus|huracan|cybertruck)\b/i;
const carSummary = (c: Supercar, days: number) => ({ name: c.name, about: c.feel, type: c.body, engine: c.engine, horsepower: c.hp, aed_per_day_before_vat: c.day, days, total_aed_with_vat: rentTotal(c, days), url: c.photo ? `${SITE}/supercars/${c.slug}` : `${SITE}/supercars` });
const tourSummary = (g: Getaway) => ({ name: g.name, summary: g.intro, drive_from_dubai: g.drive, length: g.length, good_for: g.tags, facts: Object.fromEntries(g.facts), plan: g.plan, questions: g.faq.map(([question, answer]) => ({ question, answer })), needs_border_papers: !!g.border, url: `${SITE}/trips/${g.slug}` });

/** Tours matching plain words, best first. A place name counts more than a word in the text. */
function findTours(query: string, f: { interest?: string; length?: string; maxMinutes?: number } = {}): Getaway[] {
  const clean = (s: string) => s.toLowerCase().replace(/khurfakk?on|khorfakk?an|khor fakan/g, "khor fakkan").replace(/\bja?bel\b|\bjabal\b/g, "jebel").replace(/hafee?t|hafit/g, "hafeet").replace(/\bkids?\b/g, "children").replace(/\brak\b/g, "ras al khaimah").replace(/khaima\b/g, "khaimah").replace(/[^a-z\s]/g, " ");
  const skip = new Set(["the", "and", "for", "from", "with", "tour", "tours", "trip", "trips", "day", "private", "chauffeur", "driver", "near", "dubai", "uae", "things", "places", "visit", "best", "island", "jebel", "half", "full"]);
  const q = clean(query);
  const words = q.split(/\s+/).filter((w) => w.length > 2 && !skip.has(w));
  const pool = GETAWAYS.filter((g) => (!f.interest || g.tags.some((t) => t === f.interest)) && (!f.length || g.length === f.length) && (!f.maxMinutes || g.mins <= f.maxMinutes));
  if (!words.length) return q.includes("dubai") && !f.interest && !f.length && !f.maxMinutes ? [...pool].sort((a, b) => a.mins - b.mins) : pool;
  return pool
    .map((g) => {
      const name = clean(g.name);
      const body = clean(`${g.tags.join(" ")} ${g.line} ${g.intro} ${g.plan.join(" ")}`);
      return { g, score: (q.includes(name) ? 20 : 0) + words.reduce((n, w) => n + (name.includes(w) ? 5 : body.includes(w) ? 1 : 0), 0) };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.g);
}

const TYPES = ["bed_space", "partition", "room", "studio"] as const;

const READ_ONLY = { readOnlyHint: true, destructiveHint: false, openWorldHint: false, idempotentHint: true };

export const TOOLS = [
  {
    name: "search",
    title: "Search Stayshay listings",
    description:
      "Search Stayshay in plain words: monthly rentals ('cheap female bed space in Karama under 900 with bills', 'studio JLT budget 4.5k') or homes to buy ('off-plan 1 bed Business Bay payment plan', 'ready 2 bed JVC under 1.5M'). Returns matches (id, title, url).",
    inputSchema: { type: "object", properties: { query: { type: "string", description: "What the person is looking for, in plain words" } }, required: ["query"] },
    annotations: READ_ONLY,
  },
  {
    name: "fetch",
    title: "Get a listing",
    description: "Full details of one Stayshay listing by id (e.g. HB429841 or SS1001): rent, deposit, bills, upfront cost, minimum stay, who can live there, location, photos and link.",
    inputSchema: { type: "object", properties: { id: { type: "string", description: "Listing id from search results" } }, required: ["id"] },
    annotations: READ_ONLY,
  },
  {
    name: "search_listings",
    title: "Search with filters",
    description:
      "Search live Stayshay rentals with filters. Leave out any filter the person didn't give. Results are monthly prices in AED with a link to each listing.",
    inputSchema: {
      type: "object",
      properties: {
        area: { type: "string", description: "Area, community, metro station or emirate as said, e.g. 'Barsha', 'JLT', 'Karama', 'Sharjah'" },
        type: { type: "string", enum: TYPES, description: "Kind of place" },
        max_price: { type: "number", description: "Maximum monthly rent in AED" },
        min_price: { type: "number", description: "Minimum monthly rent in AED" },
        gender: { type: "string", enum: ["male", "female"], description: "Household needed (female also shows mixed places)" },
        bills_included: { type: "boolean" },
        no_deposit: { type: "boolean" },
        near_metro: { type: "boolean", description: "About 10 minutes' walk or less to a metro station" },
        sort: { type: "string", enum: ["recommended", "price_asc", "price_desc", "newest"] },
        limit: { type: "number", description: "1–20, default 8" },
      },
    },
    annotations: READ_ONLY,
  },
  {
    name: "split_rent",
    title: "Split rent between roommates",
    description:
      "Fair rent split for flatmates in Dubai/UAE: shared space split per person, the rest by room size, +15% for an own bathroom, +5% for a balcony; bills split per person. Or method 'equal'. Returns what each person pays and a shareable calculator link.",
    inputSchema: {
      type: "object",
      properties: {
        rent_aed: { type: "number", description: "Total monthly rent" },
        bills_aed: { type: "number", description: "Monthly DEWA, Wi-Fi, gas, cleaner" },
        method: { type: "string", enum: ["fair", "equal"] },
        rooms: {
          type: "array",
          items: { type: "object", properties: { name: { type: "string" }, sqft: { type: "number" }, people: { type: "number" }, private_bath: { type: "boolean" }, balcony: { type: "boolean" } }, required: ["people"] },
        },
      },
      required: ["rent_aed", "rooms"],
    },
    annotations: READ_ONLY,
  },
  {
    name: "roommate_demand",
    title: "People looking for roommates",
    description: "How many people on Stayshay are looking for a roommate or a room to share, by area, with typical budgets (counts only, no personal details). Use it to tell someone whether they'll find a flatmate in an area and point them to the roommate board.",
    inputSchema: { type: "object", properties: { area: { type: "string" } } },
    annotations: READ_ONLY,
  },
  {
    name: "best_deals",
    title: "Best deals right now",
    description:
      "Shay's best-value picks: live listings ranked by how far below the typical price for the same kind of place and area they are, plus bills included, no deposit and metro access. Optional filters.",
    inputSchema: {
      type: "object",
      properties: {
        type: { type: "string", enum: TYPES },
        area: { type: "string" },
        max_price: { type: "number" },
        limit: { type: "number", description: "1–20, default 6" },
      },
    },
    annotations: READ_ONLY,
  },
  {
    name: "request_viewing",
    title: "Request a viewing",
    description:
      "Send a viewing request for a listing to the Stayshay team, who then contact the person on WhatsApp to fix a time. Only call this after the person agrees and gives their name and WhatsApp number.",
    inputSchema: {
      type: "object",
      properties: {
        listing_id: { type: "string" },
        name: { type: "string" },
        whatsapp: { type: "string", description: "WhatsApp number with country code, e.g. +971 50 123 4567" },
        move_in: { type: "string", description: "Move-in date YYYY-MM-DD" },
        note: { type: "string", description: "Anything the team should know (people, questions)" },
      },
      required: ["listing_id", "name", "whatsapp", "move_in"],
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true, idempotentHint: false },
  },
  {
    name: "reserve_place",
    title: "Reserve a place (with payment link)",
    description:
      "Reserve a listing for the person. First collect and confirm: full name, WhatsApp number, email, move-in date (YYYY-MM-DD) and the listing. Fee: bed space free, partition or room AED 200, studio 10% of one month's rent (counts toward the first month, refunded if unavailable). Returns a secure Stripe payment link to give the person; the place is held once they pay.",
    inputSchema: {
      type: "object",
      properties: {
        listing_id: { type: "string" },
        name: { type: "string" },
        whatsapp: { type: "string", description: "WhatsApp number with country code, e.g. +971 50 123 4567" },
        email: { type: "string", description: "Email for the receipt" },
        move_in: { type: "string", description: "Move-in date YYYY-MM-DD" },
        note: { type: "string" },
      },
      required: ["listing_id", "name", "whatsapp", "email", "move_in"],
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true, idempotentHint: false },
  },
  {
    name: "ride_quote",
    title: "Price a private transfer or car (Stayshay Rides)",
    description:
      "Starting prices for private airport transfers and city-to-city rides in the UAE (Dubai Airport DXB, Al Maktoum DWC, Abu Dhabi AUH, Sharjah SHJ, Dubai, Abu Dhabi, Al Ain, Sharjah, Ajman, RAK, Fujairah, Hatta, Marina, Downtown, JVC…) in sedan, SUV, 7-seat van or luxury car, plus monthly office pick & drop and car rental price ranges. Tolls and parking included.",
    inputSchema: {
      type: "object",
      properties: {
        from: { type: "string", description: "Pick-up, e.g. 'Dubai Airport', 'DXB', 'Abu Dhabi', 'Marina'" },
        to: { type: "string", description: "Drop-off, e.g. 'Al Ain', 'JVC'" },
        kind: { type: "string", enum: ["transfer", "monthly_transport", "car_rental"], description: "Default transfer" },
      },
    },
    annotations: READ_ONLY,
  },
  {
    name: "chauffeur_tours",
    title: "Find a private chauffeur tour in the UAE",
    description:
      "Private chauffeur tours and day trips in the UAE from Dubai: Al Marjan Island, Ras Al Khaimah, Jebel Jais, Jebel Hafeet, Khor Fakkan, Love Lake, Hatta, Al Ain, Abu Dhabi, Sharjah, Old Dubai and more. Use for 'where should we go this weekend', 'things to do near Dubai' or a named place. Returns drive time, length, best start time, a plan for the day and the link. Prices come after booking.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "A place or idea in plain words, e.g. 'Love Lake', 'beach with kids'" },
        interest: { type: "string", enum: [...TAGS] },
        max_drive_minutes: { type: "number", description: "Longest drive one way from Dubai" },
        length: { type: "string", enum: ["Half day", "Full day", "Two days"] },
      },
    },
    annotations: READ_ONLY,
  },
  {
    name: "supercar_rental",
    title: "Rent a supercar or luxury car in Dubai",
    description:
      "Day rates and an instant total for 72 self-drive luxury cars and supercars in Dubai: Lamborghini, Ferrari, Rolls-Royce, McLaren, Porsche, Bentley, Mercedes G 63 and Maybach, Range Rover, BMW and more. Use for 'cheapest Lamborghini in Dubai', 'Ferrari for a day', 'supercar gift for my husband', 'convertible under 2000 AED'. Lowest price first. The total already takes off 10% from 4 days, 20% from 7 and 30% from 30. Returns price per day, total with VAT and the link.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Make, model or idea in plain words, e.g. 'Lamborghini', 'convertible for a birthday'" },
        max_price_per_day: { type: "number", description: "Highest day rate in AED, before VAT" },
        type: { type: "string", enum: ["SUV", "7 seats", "Sedan", "Convertible", "Coupé"] },
        days: { type: "number", description: "How many days, 1 to 30. Default 1" },
      },
    },
    annotations: READ_ONLY,
  },
  {
    name: "book_ride",
    title: "Book a private transfer or car (Stayshay Rides)",
    description:
      "Book a private transfer, chauffeur tour, monthly pick & drop or car rental. For a tour use kind \"tour\" and put the tour name in to. First get and confirm: full name, WhatsApp number, date (YYYY-MM-DD), time, pick-up and drop-off (or what car / route for monthly and rental), passengers, flight number for airport pick-ups. For transfers with a price on file it returns a secure Stripe card payment link to share (fully refunded if no car can be confirmed); otherwise the team sends the price on WhatsApp.",
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string" },
        whatsapp: { type: "string", description: "WhatsApp number with country code" },
        email: { type: "string", description: "Optional, for the receipt" },
        kind: { type: "string", enum: ["transfer", "tour", "monthly_transport", "car_rental"] },
        from: { type: "string" },
        to: { type: "string" },
        what: { type: "string", description: "Monthly/rental: route, car type or exact car name, how long" },
        days: { type: "number", description: "Car rental: number of days" },
        with_driver: { type: "boolean", description: "Car rental: true if they want a driver; the trip is then quoted" },
        date: { type: "string", description: "YYYY-MM-DD" },
        time: { type: "string", description: "HH:MM, 24h" },
        vehicle: { type: "string", enum: ["sedan", "suv", "van", "luxury"] },
        passengers: { type: "number" },
        flight: { type: "string" },
        pay_now: { type: "boolean", description: "true = return a card payment link (transfers with a price on file)" },
        note: { type: "string" },
      },
      required: ["name", "whatsapp", "date"],
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true, idempotentHint: false },
  },
  {
    name: "find_me_a_place",
    title: "Have Stayshay find the place (Move-in Match)",
    description:
      "When the person would rather not search themselves, or nothing in search_listings fits: a real person at Stayshay shortlists checked bed spaces, partitions, rooms or studios in 24 hours, books the viewings and checks the contract and permit. Free option: 3 options on WhatsApp. Paid: Priority Bed AED 99, Move-in Match AED 299, Relocation Concierge AED 1,499, refunded in full if no place they accept is found in 14 days (7 for Priority Bed). First collect and confirm the name, WhatsApp number, what they need, area or office, budget and move-in date. Ask which option they want; with a paid package it returns a secure Stripe card link to share.",
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string" },
        whatsapp: { type: "string", description: "WhatsApp number with country code" },
        email: { type: "string", description: "Optional, for the receipt" },
        need: { type: "string", enum: ["Bed space", "Partition", "Private room", "Studio", "Apartment / 1BR"] },
        area: { type: "string", description: "Area or office location" },
        budget: { type: "number", description: "Max monthly rent in AED" },
        move_in: { type: "string", description: "YYYY-MM-DD" },
        situation: { type: "string", enum: ["Already in the UAE", "Arriving in the next 30 days", "Relocating with family or company"] },
        package: { type: "string", enum: ["free", "hold", "match", "concierge"], description: "free = 3 options on WhatsApp; hold = Priority Bed AED 99; match = Move-in Match AED 299; concierge = AED 1,499" },
        note: { type: "string" },
      },
      required: ["name", "whatsapp", "need"],
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true, idempotentHint: false },
  },
  {
    name: "search_homes_for_sale",
    title: "Search homes for sale (off-plan and ready)",
    description:
      "Search Dubai property for sale on Stayshay: new off-plan launches with payment plans and handover dates, off-plan resale units, and ready apartments, villas and townhouses. Plain words work ('2 bed off-plan Business Bay under 2.5M', 'ready studio JVC'), or use the filters. Returns price, beds, size, payment plan, hot offers and the page URL.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "What the buyer wants, in plain words" },
        status: { type: "string", enum: ["offplan", "ready", "project"], description: "project = whole new developments" },
        bedrooms: { type: "number", description: "0 = studio" },
        max_price_aed: { type: "number" },
        min_price_aed: { type: "number" },
        area: { type: "string", description: "e.g. Business Bay, JVC, Dubai South" },
        limit: { type: "number", description: "1–20, default 8" },
      },
    },
    annotations: READ_ONLY,
  },
  {
    name: "request_sale_info",
    title: "Ask Stayshay about a home for sale",
    description:
      "Send a buyer's request (price list, floor plans, payment plan, viewing) for a home for sale to Stayshay's property desk, who reply on WhatsApp. Only call after the person agrees and gives their name and WhatsApp number.",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string", description: "Sale id from search_homes_for_sale (starts with B or P)" },
        name: { type: "string" },
        whatsapp: { type: "string", description: "WhatsApp number with country code" },
        buying_with: { type: "string", enum: ["cash", "mortgage", "payment plan", "not sure"] },
        timeline: { type: "string", description: "e.g. this month, 1–3 months, exploring" },
        note: { type: "string" },
      },
      required: ["id", "name", "whatsapp"],
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true, idempotentHint: false },
  },
  {
    name: "list_services",
    title: "Care at home and home services (Stayshay)",
    description:
      "List the at-home services Stayshay books in Dubai: salon and grooming, nails, massage, physio, spa (care at home) plus home, villa and office cleaning, movers, pickup trucks with a driver, AC, handyman and renovation. Returns each service's slug, name, what can be booked (jobs) and its page. Use before book_service.",
    inputSchema: { type: "object", properties: { query: { type: "string", description: "Optional filter, e.g. massage, nails, AC" } } },
    annotations: READ_ONLY,
  },
  {
    name: "book_service",
    title: "Book care at home or a home service (Stayshay)",
    description:
      "Book a care-at-home or home service. First get and confirm with the person: the service and job(s) from list_services, their area, date (YYYY-MM-DD), time, number of people, full name and WhatsApp number. A real person confirms the professional and the price on WhatsApp; nothing is charged here.",
    inputSchema: {
      type: "object",
      properties: {
        service: { type: "string", description: "Service slug from list_services" },
        jobs: { type: "array", items: { type: "string" }, description: "One or more jobs of that service, exactly as list_services returns them" },
        area: { type: "string", description: "Area or building in the UAE. For movers and pickup trucks: where it starts" },
        to: { type: "string", description: "Movers and pickup trucks only: where the things go" },
        date: { type: "string", description: "YYYY-MM-DD" },
        time: { type: "string", description: "HH:MM, 24h, or 'morning' / 'evening'" },
        people: { type: "number" },
        woman_professional: { type: "boolean", description: "true when the person asks for a female professional" },
        name: { type: "string" },
        whatsapp: { type: "string", description: "WhatsApp number with country code" },
        note: { type: "string" },
      },
      required: ["service", "jobs", "area", "date", "name", "whatsapp"],
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true, idempotentHint: false },
  },
];

/* ---------- formatting ---------- */

function summary(l: Listing) {
  return {
    id: l.id,
    title: l.title,
    type: TYPE_LABEL[l.type],
    area: areaName(l),
    emirate: AREA_BY_SLUG.get(l.areaSlug)?.emirate ?? l.city ?? null,
    price_aed_per_month: l.priceAed,
    ...(l.priceMaxAed ? { price_up_to_aed: l.priceMaxAed } : {}),
    bills_included: l.billsIncluded,
    deposit_aed: l.deposit || !l.termsAsk ? l.deposit : null,
    reservation_fee_aed: reservationFee(l),
    who_can_live: l.gender === "any" ? "mixed" : `${l.gender} only`,
    metro: l.metro ?? AREA_BY_SLUG.get(l.areaSlug)?.nearMetro ?? null,
    metro_walk_minutes: l.nearMetroMinutes,
    photo: l.photos[0] ? absolute(l.photos[0]) : null,
    url: listingUrl(l),
  };
}

function details(l: Listing) {
  return {
    ...summary(l),
    photos: l.photos.slice(0, 8).map(absolute),
    upfront_cost_aed: l.upfrontCost ?? (l.termsAsk ? null : 0),
    commission_aed: l.commission || !l.termsAsk ? l.commission : null,
    utilities: l.utilities ?? (l.billsIncluded ? "Included" : "Not included"),
    availability: l.availability ?? l.availableFrom,
    minimum_stay: l.minimumStay ?? `${l.minStayMonths} month(s)`,
    notice_period: l.noticePeriod,
    bathroom: l.bathroom,
    sleeping_set: l.sleepingSet,
    max_people: l.maxCapacity,
    tenants: l.preferredTenant,
    nationalities: l.preferredNationality,
    features: l.features,
    verified: l.verifiedLister,
    description: (l.descriptionLines?.length ? l.descriptionLines.join("\n") : l.description).slice(0, 2000),
    book_viewing: `${listingUrl(l)}#book`,
    whatsapp_stayshay: stayshayWhatsapp(whatsappMessage(l, {}), { listing: l.id }),
  };
}

function saleSummary(x: PublicSale) {
  return {
    id: x.id,
    title: x.title,
    kind: x.kind === "project" ? "new project" : "unit",
    status: x.status === "ready" ? "ready to move" : "off-plan",
    developer: x.developer,
    location: [x.building, x.community, x.area].filter(Boolean).join(", "),
    price_aed: x.price,
    price_note: x.kind === "project" ? "starting price" : undefined,
    bedrooms: x.kind === "unit" ? (x.beds === 0 ? "studio" : x.beds) : x.bedOptions.map((b) => (b === 0 ? "studio" : b)).filter((v, i, a) => a.indexOf(v) === i),
    baths: x.baths,
    sqft: x.sqft,
    handover: handoverLabel(x.handover),
    payment_plan: x.paymentPlan ? `${x.paymentPlan.down}% down, ${x.paymentPlan.during}% during construction, ${x.paymentPlan.handover}% on handover${x.paymentPlan.post ? `, ${x.paymentPlan.post}% after` : ""}` : null,
    hot_offer: x.hot ? { label: x.hotLabel, units_left: x.spotsLeft, ends_at: x.endsAt, offer: x.offer } : null,
    dld_fee_aed: x.price ? Math.round(x.price * 0.04) : null,
    photo: x.photos[0] ?? null,
    url: `${SITE}/buy/${x.id}`,
  };
}

function areaFilter(raw: unknown): Pick<ListingFilters, "areaSlugs" | "emirate"> {
  if (typeof raw !== "string" || !raw.trim()) return {};
  const em = raw.trim().toLowerCase().match(/^(dubai|sharjah|ajman|abu dhabi)$/)?.[1];
  if (em && em !== "dubai") return { emirate: em.replace(/\b\w/g, (c) => c.toUpperCase()) };
  if (em) return { emirate: "Dubai" };
  const hit = searchAreas(AREAS, raw, 1)[0];
  return hit ? { areaSlugs: [hit.area.slug] } : {};
}

const clamp = (n: unknown, def: number) => (typeof n === "number" && Number.isFinite(n) ? Math.max(1, Math.min(20, Math.round(n))) : def);

const text = (data: unknown, structured?: Record<string, unknown>) => ({
  content: [{ type: "text", text: typeof data === "string" ? data : JSON.stringify(data) }],
  ...(structured ? { structuredContent: structured } : {}),
});

/* ---------- tools ---------- */

const viewingHits = new Map<string, number[]>();

export async function callTool(name: string, args: Record<string, unknown>, ip: string) {
  if (name === "search") {
    const q = String(args.query ?? "").trim();
    const f = parseSearchText(AREAS, q);
    // An exhibition, concert, race or venue: answer with how to get there.
    if (EVENT_WORDS.test(q) && !HOME_WORDS.test(q)) {
      const found = findEvents(q);
      if (found.length) {
        const results = found.slice(0, 10).map((e) => ({ id: `event-${e.slug}`, title: `${e.name}${e.start ? ` · ${dateLine(e)} 2027` : ""} · how to get there`, url: `${SITE}/events/${e.slug}` }));
        return text({ results }, { results, total: results.length });
      }
    }
    // "Things to do", a tour or a sight: answer with tours, not homes.
    if (TOUR_WORDS.test(q) && !HOME_WORDS.test(q)) {
      const tours = findTours(q);
      const results = (tours.length ? tours : GETAWAYS).slice(0, 10).map((g) => ({ id: `tour-${g.slug}`, title: `${g.name} private chauffeur tour · ${g.length} · ${g.drive}`, url: `${SITE}/trips/${g.slug}` }));
      return text({ results }, { results, total: results.length });
    }
    // A supercar by name or idea: answer with cars and their day rates.
    if (CAR_WORDS.test(q) && !HOME_WORDS.test(q.replace(/\b(to |for )?rent(al|ing)?\b/gi, ""))) {
      const cars = findCars(q);
      const results = (cars.length ? cars : SUPERCARS.filter((c) => c.day >= 1400)).slice(0, 10).map((c) => ({ id: `car-${c.slug}`, title: `${c.name} rental in Dubai · ${aed(c.day)} a day before VAT · ${aed(rentTotal(c, 1))} with VAT`, url: carSummary(c, 1).url }));
      return text({ results }, { results, total: results.length });
    }
    let found = filterListings(await getAllListings(), AREAS, f);
    if (!found.length && (f.areaSlugs || f.maxPrice)) found = filterListings(await getAllListings(), AREAS, { ...f, areaSlugs: undefined, emirate: undefined });
    const buying = /\b(buy|buying|purchase|for sale|off[\s-]?plan|invest|investment|own|launch|handover|payment plan|ready to move|freehold)\b/i.test(q);
    const sales = buying ? (await searchSales({ ...parseSaleText(q), limit: 10 })).map((x) => ({ id: x.id, title: `${x.title} · ${x.price ? `AED ${x.price.toLocaleString("en-US")}` : "price on request"} · ${x.status === "ready" ? "ready" : "off-plan"} · ${x.area ?? "Dubai"}`, url: `${SITE}/buy/${x.id}` })) : [];
    const results = [...sales, ...(buying ? [] : found.slice(0, 10).map((l) => ({ id: l.id, title: `${l.title} · AED ${l.priceAed.toLocaleString("en-US")}/month · ${areaName(l)}`, url: listingUrl(l) })))];
    return text({ results }, { results, total: found.length, understood: f });
  }

  if (name === "search_homes_for_sale") {
    const parsed = parseSaleText(String(args.query ?? ""));
    const status = (["offplan", "ready", "project"] as const).find((v) => v === args.status);
    const found = await searchSales({
      ...parsed,
      ...(status && { status }),
      ...(typeof args.bedrooms === "number" && { beds: args.bedrooms }),
      ...(typeof args.max_price_aed === "number" && { maxPrice: args.max_price_aed }),
      ...(typeof args.min_price_aed === "number" && { minPrice: args.min_price_aed }),
      ...(typeof args.area === "string" && args.area.trim() && { area: args.area }),
      limit: clamp(args.limit, 8),
    });
    const out = { total: found.length, homes: found.map(saleSummary), browse_all: `${SITE}/buy`, how_to_buy: "Ask Stayshay (request_sale_info or the page form). Free for buyers; Stayshay handles the developer and agent." };
    return text(out, out);
  }

  if (name === "request_sale_info") {
    const now = Date.now();
    const recent = (viewingHits.get(ip) ?? []).filter((t) => now - t < 3_600_000);
    if (recent.length >= 5) return { ...text("Too many requests from here. Ask the person to WhatsApp Stayshay: " + `https://wa.me/${BRAND.whatsapp}`), isError: true };
    viewingHits.set(ip, [...recent, now]);
    const found = await getSaleWithAgent(String(args.id ?? "").trim());
    const pub = found && (await getSale(found.item.id));
    if (!found || !pub) return { ...text({ error: "No home for sale with that id." }), isError: true };
    const name = String(args.name ?? "").trim().slice(0, 80);
    const digits = String(args.whatsapp ?? "").replace(/\D/g, "");
    const phone = digits.startsWith("05") && digits.length === 10 ? `971${digits.slice(1)}` : digits;
    if (name.length < 2 || phone.length < 9 || phone.length > 15) return { ...text({ error: "Need the person's name and WhatsApp number with country code." }), isError: true };
    const { item } = found;
    const a = item.agent;
    await addLead(
      "sale",
      {
        name,
        phone,
        intent: String(args.buying_with ?? "").slice(0, 20),
        when: String(args.timeline ?? "").slice(0, 30),
        message: String(args.note ?? "").slice(0, 600),
        item: `${item.title} · ${item.price ? `AED ${item.price.toLocaleString("en-US")}` : "price on request"}`,
        itemId: item.id,
        forwardTo: a ? `${a.name} (${a.agency ?? "agency"}${a.brn ? `, BRN ${a.brn}` : ""}) ${a.mobile ?? a.phone ?? ""}${a.email ? ` ${a.email}` : ""}` : item.developer ? `Developer: ${item.developer}` : "",
        via: "ai-assistant",
      },
      { listingId: item.id, listingTitle: item.title, source: "ai" },
    );
    return text({ ok: true, message: `Sent. A Stayshay property advisor will WhatsApp ${name} on +${phone} with the price list, floor plans and payment plan for ${item.title}.`, home: `${SITE}/buy/${item.id}` });
  }

  if (name === "fetch") {
    const sid = String(args.id ?? "").trim();
    const g = sid.startsWith("tour-") ? getaway(sid.slice(5)) : undefined;
    if (g) {
      const doc = { id: sid, title: g.title, text: JSON.stringify(tourSummary(g), null, 1), url: `${SITE}/trips/${g.slug}`, metadata: { type: "tour", drive_from_dubai: g.drive, length: g.length } };
      return text(doc, doc);
    }
    const ev = sid.startsWith("event-") ? EVENT_BY_SLUG.get(sid.slice(6)) : undefined;
    if (ev) {
      const doc = { id: sid, title: ev.title, text: JSON.stringify(eventSummary(ev), null, 1), url: `${SITE}/events/${ev.slug}`, metadata: { type: "event", place: ev.place } };
      return text(doc, doc);
    }
    const car = sid.startsWith("car-") ? CAR_BY_SLUG.get(sid.slice(4)) : undefined;
    if (car) {
      const info = { ...carSummary(car, 1), total_3_days_aed_with_vat: rentTotal(car, 3), questions: carPage(car).faq.map(([question, answer]) => ({ question, answer })) };
      const doc = { id: sid, title: `${car.name} rental in Dubai`, text: JSON.stringify(info, null, 1), url: info.url, metadata: { type: "car rental", aed_per_day: String(car.day) } };
      return text(doc, doc);
    }
    if (/^[BP]\d+$/.test(sid)) {
      const x = await getSale(sid);
      if (!x) return { ...text({ error: "No home for sale with that id." }), isError: true };
      const d = { ...saleSummary(x), description: x.description.slice(0, 2500), amenities: x.amenities, photos: x.photos.slice(0, 8), furnishing: x.furnishing, sale_type: x.saleType, construction_complete_pct: x.completionPct };
      const doc = { id: x.id, title: x.title, text: JSON.stringify(d, null, 1), url: d.url, metadata: { price_aed: String(x.price ?? ""), area: x.area ?? "", type: "for sale" } };
      return text(doc, doc);
    }
    const l = await getListing(String(args.id ?? "").trim());
    if (!l) return { ...text({ error: "No live listing with that id. It may have been rented." }), isError: true };
    const d = details(l);
    const doc = { id: l.id, title: l.title, text: JSON.stringify(d, null, 1), url: d.url, metadata: { price_aed_per_month: String(l.priceAed), area: d.area, type: d.type } };
    return text(doc, doc);
  }

  if (name === "search_listings") {
    const type = TYPES.find((t) => t === args.type) as ListingType | undefined;
    const f: ListingFilters = {
      ...areaFilter(args.area),
      types: type ? [type] : undefined,
      maxPrice: typeof args.max_price === "number" ? args.max_price : undefined,
      minPrice: typeof args.min_price === "number" ? args.min_price : undefined,
      gender: args.gender === "male" || args.gender === "female" ? args.gender : undefined,
      billsIncluded: args.bills_included === true || undefined,
      noDeposit: args.no_deposit === true || undefined,
      nearMetro: args.near_metro === true || undefined,
      sort: (["recommended", "price_asc", "price_desc", "newest"] as const).find((s) => s === args.sort),
    };
    const found = filterListings(await getAllListings(), AREAS, f);
    const places = found.slice(0, clamp(args.limit, 8)).map(summary);
    const note = typeof args.area === "string" && args.area.trim() && !f.areaSlugs && !f.emirate ? `No known area matched "${args.area}"; searched everywhere.` : undefined;
    const out = { total: found.length, note, places, more: `${SITE}/search?${new URLSearchParams({ ...(type && { type }), ...(f.areaSlugs && { area: f.areaSlugs[0] }), ...(f.maxPrice && { max: String(f.maxPrice) }) })}` };
    return text(out, out);
  }

  if (name === "split_rent") {
    const rooms = (Array.isArray(args.rooms) ? args.rooms : []).slice(0, 8).map((r: Record<string, unknown>, i: number) => ({
      name: typeof r.name === "string" && r.name ? r.name.slice(0, 40) : `Room ${i + 1}`,
      sqft: typeof r.sqft === "number" ? r.sqft : null,
      people: Math.max(1, Math.min(6, Math.floor(Number(r.people) || 1))),
      privateBath: r.private_bath === true,
      balcony: r.balcony === true,
    }));
    const res = splitRent({ rentAed: Number(args.rent_aed) || 0, billsAed: Number(args.bills_aed) || 0, rooms, method: args.method === "equal" ? "equal" : "fair" });
    const out = { ...res, method: args.method === "equal" ? "equal per person" : "fair: 35% shared space per person, 65% by room size (+15% own bath, +5% balcony)", calculator: `${SITE}/tools/split-rent`, find_a_flatmate: `${SITE}/roommates` };
    return text(out, out);
  }

  if (name === "roommate_demand") {
    const people = await publicRoommates();
    const want = areaFilter(args.area).areaSlugs;
    const pool = want ? people.filter((p) => p.areaSlugs.some((a) => want.includes(a))) : people;
    const byArea = new Map<string, number[]>();
    for (const p of pool) for (const a of p.areaSlugs) if (!want || want.includes(a)) byArea.set(a, [...(byArea.get(a) ?? []), p.budget]);
    const areas = [...byArea.entries()]
      .map(([slug, b]) => ({ area: AREA_BY_SLUG.get(slug)?.name ?? slug, people: b.length, typical_budget_aed: median(b.filter((x) => x > 0)) ?? null }))
      .sort((a, b) => b.people - a.people)
      .slice(0, 15);
    const out = { total_people: pool.length, areas, roommate_board: `${SITE}/roommates`, swipe: `${SITE}/swipe`, split_rent_calculator: `${SITE}/tools/split-rent` };
    return text(out, out);
  }

  if (name === "best_deals") {
    const type = TYPES.find((t) => t === args.type) as ListingType | undefined;
    const pool = filterListings(await getAllListings(), AREAS, {
      ...areaFilter(args.area),
      types: type ? [type] : undefined,
      maxPrice: typeof args.max_price === "number" ? args.max_price : undefined,
    });
    // Rank against the whole catalogue so "below typical" means the market, not just this slice.
    const all = await getAllListings();
    const ids = new Set(pool.map((l) => l.id));
    const deals = rankDeals(all, all.length)
      .filter((d) => ids.has(d.listing.id))
      .slice(0, clamp(args.limit, 6))
      .map((d) => ({ ...summary(d.listing), deal_score: d.score, typical_price_aed: d.typicalAed, why: d.reasons }));
    const out = { deals, all_deals: `${SITE}/deals` };
    return text(out, out);
  }

  if (name === "request_viewing") {
    const now = Date.now();
    const recent = (viewingHits.get(ip) ?? []).filter((t) => now - t < 3_600_000);
    if (recent.length >= 5) return { ...text("Too many requests from here. Ask the person to WhatsApp Stayshay directly: " + `https://wa.me/${BRAND.whatsapp}`), isError: true };
    viewingHits.set(ip, [...recent, now]);
    const l = await getListing(String(args.listing_id ?? ""));
    if (!l) return { ...text({ error: "No live listing with that id." }), isError: true };
    const check = validateInquiry({ listingId: l.id, name: args.name, phone: args.whatsapp, moveIn: args.move_in, budget: l.priceAed, message: String(args.note ?? "") });
    if (!check.ok || !check.value) return { ...text({ error: "Please fix these and try again", fields: check.errors }), isError: true };
    await addLead("inquiry", { ...check.value, website: undefined, via: "ai-assistant" } as Record<string, unknown> & { name: string; phone: string }, {
      listingId: l.id,
      listingTitle: l.title,
      source: "ai",
    });
    return text({
      ok: true,
      message: `Viewing request sent for "${l.title}". The Stayshay team will WhatsApp ${check.value.name} on +${check.value.phone} to fix a time. Never pay anything before the viewing.`,
      listing: listingUrl(l),
    });
  }

  if (name === "reserve_place") {
    const now = Date.now();
    const recent = (viewingHits.get(ip) ?? []).filter((t) => now - t < 3_600_000);
    if (recent.length >= 8) return { ...text("Too many requests from here. Ask the person to reserve on the website instead."), isError: true };
    viewingHits.set(ip, [...recent, now]);
    const l = await getListing(String(args.listing_id ?? ""));
    if (!l || reservationFee(l) === null) return { ...text({ error: "No reservable live listing with that id." }), isError: true };
    const check = validateReserve({ name: args.name, phone: args.whatsapp, email: args.email, moveIn: args.move_in });
    if (!check.ok) return { ...text({ error: "Please fix these and try again", fields: check.errors }), isError: true };
    try {
      const r = await createReservation({ listing: l, ...check.value, note: typeof args.note === "string" ? args.note : undefined, channel: "mcp" }, SITE);
      return text({
        ok: true,
        reservation_id: r.id,
        fee_aed: r.feeAed,
        payment_url: r.checkoutUrl ?? null,
        message: r.feeAed
          ? `Reservation ${r.id} created for "${l.title}". To hold it, pay AED ${r.feeAed} here: ${r.checkoutUrl} (secure Stripe page, link valid 23 hours). ${FEE_TERMS}`
          : `Reserved "${l.title}" for free (ref ${r.id}). The Stayshay team will WhatsApp ${r.name} on +${r.phone} to confirm the viewing and move-in.`,
        listing: listingUrl(l),
      });
    } catch {
      return { ...text({ error: "Online payment is unavailable right now. Send the person the listing link to reserve on the website, or WhatsApp Stayshay." }), isError: true };
    }
  }

  if (name === "chauffeur_tours") {
    const list = findTours(String(args.query ?? ""), { interest: String(args.interest ?? ""), length: String(args.length ?? ""), maxMinutes: Number(args.max_drive_minutes) || undefined });
    const out = { tours: (list.length ? list : GETAWAYS).slice(0, 6).map(tourSummary), exact_match: list.length > 0, price_note: "No price before booking. The quote covers the car, chauffeur, fuel and tolls, and nothing is paid until the person accepts it.", how_to_book: "book_ride with kind \"tour\", or the form on the tour page.", all_tours: `${SITE}/trips` };
    return text(out, out);
  }

  if (name === "supercar_rental") {
    const days = Math.min(30, Math.max(1, Math.round(Number(args.days) || 1)));
    const list = findCars(String(args.query ?? ""), { maxDay: Number(args.max_price_per_day) || undefined, body: String(args.type ?? "") || undefined });
    const out = { cars: list.slice(0, 8).map((c) => carSummary(c, days)), matches: list.length, price_note: "List prices from Stayshay's Dubai partner, checked 26 December 2026, for driving yourself. They are the lowest on this list, not a claim about all of Dubai. A person confirms the car and date before payment. With a driver, the whole trip is quoted.", how_to_book: "book_ride with kind \"car_rental\", the car name in what, days, date, and the hotel or address in from.", all_cars: `${SITE}/supercars` };
    return text(out, out);
  }

  if (name === "ride_quote") {
    const kind = String(args.kind ?? "transfer");
    if (kind !== "transfer") {
      const list = RENTALS.filter((r) => (kind === "monthly_transport" ? r.period === "month" && /transport/i.test(r.slug) : !/transport/i.test(r.slug)));
      const out = { options: list.map((r) => ({ name: r.name, price: r.priceLine, url: `${SITE}/car-rental/${r.slug}` })), how_to_book: "Use book_ride, or the page form; the team confirms the final price on WhatsApp." };
      return text(out, out);
    }
    const r = findRoute(String(args.from ?? ""), String(args.to ?? ""));
    if (!r) {
      const out = { found: false, message: "No route on file for that pair: book_ride anyway and the team sends a price on WhatsApp.", popular: ROUTES.slice(0, 12).map((x) => ({ route: routeTitle(x), from_aed: routeFare(x), url: `${SITE}/transfers/${x.slug}` })) };
      return text(out, out);
    }
    const out = { route: routeTitle(r), km: r.km, minutes: r.minutes, starting_from_aed: Object.fromEntries(VEHICLES.map((v) => [v.key, routeFare(r, v.key)])), price_note: "Starting prices. Quote them as \"from AED …\"; it is an estimate and the final price is confirmed on WhatsApp before the ride.", includes: "Tolls (Salik), airport parking, 60 min free waiting, flight tracking", cancel: "Free up to 6 hours before", url: `${SITE}/transfers/${r.slug}` };
    return text(out, out);
  }

  if (name === "book_ride") {
    const now = Date.now();
    const recent = (viewingHits.get(ip) ?? []).filter((t) => now - t < 3_600_000);
    if (recent.length >= 8) return { ...text("Too many requests from here. Ask the person to book on stayshay.com/transfers instead."), isError: true };
    viewingHits.set(ip, [...recent, now]);
    const str = (k: string, n = 120) => (typeof args[k] === "string" ? (args[k] as string).trim().slice(0, n) : "");
    const digits = str("whatsapp", 30).replace(/\D/g, "");
    const phone = digits.startsWith("05") && digits.length === 10 ? `971${digits.slice(1)}` : digits.startsWith("5") && digits.length === 9 ? `971${digits}` : digits;
    const date = str("date", 10);
    if (str("name").length < 2 || phone.length < 9 || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return { ...text({ error: "Need the person's name, WhatsApp number with country code and the date (YYYY-MM-DD)." }), isError: true };
    const tour = str("kind") === "tour" ? (getaway(str("to")) ?? findTours(`${str("to")} ${str("what")}`)[0]) : undefined;
    const isTour = str("kind") === "tour";
    const kind = isTour || str("kind") === "car_rental" ? "rental" : str("kind") === "monthly_transport" ? "monthly" : "transfer";
    const vehicle = (["sedan", "suv", "van", "luxury"] as const).find((v) => v === args.vehicle) ?? "sedan";
    const r = kind === "transfer" ? findRoute(str("from"), str("to")) : null;
    // A named supercar gets its list total; a wrong or vague name gets no number.
    const cars = str("kind") === "car_rental" ? findCars(str("what")) : [];
    const named = str("what").toLowerCase();
    const car = cars.find((c) => named.includes(c.name.toLowerCase())) ?? (cars.length === 1 ? cars[0] : undefined);
    const days = Math.min(30, Math.max(1, Math.round(Number(args.days) || 1)));
    const estimate = r ? routeFare(r, vehicle as Vehicle) : car && args.with_driver !== true ? rentTotal(car, days) : undefined;
    const email = str("email", 200).toLowerCase();
    const b = await createRideBooking({ mode: kind, name: str("name", 60), phone, email: /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email) ? email : null, date, time: str("time", 5), from: r?.from.name ?? str("from"), to: tour?.name ?? r?.to.name ?? str("to"), what: isTour ? `Tour with driver: ${tour?.name ?? (str("to") || str("what"))}` : car ? `${car.name}, ${args.with_driver === true ? "with a driver" : "self-drive"}` : str("what"), ...(car ? { car: car.name, duration: `${days} ${days === 1 ? "day" : "days"}`, driver: args.with_driver === true } : {}), vehicle, passengers: Math.min(20, Math.max(1, Number(args.passengers) || 1)), flight: str("flight", 12).toUpperCase(), estimateAed: estimate, note: str("note", 400), page: car ? "/supercars" : tour ? `/trips/${tour.slug}` : isTour ? "/trips" : r ? `/transfers/${r.slug}` : "/transfers", channel: "mcp" });
    let payUrl: string | null = null;
    if (args.pay_now === true && kind === "transfer" && estimate && stripeEnabled()) payUrl = (await createRidePayLink(b.id).catch(() => null))?.checkoutUrl ?? null;
    return text({
      ok: true,
      booking_ref: b.id,
      price_aed: estimate ?? null,
      payment_url: payUrl,
      message: payUrl
        ? `Booked ${b.id}. Pay AED ${estimate} securely here to lock it in: ${payUrl} (valid 23 hours; full refund if we can't confirm the car). The driver's details come on WhatsApp before pick-up.`
        : car
          ? `Request ${b.id} saved for the ${car.name}, ${days} ${days === 1 ? "day" : "days"}. ${estimate ? `The list price is AED ${estimate.toLocaleString("en-US")} with VAT. ` : ""}Stayshay will WhatsApp ${b.name} on +${phone} to confirm the car is free, then send the final quote. Nothing to pay now.`
        : `Booked ${b.id}. Stayshay Rides will WhatsApp ${b.name} on +${phone} within minutes with ${estimate ? `the final price (estimate from AED ${estimate})` : "a price"} and the driver details. They can pay by card link or pay the driver.`,
    });
  }

  if (name === "find_me_a_place") {
    const now = Date.now();
    const recent = (viewingHits.get(ip) ?? []).filter((t) => now - t < 3_600_000);
    if (recent.length >= 8) return { ...text("Too many requests from here. Ask the person to use stayshay.com/move-in instead."), isError: true };
    viewingHits.set(ip, [...recent, now]);
    const str = (k: string, n = 120) => (typeof args[k] === "string" ? (args[k] as string).trim().slice(0, n) : "");
    const digits = str("whatsapp", 30).replace(/\D/g, "");
    const phone = digits.startsWith("05") && digits.length === 10 ? `971${digits.slice(1)}` : digits.startsWith("5") && digits.length === 9 ? `971${digits}` : digits;
    if (str("name").length < 2 || phone.length < 9 || !str("need")) return { ...text({ error: "Need the person's name, WhatsApp number with country code and what they need." }), isError: true };
    const pkgId = (["hold", "match", "concierge"] as const).find((x) => x === args.package);
    const email = str("email", 200).toLowerCase();
    const { createPresale, createPresaleCheckout, PRESALE_PACKAGES } = await import("./presales");
    const p = await createPresale({ packageId: pkgId ?? "free", name: str("name", 60), phone, email: /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email) ? email : null, situation: str("situation", 60), need: str("need", 40), area: str("area", 80), budget: Number(args.budget) > 0 ? Math.round(Number(args.budget)) : null, moveIn: /^\d{4}-\d{2}-\d{2}$/.test(str("move_in", 10)) ? str("move_in", 10) : "", tried: ["ChatGPT / AI assistant"], worry: "", note: str("note", 400), page: "/move-in (AI assistant)", userId: null });
    const pkg = PRESALE_PACKAGES.find((x) => x.id === pkgId);
    const payUrl = pkg && stripeEnabled() ? ((await createPresaleCheckout(p.id).catch(() => null))?.checkoutUrl ?? null) : null;
    return text({
      ok: true,
      ref: p.id,
      payment_url: payUrl,
      message: payUrl && pkg
        ? `Request ${p.id} saved. Pay AED ${pkg.priceAed} for ${pkg.name} here: ${payUrl} (valid 23 hours). ${pkg.guarantee} A real person WhatsApps ${p.name} on +${phone} within the hour after payment.`
        : `Request ${p.id} saved. A real person from Stayshay WhatsApps ${p.name} on +${phone} today with 3 checked options. To have the full search done for them, see ${SITE}/move-in.`,
    });
  }

  if (name === "list_services") {
    const { SERVICES } = await import("./services");
    const q = String(args.query ?? "").toLowerCase().trim();
    const list = SERVICES.filter((x) => x.jobs.length && (!q || `${x.name} ${x.hint} ${x.jobs.join(" ")}`.toLowerCase().includes(q)));
    const out = { services: list.map((x) => ({ slug: x.slug, name: x.name, about: x.hint, jobs: x.jobs, url: `${SITE}/services/${x.slug}` })), how_to_book: "Confirm the job, area, date, time, name and WhatsApp with the person, then call book_service." };
    return text(out, out);
  }

  if (name === "book_service") {
    const now = Date.now();
    const recent = (viewingHits.get(ip) ?? []).filter((t) => now - t < 3_600_000);
    if (recent.length >= 8) return { ...text("Too many requests from here. Ask the person to book on stayshay.com/care instead."), isError: true };
    const { SERVICE_BY_SLUG } = await import("./services");
    const str = (k: string, n = 120) => (typeof args[k] === "string" ? (args[k] as string).replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n) : "");
    const service = SERVICE_BY_SLUG.get(str("service", 60));
    const jobs = (Array.isArray(args.jobs) ? args.jobs : []).map((j) => String(j).slice(0, 60)).filter((j) => service?.jobs.includes(j)).slice(0, 6);
    const digits = str("whatsapp", 30).replace(/\D/g, "");
    const phone = digits.startsWith("05") && digits.length === 10 ? `971${digits.slice(1)}` : digits.startsWith("5") && digits.length === 9 ? `971${digits}` : digits;
    const date = str("date", 10);
    if (!service) return { ...text({ error: "Unknown service. Call list_services and use its slug." }), isError: true };
    if (!jobs.length) return { ...text({ error: `Pick jobs from: ${service.jobs.join("; ")}` }), isError: true };
    if (str("name").length < 2 || phone.length < 9 || phone.length > 15 || !str("area") || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return { ...text({ error: "Need the person's name, WhatsApp number with country code, area and date (YYYY-MM-DD)." }), isError: true };
    viewingHits.set(ip, [...recent, now]);
    const rec = await addLead(
      "service",
      { name: str("name", 60), phone, service: service.slug, serviceName: service.name, jobs, area: str("area", 60), ...(service.move && str("to", 60) && { to: str("to", 60) }), date, time: str("time", 20), people: Math.max(1, Math.min(10, Math.round(Number(args.people) || 1))), woman: !!args.woman_professional, note: str("note", 300), via: "ai-assistant" },
      { source: "ai" },
    );
    const out = { ok: true, ref: rec.id, message: `Booked ${service.name} (${jobs.join(", ")}) in ${str("area", 60)} on ${date}${str("time") ? ` at ${str("time", 20)}` : ""}. Ref ${rec.id}. A real person from Stayshay WhatsApps ${str("name", 60)} on +${phone} shortly to confirm the professional and the price. Nothing is charged until then.` };
    return text(out, out);
  }

  return { ...text(`Unknown tool: ${name}`), isError: true };
}

/** Matches free-text places to a route ("Dubai airport" → dxb, "al ain" → al-ain). */
function placeKey(q: string): string | null {
  const t = q.toLowerCase().replace(/[^a-z0-9 ]/g, " ").trim();
  if (!t) return null;
  if (/\bdxb\b|dubai (int|airport)|dubai international/.test(t)) return "dxb";
  if (/\bdwc\b|maktoum/.test(t)) return "dwc";
  if (/\bauh\b|abu dhabi (int|airport)|zayed int/.test(t)) return "auh";
  if (/\bshj\b|sharjah (int|airport)/.test(t)) return "shj";
  if (/\brkt\b|(rak|khaimah) (int|airport)/.test(t)) return "rkt";
  if (/\bfjr\b|fujairah (int|airport)/.test(t)) return "fjr";
  if (/\baan\b|al ain (int|airport)/.test(t)) return "aan";
  const exact = Object.values(PLACES).find((p) => t === p.key.replace(/-/g, " ") || t === p.short.toLowerCase() || t === p.name.toLowerCase());
  if (exact) return exact.key;
  const loose = Object.values(PLACES).find((p) => p.kind !== "airport" && (t.includes(p.short.toLowerCase()) || t.includes(p.key.replace(/-/g, " "))));
  return loose?.key ?? null;
}
function findRoute(from: string, to: string): Route | null {
  const f = placeKey(from);
  const t = placeKey(to);
  if (!f || !t) return null;
  return ROUTES.find((r) => r.from.key === f && r.to.key === t) ?? ROUTES.find((r) => r.from.key === t && r.to.key === f) ?? null;
}

/* ---------- JSON-RPC ---------- */

type Rpc = { jsonrpc: "2.0"; id?: string | number | null; method: string; params?: Record<string, unknown> };

export async function handleRpc(msg: Rpc, ip: string): Promise<object | null> {
  const reply = (result: unknown) => ({ jsonrpc: "2.0", id: msg.id ?? null, result });
  const fail = (code: number, message: string) => ({ jsonrpc: "2.0", id: msg.id ?? null, error: { code, message } });
  if (msg.id === undefined) return null; // notification (e.g. notifications/initialized): no response

  switch (msg.method) {
    case "initialize": {
      const asked = String(msg.params?.protocolVersion ?? "");
      return reply({
        protocolVersion: VERSIONS.includes(asked) ? asked : VERSIONS[0],
        capabilities: { tools: { listChanged: false }, resources: {}, prompts: {} },
        serverInfo: SERVER_INFO,
        instructions: INSTRUCTIONS,
      });
    }
    case "ping":
      return reply({});
    case "tools/list":
      return reply({ tools: TOOLS });
    case "tools/call": {
      const name = String(msg.params?.name ?? "");
      const args = (msg.params?.arguments ?? {}) as Record<string, unknown>;
      try {
        return reply(await callTool(name, args, ip));
      } catch (e) {
        console.error("[mcp] tool failed", name, e);
        return reply({ ...text("Something went wrong on our side. Try again, or see " + SITE), isError: true });
      }
    }
    case "resources/list":
      return reply({ resources: [] });
    case "resources/templates/list":
      return reply({ resourceTemplates: [] });
    case "prompts/list":
      return reply({ prompts: [] });
    default:
      return fail(-32601, `Method not found: ${msg.method}`);
  }
}
