import { NextResponse } from "next/server";
import { addLead } from "@/lib/store";
import { HUB_BY_SLUG, ROLE_BY_SLUG } from "@/lib/careers";

/** Careers application: role, area, experience, a portfolio link. Stored as a "job" lead; the team gets a Telegram alert. */
const hits = new Map<string, number[]>();

export async function POST(req: Request) {
  const ip = req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "?";
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  if (recent.length >= 5) return NextResponse.json({ ok: false, error: "Too many applications in a few minutes. Please WhatsApp us instead." }, { status: 429 });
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

  const role = ROLE_BY_SLUG.get(str("role", 60));
  const hub = HUB_BY_SLUG.get(str("hub", 60));
  const name = str("name", 60);
  const digits = str("phone", 24).replace(/\D/g, "");
  const phone = digits.startsWith("05") && digits.length === 10 ? `971${digits.slice(1)}` : digits.startsWith("5") && digits.length === 9 ? `971${digits}` : digits;
  const errors: Record<string, string> = {};
  if (!role) errors.role = "Pick a role";
  if (name.length < 2) errors.name = "Enter your name";
  if (phone.length < 9 || phone.length > 15) errors.phone = "Enter a valid WhatsApp number";
  if (Object.keys(errors).length) return NextResponse.json({ ok: false, errors }, { status: 422 });

  const rec = await addLead("job", {
    name,
    phone,
    role: role!.title,
    team: role!.team,
    hub: hub?.name ?? "",
    experience: str("experience", 20),
    portfolio: str("portfolio", 200),
    note: str("note", 400),
    page: str("page", 160),
  });
  return NextResponse.json({ ok: true, id: rec.id });
}
