/** Money for the self-drive cars. Kept apart from the car list so the form doesn't ship every page's text to the phone. */
export const VAT = 0.05;
export const MAX_DAYS = 30;
export const aed = (n: number) => `AED ${Math.round(n).toLocaleString("en-US")}`;
/** The partner's published discount for longer rentals, in percent. */
export const LONGER: [days: number, off: number][] = [[30, 30], [7, 20], [4, 10]];
const whole = (days: number) => Math.min(MAX_DAYS, Math.max(1, Math.round(days) || 1));
export const offFor = (days: number) => LONGER.find(([n]) => whole(days) >= n)?.[1] ?? 0;
/** List price for the days, less the longer-rental discount, with VAT. */
export const rentTotal = (c: { day: number }, days: number) => Math.round((c.day * whole(days) * (100 - offFor(days)) * (1 + VAT)) / 100);
export const dayCount = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;
