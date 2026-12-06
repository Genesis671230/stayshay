import type { Listing } from "@stayshay/core";
import { getListingsForAdmin, readJson, type LeadRecord } from "./store";
import { reservationsFor } from "./reservations";

/**
 * Everything an account owns on Stayshay: places they listed (via /list, new listings carry ownerUserId, older
 * ones are found through their "owner" lead), requests renters sent about those places, and their reservations.
 */
export async function ownerData(userId: string, email: string) {
  const [all, leads, res] = await Promise.all([getListingsForAdmin(), readJson<LeadRecord[]>("leads.json", []), reservationsFor(userId, email)]);
  const fromLeads = new Set(leads.filter((l) => l.kind === "owner" && l.userId === userId && l.listingId).map((l) => l.listingId as string));
  const listings: Listing[] = all.filter((l) => l.ownerUserId === userId || fromLeads.has(l.id));
  const ids = new Set(listings.map((l) => l.id));
  const requests = leads
    .filter((l) => (l.kind === "inquiry" || l.kind === "reservation") && l.listingId && ids.has(l.listingId))
    .slice(0, 60)
    .map((l) => ({ id: l.id, kind: l.kind, at: l.createdAt, name: l.name, phone: l.phone, listingId: l.listingId!, listingTitle: l.listingTitle ?? "", moveIn: String((l.data as Record<string, unknown>).moveIn ?? ""), message: String((l.data as Record<string, unknown>).message ?? "") }));
  return { listings, requests, reservations: res.mine, reservedOnMine: res.onMyListings };
}

export async function hasListings(userId: string): Promise<boolean> {
  const leads = await readJson<LeadRecord[]>("leads.json", []);
  if (leads.some((l) => l.kind === "owner" && l.userId === userId)) return true;
  return (await getListingsForAdmin()).some((l) => l.ownerUserId === userId);
}
