import { createHmac, timingSafeEqual } from "node:crypto";
import { SITE } from "./seo";

/** A link the lister taps on WhatsApp to say "still available" or "it's taken". Signed per listing, no login needed. */
const key = () => process.env.SESSION_SECRET ?? "";
export const confirmToken = (id: string) => createHmac("sha256", key()).update(`still-available:${id.toUpperCase()}`).digest("base64url").slice(0, 22);

export function confirmTokenOk(id: string, t: string | null | undefined): boolean {
  if (!t || key().length < 32) return false;
  const want = Buffer.from(confirmToken(id));
  const got = Buffer.from(t);
  return want.length === got.length && timingSafeEqual(want, got);
}

export const confirmUrl = (id: string) => `${SITE}/still-available/${id.toLowerCase()}?t=${confirmToken(id)}`;
