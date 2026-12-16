/**
 * Time-limited deals on /deals. Every deal has a real end date (Dubai time) and stops showing after it.
 * Studio deals are the year-end season already advertised sitewide; ride and care deals need the founder's OK on
 * the exact perk (change them here or ask Claude). Never show a deal without an end date.
 */
export type DealKind = "studio" | "ride" | "care";

export interface Deal {
  key: string;
  kind: DealKind;
  tag: string;
  title: string;
  line: string;
  href: string;
  photo: string;
  /** ISO end, Dubai time. */
  until: string;
}

export const DEALS: Deal[] = [
  { key: "studio-0-commission", kind: "studio", tag: "0% COMMISSION", title: "No commission on any studio", line: "Year-end move-in season: you pay the rent and the deposit, nothing to an agent.", href: "/rent/studios", photo: "/visuals/gen/studio-marina.webp", until: "2026-12-31T23:59:00+04:00" },
  { key: "studio-reserve", kind: "studio", tag: "RESERVE ONLINE", title: "Hold a studio before you land", line: "10% of one month, counted toward your first month and refunded if it isn’t available.", href: "/rent/studios", photo: "/photos/furnished-studio.jpg", until: "2026-12-31T23:59:00+04:00" },
  { key: "ride-airport-meet", kind: "ride", tag: "MEET & GREET", title: "Name-board meet & greet included", line: "Every airport pick-up booked this month: driver inside arrivals with your name, 60 minutes free waiting.", href: "/transfers", photo: "/visuals/rides/arrivals.webp", until: "2026-12-31T23:59:00+04:00" },
  { key: "ride-weekend-hour", kind: "ride", tag: "+1 HOUR FREE", title: "Weekend trips: the 11th hour on us", line: "Book a full-day trip to Abu Dhabi, Hatta, Fujairah or RAK and stay an hour longer, free.", href: "/rides/weekend-trips", photo: "/visuals/rides/abudhabi.webp", until: "2026-12-31T23:59:00+04:00" },
  { key: "ride-safari-photos", kind: "ride", tag: "PRIVATE 4x4", title: "Private safari, your group only", line: "Land Cruiser from your door, priced per car, not per person.", href: "/rides/desert-safari", photo: "/visuals/rides/fleet-landcruiser.webp", until: "2026-12-31T23:59:00+04:00" },
  { key: "care-flatmates", kind: "care", tag: "FLATMATES", title: "Book with a flatmate, one visit", line: "Two or more people on the same visit: one call-out, booked together, a woman professional on request.", href: "/services/wellness-at-home", photo: "/photos/salon-at-home.jpg", until: "2026-12-31T23:59:00+04:00" },
  { key: "care-new-year", kind: "care", tag: "NEW YEAR’S EVE", title: "Nails and blow-dry before NYE", line: "Evening slots on 30 and 31 December, at home, for you and your flatmates.", href: "/services/salon-at-home", photo: "/photos/salon-at-home.jpg", until: "2026-12-31T18:00:00+04:00" },
];

export const liveDeals = (now = Date.now()) => DEALS.filter((d) => Date.parse(d.until) > now);
