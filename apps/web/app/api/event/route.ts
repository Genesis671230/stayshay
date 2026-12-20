import { NextResponse } from "next/server";
import { isBot } from "@/lib/live";
import { appendEvent, type EventKind } from "@/lib/events";

export const dynamic = "force-dynamic";

const recent = new Map<string, number[]>();

/** Offer / upsell / sponsor views and taps from the client tracker. Always 204; tracking never shows an error. */
export async function POST(req: Request) {
  const done = new NextResponse(null, { status: 204 });
  const ua = req.headers.get("user-agent") ?? "";
  if (isBot(ua)) return done;
  const ip = req.headers.get("cf-connecting-ip") || req.headers.get("x-real-ip") || "";
  const now = Date.now();
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < 60_000);
  hits.push(now);
  recent.set(ip, hits);
  if (recent.size > 20000) recent.clear();
  if (hits.length > 120) return done;

  let b: Record<string, unknown>;
  try {
    b = JSON.parse(await req.text());
  } catch {
    return done;
  }
  const clean = (v: unknown, n: number) => (typeof v === "string" ? v.replace(/[\u0000-\u001f]/g, "").slice(0, n) : "");
  const list = Array.isArray(b.e) ? b.e.slice(0, 30) : [b];
  const sid = clean(b.sid, 40);
  const page = clean(b.page, 160);
  for (const raw of list as Record<string, unknown>[]) {
    const ev = raw?.ev as EventKind;
    if (ev !== "view" && ev !== "click" && ev !== "wa" && ev !== "tap") continue;
    const slot = clean(raw.slot, 40).replace(/[^a-z0-9_-]/gi, "");
    const label = clean(raw.label, 80);
    if (!slot || !label) continue;
    const pos = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? Math.max(0, Math.min(100, Math.round(v))) : undefined);
    const tap = ev === "tap" ? { x: pos(raw.x), y: pos(raw.y), dev: raw.dev === "m" ? ("m" as const) : ("d" as const), ...(raw.v === 2 && { v: 2 as const }) } : {};
    await appendEvent({ t: now, ev, slot, label, page: clean(raw.page, 160) || page, sid: sid || undefined, ...tap }).catch(() => {});
  }
  return done;
}
