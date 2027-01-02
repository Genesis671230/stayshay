import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { statfs } from "node:fs/promises";
import { DATA_DIR, readLeads, updateLead, type LeadRecord } from "@/lib/store";
import { dueAt, FIRST_REPLY_MIN } from "@/lib/followup";
import { esc, sendTelegram } from "@/lib/telegram";
import { SITE } from "@/lib/seo";
import { syncDueAgencies } from "@/lib/agencies";
import { markRideReminded, readRideBookings } from "@/lib/ride-bookings";
import { rideSummary, type RideBooking } from "@/lib/ride-format";

/** Ride requests still "new" get a reminder at 15 min and again at 2 h (Dec 19 2026: 14 of 16 had never been answered). */
const RIDE_STEPS_MIN = [15, 120];
const rideReply = (b: RideBooking) => {
  const first = b.name.trim().split(/\s+/)[0] || "there";
  const fare = b.priceAed ?? b.estimateAed;
  return [
    `Hi ${first}, this is Stayshay Rides about your request: ${rideSummary(b)}.`,
    fare ? `The price is AED ${fare}, including tolls and parking.` : "I'm checking the driver and the price for you now.",
    "Shall I confirm it for you?",
  ].join(" ");
};

/** Jan 1 2027: the disk filled up and nothing could be saved for 16 hours. Warn while there is still room, every 6 hours. */
const LOW_DISK_MB = 1500;
let diskWarnedAt = 0;
async function checkDisk(now: number, dry: boolean): Promise<number | null> {
  const s = await statfs(DATA_DIR).catch(() => null);
  if (!s) return null;
  const free = Math.round((s.bavail * s.bsize) / 1048576);
  if (free < LOW_DISK_MB && !dry && now - diskWarnedAt > 6 * 3_600_000) {
    diskWarnedAt = now;
    await sendTelegram(`🆘 <b>Server disk almost full: ${free} MB left</b>\nWhen it is full, logins, leads and ride requests cannot be saved.`, { urgent: true }).catch(() => {});
  }
  return free;
}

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
  const freeMb = await checkDisk(now, dry);
  // Agency files run beside the alerts: a slow file must never hold back a lead.
  if (!dry) void syncDueAgencies(now).catch((e) => console.error("[stayshay] agency sync", e));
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

  // Ride requests nobody has answered: one ping per step, with the reply already written for WhatsApp.
  const rides = (await readRideBookings()).filter((b) => {
    if (b.status !== "new") return false;
    const age = (now - Date.parse(b.createdAt)) / 60_000;
    const step = RIDE_STEPS_MIN[b.reminders ?? 0];
    return step != null && age >= step && age < 24 * 60;
  });
  for (const b of rides.slice(0, 5)) {
    const d = b.phone.replace(/\D/g, "");
    const mins = Math.round((now - Date.parse(b.createdAt)) / 60_000);
    if (!dry) {
      await sendTelegram(
        [`⏰ <b>Ride ${b.id}: no reply yet (${mins < 120 ? `${mins} min` : `${Math.round(mins / 60)} h`})</b>`, `${esc(b.name)} · +${esc(d)}`, esc(rideSummary(b)), "Tap WhatsApp: the reply is written, just send it. Then set the status in admin."].join("\n"),
        { urgent: true, buttons: [[...(d.length >= 9 ? [{ text: "WhatsApp reply", url: `https://wa.me/${d}?text=${encodeURIComponent(rideReply(b))}` }] : []), { text: "Open rides", url: `${SITE}/admin/rides` }]] },
      );
      await markRideReminded(b.id, (b.reminders ?? 0) + 1);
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
  return NextResponse.json({ ok: true, unanswered: unanswered.length, rides: rides.length, due: due.length, digest, freeMb });
}
