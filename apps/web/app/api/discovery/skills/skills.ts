import { SITE } from "@/lib/seo";

/** Agent skills (Agent Skills Discovery: /.well-known/skills/index.json + /.well-known/skills/<name>/SKILL.md). */
export const SKILLS: { name: string; description: string; body: string }[] = [
  {
    name: "find-a-home-in-the-uae",
    description: "Find and book a monthly bed space, partition, room, studio or family home in Dubai, Sharjah or Abu Dhabi on Stayshay.",
    body: `Use Stayshay's MCP server at ${SITE}/mcp (no auth).

1. \`search_listings\` with area, type (bed_space, partition, room, studio), max_price and gender, or \`search\` with the person's own words.
2. \`fetch\` an id for full details; \`best_deals\` for below-market picks. Always share the listing link.
3. Confirm the person's full name, WhatsApp number with country code and move-in date.
4. \`request_viewing\` to book a viewing, or \`reserve_place\` to hold it now (bed spaces free; partitions and rooms AED 200; studios 10% of one month, refundable). Give the Stripe link it returns.
5. Nothing fits? \`find_me_a_place\`: a real person shortlists checked options in 24 hours.`,
  },
  {
    name: "book-an-airport-pickup-or-ride",
    description: "Quote and book a private airport pick-up, city-to-city ride, monthly car lift or car rental in the UAE with Stayshay Rides.",
    body: `Use ${SITE}/mcp.

1. \`ride_quote\` with from and to (e.g. "DXB", "Dubai Marina"). Prices are starting prices: say "from AED …". Rides start from AED 200.
2. Confirm name, WhatsApp, date, time, pick-up and drop-off, passengers and the flight number for airport pick-ups.
3. \`book_ride\`. With pay_now it returns a secure card link; otherwise the person pays the driver. A real person confirms the driver on WhatsApp.`,
  },
  {
    name: "plan-a-uae-chauffeur-tour",
    description: "Choose and book a private chauffeur tour or day trip in the UAE: Al Marjan Island, Ras Al Khaimah, Jebel Jais, Jebel Hafeet, Khor Fakkan, Love Lake, Hatta, Abu Dhabi, Al Ain, Sharjah, Dubai.",
    body: `Use ${SITE}/mcp.

1. \`chauffeur_tours\` with a query, an interest or max_drive_minutes. Share the tour link, drive time and best start.
2. Confirm the tour, name, WhatsApp, date, time, pick-up and number of people.
3. \`book_ride\` with kind "tour". There is no price before booking: the quote follows on WhatsApp and nothing is paid until they accept it.`,
  },
  {
    name: "book-care-at-home",
    description: "Book salon, grooming, nails, massage, physio or a home service (cleaning, AC, handyman) at the person's door in Dubai.",
    body: `Use ${SITE}/mcp.

1. \`list_services\` (optionally with a query like "massage") to get the service slug and its jobs.
2. Confirm the job, area, date, time, number of people, name and WhatsApp number.
3. \`book_service\`. Nothing is charged; Stayshay confirms the professional and the price on WhatsApp.`,
  },
];
