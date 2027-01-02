import { NextResponse } from "next/server";
import { esc, notify } from "@/lib/telegram";
import { adFromRequest, recordInterest } from "@/lib/store";
import { noteWhatsapp } from "@/lib/live";
import { adKey, appendEvent } from "@/lib/events";

export const dynamic = "force-dynamic";

const recent = new Map<string, number[]>();

/**
 * Someone tapped a WhatsApp button. No personal data: just what they asked about and the page, so the team sees
 * the tap in Telegram before the WhatsApp message lands (and knows a chat is coming even if they never hit send).
 */
export async function POST(req: Request) {
  const ip = req.headers.get("cf-connecting-ip") || req.headers.get("x-real-ip") || "";
  const ua = req.headers.get("user-agent") || "";
  if (/bot|crawl|spider|headless|lighthouse/i.test(ua)) return NextResponse.json({ ok: true });
  const now = Date.now();
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < 600_000);
  if (hits.length >= 4) return NextResponse.json({ ok: true });
  hits.push(now);
  recent.set(ip, hits);
  if (recent.size > 5000) recent.clear();

  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const label = String(b?.label ?? "").slice(0, 80);
  const page = String(b?.page ?? "").slice(0, 120);
  const kind = String(b?.kind ?? "ask").replace(/[^a-z_-]/g, "").slice(0, 20);
  if (!label) return NextResponse.json({ ok: false }, { status: 400 });
  const listingId = /^(SS\d+|[A-Z]{1,4}\d{2,})\b/i.exec(label)?.[1];
  if (listingId && (kind === "listing" || kind === "ask")) void recordInterest(listingId, ip || ua).catch(() => {});
  const sid = typeof b?.sid === "string" ? b.sid.slice(0, 40) : "";
  if (sid) noteWhatsapp(sid, label);
  const ad = await adFromRequest();
  void appendEvent({ t: now, ev: "wa", slot: kind, label, page, sid: sid || undefined, ad: ad ? adKey(ad) : undefined }).catch(() => {});
  const icon = kind === "service" ? "🛠" : kind === "campaign" ? "🏆" : kind === "family" ? "👨‍👩‍👧" : "💬";
  notify(`${icon} <b>WhatsApp tap</b>: ${esc(label)}\n${esc(page)}${ad ? `\n📣 From an ad: ${esc(adKey(ad))}${ad.term ? ` · ${esc(ad.term)}` : ""}` : ""}\n<i>Their message should arrive on WhatsApp now.</i>`);
  return NextResponse.json({ ok: true });
}
