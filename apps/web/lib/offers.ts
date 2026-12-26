import { STUDIO_PCT } from "./reserve-fee";
import { SEASON_END } from "./getaways";
import { RIDE_OFFER } from "./ride-offer";

/**
 * The branded offer cards on the homepage and /deals. Homes first, then rides.
 * Only terms Stayshay already honours. A card with `until` disappears by itself after that moment (Dubai time).
 */
export interface Offer {
  key: string;
  /** The big part: a number or one word. */
  big: string;
  title: string;
  line: string;
  cta: string;
  href: string;
  art: string;
  /** The art's own background, so the card and the picture are one surface. */
  bg: string;
  /** Dark art takes white text, light art takes dark text. */
  dark: boolean;
  until?: string;
  on?: boolean;
}

const YEAR_END = "2026-12-31T23:59:00+04:00";
const OFFERS: Offer[] = [
  { key: "studio-commission", big: "0%", title: "Commission on studios", line: "Pay the rent and the deposit. Nothing to an agent.", cta: "See studios", href: "/rent/studios", art: "/visuals/offers/studio.webp", bg: "#1e432c", dark: true, until: YEAR_END },
  { key: "studio-hold", big: `${STUDIO_PCT}%`, title: "Holds your studio", line: "Of one month’s rent. It counts toward your first month, and you get it back if the home isn’t available.", cta: "Pick a studio", href: "/rent/studios", art: "/visuals/offers/hold.webp", bg: "#dbe4b0", dark: false },
  { key: "bed-free", big: "Free", title: "To reserve a bed space", line: "Choose your bed and hold it online. No reservation fee.", cta: "See bed spaces", href: "/rent/bed-space", art: "/visuals/offers/bed.webp", bg: "#bddcd3", dark: false },
  { key: "new-year", big: "New Year", title: "Three days off, one driver", line: "A ride for the big night, then Hatta, Jebel Jais, the east coast or Oman.", cta: "Plan my New Year", href: "/new-year", art: "/visuals/offers/new-year.webp", bg: "#1d4331", dark: true, until: SEASON_END },
  { key: "ride-first", big: `${RIDE_OFFER.pct}% off`, title: "Your first ride", line: "One per WhatsApp number.", cta: "Book a ride", href: "/rides", art: "/visuals/offers/ride.webp", bg: "#1d4331", dark: true, until: RIDE_OFFER.until, on: RIDE_OFFER.on },
];

export const liveOffers = (now = Date.now()) => OFFERS.filter((o) => o.on !== false && (!o.until || Date.parse(o.until) > now));
