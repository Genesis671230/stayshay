import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { readLeads, updateLead, type LeadRecord } from "@/lib/store";
import { dueAt, FIRST_REPLY_MIN } from "@/lib/followup";
import { esc, sendTelegram } from "@/lib/telegram";
import { SITE } from "@/lib/seo";

export const dynamic = "force-dynamic";

const allowed = (req: Request) => {
  const want = process.env.CRON_SECRET ?? "";
  const got = req.headers.get("x-cron-secret") ?? "";
  return want.length >= 24 && got.length === want.length && timingSafeEqual(Buffer.from(got), Buffer.from(want));
};

const waUrl = (l: LeadRecord) => {
  const d = l.phone.replace(/\D/g, "");
  return d.length >= 9 ? `https://wa.me/${d}` : null;
};
const who = (l: LeadRecord) => `${esc(l.name)} · ${esc(l.kind)}${l.listingTitle ? ` · ${esc(l.listingTitle.slice(0, 60))}` : ""}`;

/**
 * Called by the server's cron every 5 minutes.
 * 1. A lead still "new" 10 minutes after it came in (and less than an hour old; older ones wait in the admin queue) gets its own urgent ping.
 * 2. Contacted / matched leads whose follow-up just fell due go out as one digest (08:00–23:00 Dubai only).
 * Each lead is pinged once per due time. ?dry=1 reports without sending or saving.
 */
export async function POST(req: Request) {
  if (!allowed(req)) return NextResponse.json({ ok: false }, { status: 401 });
  const dry = new URL(req.url).searchParams.get("dry") === "1";
  const now = Date.now();
  const leads = await readLeads();

  const unanswered = leads.filter(
    (l) => l.status === "new" && !l.alertedAt && now - Date.parse(l.createdAt) >= FIRST_REPLY_MIN * 60_000 && now - Date.parse(l.createdAt) < 60 * 60_000,
  );
  for (const l of unanswered.slice(0, 5)) {
    const wa = waUrl(l);
    if (!dry) {
      await sendTelegram(`⏰ <b>No reply yet (${Math.round((now - Date.parse(l.createdAt)) / 60000)} min)</b>\n${who(l)}\n${esc(l.phone ? `+${l.phone}` : l.email ?? "")}`, {
        urgent: true,
        buttons: [[...(wa ? [{ text: "WhatsApp them", url: wa }] : []), { text: "Open inbox", url: `${SITE}/admin` }]],
      });
      await updateLead(l.id, { alertedAt: new Date().toISOString() });
    }
  }

  const hour = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dubai", hour: "numeric", hourCycle: "h23" }).format(now));
  const due = leads.filter((l) => {
    if (l.status === "new" || !l.nextFollowUpAt || l.dueAlertFor === l.nextFollowUpAt) return false;
    const d = dueAt(l);
    return d != null && d <= now;
  });
  let digest = false;
  if (due.length && hour >= 8 && hour < 23) {
    digest = true;
    if (!dry) {
      const lines = due.slice(0, 10).map((l) => `• ${who(l)}${l.note ? ` — <i>${esc(l.note.slice(0, 80))}</i>` : ""}`);
      await sendTelegram([`🔁 <b>${due.length} follow-up${due.length > 1 ? "s" : ""} due</b>`, ...lines, due.length > 10 ? `…and ${due.length - 10} more` : ""].filter(Boolean).join("\n"), {
        buttons: [[{ text: "Open follow-ups", url: `${SITE}/admin` }]],
      });
      for (const l of due) await updateLead(l.id, { dueAlertFor: l.nextFollowUpAt ?? undefined });
    }
  }
  return NextResponse.json({ ok: true, unanswered: unanswered.length, due: due.length, digest });
}
