import { NextResponse } from "next/server";
import { addLead } from "@/lib/store";
import { currentUser } from "@/lib/auth";
import { SERVICE_BY_SLUG } from "@/lib/services";

/**
 * Care-at-home order form (manicure, pedicure, massage, physio, salon): what, when, where, for how many,
 * and a WhatsApp number to confirm the professional. Stored as a "service" lead; the team gets a Telegram alert.
 */
const hits = new Map<string, number[]>();

export async function POST(req: Request) {
  const ip = req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "?";
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  if (recent.length >= 6) return NextResponse.json({ ok: false, error: "Too many orders in a few minutes. Please WhatsApp us instead." }, { status: 429 });
  hits.set(ip, [...recent, now]);
  if (hits.size > 20000) hits.clear();

  let b: Record<string, unknown>;
  try {
    b = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "bad_json" }, { status: 400 });
  }
  const str = (k: string, max = 80) => (typeof b[k] === "string" ? (b[k] as string).replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max) : "");
  if (str("website")) return NextResponse.json({ ok: true, id: "ok" }); // honeypot

  const service = SERVICE_BY_SLUG.get(str("service", 60));
  const jobs = (Array.isArray(b.jobs) ? b.jobs : []).map((j) => String(j).slice(0, 60)).filter((j) => service?.jobs.includes(j)).slice(0, 6);
  const errors: Record<string, string> = {};
  const name = str("name", 60);
  const digits = str("phone", 24).replace(/\D/g, "");
  const phone = digits.startsWith("05") && digits.length === 10 ? `971${digits.slice(1)}` : digits.startsWith("5") && digits.length === 9 ? `971${digits}` : digits;
  if (!service) errors.service = "Pick a service";
  if (!jobs.length) errors.jobs = "Pick at least one";
  if (!str("area", 60)) errors.area = "Which area?";
  if (service?.move && !str("to", 60)) errors.to = "Where does it go?";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(str("date", 10))) errors.date = "Pick a day";
  if (name.length < 2) errors.name = "Enter your name";
  if (phone.length < 9 || phone.length > 15) errors.phone = "Enter a valid WhatsApp number";
  if (Object.keys(errors).length) return NextResponse.json({ ok: false, errors }, { status: 422 });

  const people = Math.max(1, Math.min(10, Math.round(Number(b.people) || 1)));
  const u = await currentUser().catch(() => null);
  const rec = await addLead(
    "service",
    {
      name,
      phone,
      service: service!.slug,
      serviceName: service!.name,
      jobs,
      area: str("area", 60),
      ...(service!.move && str("to", 60) && { to: str("to", 60) }),
      date: str("date", 10),
      time: str("time", 20),
      people,
      ...(str("city", 30) && { city: str("city", 30) }),
      woman: !!b.woman,
      note: str("note", 300),
      page: str("page", 160),
    },
    u ? { userId: u.id, email: u.email } : {},
  );
  return NextResponse.json({ ok: true, id: rec.id });
}
