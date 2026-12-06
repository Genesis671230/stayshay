import type { ListingType } from "@stayshay/core";

/**
 * What it costs to reserve a place on Stayshay (decided 2026-12-06):
 *   bed space          free
 *   partition, room    AED 200 admin fee
 *   studio/apartment   10% of one month's rent
 * The fee counts toward the first month's rent, and is refunded in full if the place isn't available or
 * the owner declines. Client-safe (no server imports).
 */
export const ROOM_FEE_AED = 200;
export const STUDIO_PCT = 10;

export function reservationFee(l: { type: ListingType; priceAed: number }): number | null {
  if (l.type === "roommate") return null;
  if (l.type === "bed_space") return 0;
  if (l.type === "studio") return Math.max(100, Math.round((l.priceAed * STUDIO_PCT) / 100));
  return ROOM_FEE_AED;
}

export function feeLabel(fee: number | null): string {
  if (fee === null) return "";
  return fee === 0 ? "Reserve free" : `Reserve · AED ${fee.toLocaleString("en-US")}`;
}

export const FEE_TERMS = "Counts toward your first month’s rent. Fully refunded if the place isn’t available or the owner declines.";
