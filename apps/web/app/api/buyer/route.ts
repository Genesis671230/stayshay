import { NextResponse } from "next/server";
import { addLead } from "@/lib/store";
import { currentUser } from "@/lib/auth";

/** "Own a studio" buyer lead → admin + Telegram, for introductions to developers and brokers. */
const hits = new Map<string, number[]>();
export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "?";
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 30 * 60_000);
  if (recent.length >= 5) return NextResponse.json({ ok: false, error: "slow_down" }, { status: 429 });
  hits.set(ip, [...recent, now]);
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const s = (k: string, n = 80) => (typeof b[k] === "string" ? (b[k] as string).trim().slice(0, n) : "");
  if (s("website")) return NextResponse.json({ ok: true });
  const errors: Record<string, string> = {};
  const name = s("name");
  const digits = s("phone", 24).replace(/\D/g, "");
  const phone = digits.startsWith("05") && digits.length === 10 ? `971${digits.slice(1)}` : digits;
  const email = s("email", 200).toLowerCase();
  if (name.length < 2) errors.name = "Your name";
  if (phone.length < 9 || phone.length > 15) errors.phone = "WhatsApp number with country code";
  if (email && !/^\S+@\S+\.\S+$/.test(email)) errors.email = "Check your email";
  if (Object.keys(errors).length) return NextResponse.json({ ok: false, errors }, { status: 422 });
  const u = await currentUser().catch(() => null);
  await addLead(
    "buyer",
    { name, phone, ...(email && { email }), monthly: s("monthly", 20), down: s("down", 20), purpose: s("purpose", 20), when: s("when", 20), areas: s("areas", 120), price: s("price", 20) },
    { email: email || u?.email || null, userId: u?.id ?? null },
  );
  return NextResponse.json({ ok: true });
}
