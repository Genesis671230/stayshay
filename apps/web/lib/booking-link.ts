import { createHmac, timingSafeEqual } from "node:crypto";

/** The private link to one booking (/booking/<id>?k=). Signed per booking, so it also works for the ones made before links existed. */
const secret = () => process.env.SESSION_SECRET ?? "";
export const bookingKey = (id: string) => createHmac("sha256", secret()).update(`booking:${id.toUpperCase()}`).digest("base64url").slice(0, 22);

export function bookingKeyOk(id: string, k: string): boolean {
  if (!k || secret().length < 32) return false;
  const want = Buffer.from(bookingKey(id));
  const got = Buffer.from(k);
  return want.length === got.length && timingSafeEqual(want, got);
}

export const bookingPath = (id: string, key = bookingKey(id)) => `/booking/${id}?k=${key}`;
/** Older ride bookings were saved without a key: give the team's screen one it can send. */
export const withRideKey = <T extends { id: string; key?: string }>(b: T): T => (b.key ? b : { ...b, key: bookingKey(b.id) });
