import { NextResponse } from "next/server";
import { normalizePhone } from "@stayshay/core";
import { addLead } from "@/lib/store";
import { currentUser } from "@/lib/auth";
import { appendEvent } from "@/lib/events";

export const dynamic = "force-dynamic";

const recent = new Map<string, number[]>();

/** Airport transfer, city-to-city ride or car-rental request: lands in the admin inbox (kind "ride") + Telegram. */
export async function POST(req: Request) {
  const ip = req.headers.get("cf-connecting-ip") || req.headers.get("x-real-ip") || "";
  const now = Date.now();
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < 3_600_000);
  if (hits.length >= 6) return NextResponse.json({ ok: false, error: "Too many requests. Please WhatsApp us." }, { status: 429 });
  hits.push(now);
  recent.set(ip, hits);

  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!b || b.website) return NextResponse.json({ ok: true, id: "ok" });
  const s = (k: string, n = 120) => (typeof b[k] === "string" ? (b[k] as string).trim().slice(0, n) : "");
  const errors: Record<string, string> = {};
  const name = s("name", 60);
  const phone = normalizePhone(s("phone", 30)) ?? "";
  const mode = s("mode") === "rental" ? "rental" : "transfer";
  const date = s("date", 10);
  if (name.length < 2) errors.name = "Your name";
  if (phone.replace(/\D/g, "").length < 9) errors.phone = "A WhatsApp number we can reach";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) errors.date = "Pick a date";
  if (mode === "transfer" && (!s("from") || !s("to"))) errors.from = "Pick-up and drop-off";
  if (Object.keys(errors).length) return NextResponse.json({ ok: false, errors }, { status: 422 });

  const data: Record<string, unknown> & { name: string; phone: string } = {
    name,
    phone,
    mode,
    date,
    time: s("time", 5),
    from: s("from"),
    to: s("to"),
    vehicle: s("vehicle", 20),
    passengers: Math.min(20, Math.max(1, Number(b.passengers) || 1)),
    bags: Math.min(20, Math.max(0, Number(b.bags) || 0)),
    flight: s("flight", 12).toUpperCase(),
    estimate: Number(b.estimate) > 0 ? Math.round(Number(b.estimate)) : undefined,
    what: s("what"),
    car: s("car", 40),
    duration: s("duration", 40),
    driver: b.driver === true,
    note: s("note", 400),
    page: s("page", 160),
  };
  const u = await currentUser().catch(() => null);
  const rec = await addLead("ride", data, { source: "web", ...(u ? { userId: u.id, email: u.email } : {}) });
  void appendEvent({ t: now, ev: "click", slot: "ride_booked", label: mode === "rental" ? `rental:${data.what}` : `${data.from} → ${data.to}`, page: String(data.page) }).catch(() => {});
  return NextResponse.json({ ok: true, id: rec.id.toUpperCase() });
}
