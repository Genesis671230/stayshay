/**
 * The first-ride offer. It is a real discount: the quote API takes it off, and /api/ride checks it again when a booking
 * is saved (one per WhatsApp number, only until the end date). Set `on: false` to stop it everywhere at once.
 */
export const RIDE_OFFER = { on: true, pct: 10, until: "2026-12-31T23:59:00+04:00", ends: "31 December" };

export const rideOfferLive = (now = Date.now()) => RIDE_OFFER.on && now < Date.parse(RIDE_OFFER.until);
/** Price after the offer, in whole dirhams. */
export const withRideOffer = (aed: number) => Math.round(aed * (1 - RIDE_OFFER.pct / 100));
