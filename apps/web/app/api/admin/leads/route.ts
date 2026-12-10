import { NextResponse } from "next/server";
import { denyUnlessAdmin } from "@/lib/admin-guard";
import { readLeads, updateLead, type LeadStatus } from "@/lib/store";
import { afterContact, afterStatus, isCloseReason } from "@/lib/followup";

const STATUSES: LeadStatus[] = ["new", "contacted", "matched", "closed"];

export async function GET() {
  return (await denyUnlessAdmin()) ?? NextResponse.json({ ok: true, leads: await readLeads() });
}

/**
 * { id, status?, note?, closeReason? }: change status (closing needs a closeReason).
 * { id, action: "contacted" }: log a WhatsApp/call/email touch and schedule the next follow-up (2 h → 24 h → 48 h).
 * { id, snoozeHours }: push the next follow-up out.
 */
export async function PATCH(req: Request) {
  const deny = await denyUnlessAdmin();
  if (deny) return deny;
  const body = (await req.json().catch(() => ({}))) as { id?: string; status?: LeadStatus; note?: string; closeReason?: string; action?: string; snoozeHours?: number };
  const { id, status, note } = body;
  if (!id || (status && !STATUSES.includes(status))) return NextResponse.json({ ok: false }, { status: 400 });
  if (status === "closed" && !isCloseReason(body.closeReason)) return NextResponse.json({ ok: false, error: "Pick why this lead is closed." }, { status: 400 });
  const cur = (await readLeads()).find((l) => l.id === id);
  if (!cur) return NextResponse.json({ ok: false }, { status: 404 });

  const patch: Parameters<typeof updateLead>[1] = {};
  if (note != null) patch.note = String(note).slice(0, 1000);
  if (body.action === "contacted") Object.assign(patch, afterContact(cur));
  if (typeof body.snoozeHours === "number" && body.snoozeHours > 0) patch.nextFollowUpAt = new Date(Date.now() + Math.min(24 * 14, body.snoozeHours) * 3600_000).toISOString();
  if (status && status !== cur.status) {
    patch.status = status;
    Object.assign(patch, afterStatus(status));
    if (status === "closed") patch.closeReason = body.closeReason as typeof patch.closeReason;
  }
  const lead = await updateLead(id, patch);
  return lead ? NextResponse.json({ ok: true, lead }) : NextResponse.json({ ok: false }, { status: 404 });
}
