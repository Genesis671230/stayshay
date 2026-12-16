/**
 * Move-in presale packages (client-safe: no server imports). Change prices here only.
 * Shown most expensive first on purpose: the Concierge price anchors the other two.
 */
export type PresalePackageId = "concierge" | "match" | "hold";

export interface PresalePackage {
  id: PresalePackageId;
  name: string;
  priceAed: number;
  tag: string;
  who: string;
  /** The one-line result we promise, used in admin alerts. */
  promise: string;
  items: string[];
  guarantee: string;
}

export const PRESALE_PACKAGES: PresalePackage[] = [
  {
    id: "concierge",
    name: "Relocation Concierge",
    priceAed: 1499,
    tag: "Done for you",
    who: "Studios, 1BRs, families and company relocations",
    promise: "Shortlist in 24h, viewings done for them, lease signed and keys in hand",
    items: [
      "A shortlist of studios or apartments in 24 hours, every bill shown",
      "We view in person for you, live on video",
      "Lease, Ejari and deposit checked before you pay a dirham",
      "DEWA and internet set up for move-in day",
      "Airport pick-up arranged for your arrival",
      "One person on WhatsApp for your first 30 days",
    ],
    guarantee: "Full refund if we can't find you a place you accept within 14 days.",
  },
  {
    id: "match",
    name: "Move-in Match",
    priceAed: 299,
    tag: "Most chosen",
    who: "Partitions, private rooms and budget studios",
    promise: "5 checked options in 24h, viewings booked, rent and deposit negotiated",
    items: [
      "5 checked options that fit your budget and commute, in 24 hours",
      "Video viewings booked with the owner for you",
      "Shared-housing permit and contract checked",
      "We negotiate the rent and deposit for you",
      "First in line for new rooms in your area",
    ],
    guarantee: "Full refund if we can't find you a place you accept within 14 days.",
  },
  {
    id: "hold",
    name: "Priority Bed",
    priceAed: 99,
    tag: "Budget",
    who: "Bed spaces, arriving soon or job-hunting",
    promise: "3 checked bed spaces in 24h and a viewing slot",
    items: [
      "3 checked bed spaces near your work or metro, in 24 hours",
      "A viewing slot (in person or video) on the day you choose",
      "Permit checked, no fake or bait listings",
    ],
    guarantee: "Full refund if we can't find you a bed you accept within 7 days.",
  },
];

export const presaleSummary = (p: { need: string; area: string; budget: number | null; moveIn: string }) =>
  [p.need, p.area && `in/near ${p.area}`, p.budget && `≤ AED ${p.budget}/mo`, p.moveIn && `from ${p.moveIn}`].filter(Boolean).join(" · ");

/** Which package fits what they asked for (pre-selected in the form; they can change it). */
export function suggestPackage(need: string, situation: string): PresalePackageId {
  if (/apartment|1br|family/i.test(need) || /company|family/i.test(situation)) return "concierge";
  if (/bed/i.test(need)) return "hold";
  return "match";
}
