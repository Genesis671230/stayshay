import { NextResponse } from "next/server";
import { addLead, srcFromRequest } from "@/lib/store";
import { currentUser } from "@/lib/auth";

/**
 * Deal-alert signup (components/deal-alerts.tsx): one WhatsApp number or email plus what they're after.
 * Stored as an "alert" lead so the team (and Telegram) sees it next to every other request.
 */
const hits = new Map<string, number[]>();
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,}$/i;

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "?";
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  if (recent.length >= 5) return NextResponse.json({ ok: false, error: "slow_down" }, { status: 429 });
  hits.set(ip, [...recent, now]);

  let b: Record<string, unknown>;
  try {
    b = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "bad_json" }, { status: 400 });
  }
  const str = (k: string, max = 80) => (typeof b[k] === "string" ? (b[k] as string).trim().slice(0, max) : "");
  if (str("website")) return NextResponse.json({ ok: true }); // honeypot

  let phone = str("phone", 24).replace(/[^\d+]/g, "");
  const email = str("email", 200).toLowerCase();
  const digits = phone.replace(/\D/g, "");
  if (digits) {
    if (digits.length < 9 || digits.length > 15) return NextResponse.json({ ok: false, error: "phone" }, { status: 422 });
    // UAE numbers typed locally (05x…) → 9715x…
    phone = digits.startsWith("05") && digits.length === 10 ? `971${digits.slice(1)}` : digits.startsWith("5") && digits.length === 9 ? `971${digits}` : digits;
  } else if (!EMAIL.test(email)) {
    return NextResponse.json({ ok: false, error: "contact" }, { status: 422 });
  }

  const u = await currentUser().catch(() => null);
  const name = str("name", 60) || u?.name || "Deal alert";
  const data = {
    name,
    phone: phone || "",
    ...(email && { email }),
    want: str("want", 40),
    area: str("area", 60),
    budget: str("budget", 20),
    page: str("page", 160),
    src: str("src", 40) || (await srcFromRequest()) || "",
  };
  await addLead("alert", data, { email: email || u?.email || null, userId: u?.id ?? null, src: data.src || null });
  return NextResponse.json({ ok: true });
}
