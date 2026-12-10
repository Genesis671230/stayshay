/**
 * Lead follow-up rules, shared by the admin inbox (browser) and the server. No server imports here.
 *
 * - A new lead is due 10 minutes after it arrives (first reply target).
 * - Each logged contact schedules the next follow-up: 2 h, then 24 h, then 48 h. After the 4th, no more
 *   follow-ups are scheduled and the inbox asks for a close reason.
 * - "Matched" (viewing booked) is checked again 24 h later.
 * - Closing a lead needs a reason, so we learn why leads are lost.
 */

export const FIRST_REPLY_MIN = 10;
export const CADENCE_H = [2, 24, 48];

export const CLOSE_REASONS = {
  rented_with_us: "Moved in through Stayshay",
  viewing_no_deal: "Viewed, didn't take it",
  found_elsewhere: "Found a place elsewhere",
  unavailable: "Nothing available that fits",
  too_expensive: "Budget too low",
  no_reply: "Never replied",
  not_serious: "Not serious / just browsing",
  duplicate: "Duplicate",
  spam: "Spam / wrong number",
} as const;
export type CloseReason = keyof typeof CLOSE_REASONS;
export const isCloseReason = (r: unknown): r is CloseReason => typeof r === "string" && r in CLOSE_REASONS;

export interface FollowUpFields {
  status: "new" | "contacted" | "matched" | "closed";
  createdAt: string;
  updatedAt: string;
  contacts?: number;
  lastContactAt?: string | null;
  nextFollowUpAt?: string | null;
}

const H = 3600_000;

/** When this lead next needs a touch, or null when nothing is due (closed, or the cadence ran out). */
export function dueAt(l: FollowUpFields): number | null {
  if (l.status === "closed") return null;
  if (l.nextFollowUpAt !== undefined) return l.nextFollowUpAt ? Date.parse(l.nextFollowUpAt) : null;
  // Leads from before follow-ups existed.
  if (l.status === "new") return Date.parse(l.createdAt) + FIRST_REPLY_MIN * 60_000;
  return Date.parse(l.updatedAt) + 24 * H;
}

/** The patch to store after the team logs a contact (WhatsApp, call, email). */
export function afterContact(l: FollowUpFields, now = Date.now()) {
  const contacts = (l.contacts ?? 0) + 1;
  const gap = CADENCE_H[contacts - 1];
  return {
    status: l.status === "new" ? ("contacted" as const) : l.status,
    contacts,
    lastContactAt: new Date(now).toISOString(),
    nextFollowUpAt: gap ? new Date(now + gap * H).toISOString() : null,
  };
}

/** The follow-up fields that go with a manual status change. */
export function afterStatus(status: FollowUpFields["status"], now = Date.now()) {
  if (status === "closed") return { nextFollowUpAt: null };
  if (status === "matched") return { nextFollowUpAt: new Date(now + 24 * H).toISOString() };
  if (status === "new") return { nextFollowUpAt: new Date(now + FIRST_REPLY_MIN * 60_000).toISOString() };
  return {};
}

/** "in 3 h", "12 min late", "2 d late". */
export function dueLabel(due: number | null, now = Date.now()): string {
  if (due == null) return "no follow-up";
  const m = Math.round((due - now) / 60000);
  const span = (x: number) => (x < 60 ? `${x} min` : x < 1440 ? `${Math.round(x / 60)} h` : `${Math.round(x / 1440)} d`);
  return m >= 0 ? `due in ${span(m)}` : `${span(-m)} late`;
}
