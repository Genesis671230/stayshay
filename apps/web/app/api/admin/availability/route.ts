import { NextResponse } from "next/server";
import type { ListingStatus } from "@stayshay/core";
import { denyUnlessAdmin } from "@/lib/admin-guard";
import { setOverride } from "@/lib/store";

const STATUSES: ListingStatus[] = ["live", "reserved", "rented", "draft", "expired", "pending_review"];

/** Feature a listing for N days (0 removes it), mark any listing live / reserved / rented, set how many beds are left, or how many people have committed to move in. */
export async function POST(req: Request) {
  const deny = await denyUnlessAdmin();
  if (deny) return deny;
  const { id, status, bedsAvailable, committed, featureDays, confirm } = (await req.json().catch(() => ({}))) as { id?: string; status?: ListingStatus; bedsAvailable?: number; committed?: number; featureDays?: number; confirm?: boolean };
  // The team checked it with the lister: confirm on request, or when they set its real status.
  const confirmedAt = confirm || (status && status !== "draft" && status !== "pending_review") ? new Date().toISOString() : undefined;
  const featuredUntil = typeof featureDays === "number" && featureDays > 0 ? new Date(Date.now() + Math.min(90, Math.floor(featureDays)) * 86_400_000).toISOString() : null;
  if (!id || (status && !STATUSES.includes(status))) return NextResponse.json({ ok: false }, { status: 400 });
  await setOverride(id, { ...(status && { status }), ...(bedsAvailable != null && { bedsAvailable: Math.max(0, Math.floor(bedsAvailable)) }), ...(typeof committed === "number" && { committed: Math.max(0, Math.min(50, Math.floor(committed))) }), ...(typeof featureDays === "number" && { featuredUntil }), ...(confirmedAt && { confirmedAt }) });
  return NextResponse.json({ ok: true, featuredUntil, confirmedAt });
}
