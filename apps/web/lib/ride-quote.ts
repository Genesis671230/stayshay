import { crow, drive, tripMap, type GeoPlace, type TripMap } from "./geo";
import { RIDE_OFFER, rideOfferLive, withRideOffer } from "./ride-offer";
import { PLACES, commuteRange, driveMinutes, fare, placeByName, quoteFare } from "./rides";

export interface RideQuote {
  km: number;
  minutes: number;
  /** Salik gates on the way, already inside the price. Null when we have no road route to read them from. */
  gates: string[] | null;
  /** Null when we have no road route: better no map than a straight line across the desert. */
  map: TripMap | null;
  /** Starting price for the trip, Salik and parking included. */
  price: number;
  /** The same trip with the first-ride offer, while it runs. */
  offer: { price: number; pct: number; ends: string } | null;
  /** A shared monthly seat for the same route, from. */
  monthly: number;
}

/** What the forms get before a booking exists: the route, never the fare. */
export type RideRoute = Pick<RideQuote, "km" | "minutes" | "gates" | "map">;

/** Our route pages are written for the airport as a whole, so every DXB terminal uses the airport's own price. */
const routeName = (p: GeoPlace) => {
  const own = p.id ? PLACES[p.id] : placeByName(p.name);
  return own?.key.startsWith("dxb-t") ? PLACES.dxb!.name : (own?.name ?? p.name);
};

/** One pricing rule for the form, the booking and card payments. The browser never decides a price. */
export function quoteTrip(a: GeoPlace, b: GeoPlace): RideQuote | null {
  if (crow(a, b) < 0.15) return null;
  const t = drive(a, b);
  const km = t?.km ?? Math.max(2, Math.round(crow(a, b) * 1.3));
  // Routes with their own page keep that page's price, so the same trip never shows two numbers.
  const price = quoteFare(routeName(a), routeName(b)) ?? fare(km);
  return {
    km,
    minutes: t ? Math.max(t.minutes, 5) : driveMinutes(km),
    gates: t?.gates ?? null,
    map: t ? tripMap(t.line) : null,
    price,
    offer: rideOfferLive() ? { price: withRideOffer(price), pct: RIDE_OFFER.pct, ends: RIDE_OFFER.ends } : null,
    monthly: commuteRange(km)[0],
  };
}
