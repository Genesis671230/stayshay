import { NextResponse } from "next/server";
import { normalizePhone } from "@stayshay/core";
import { createPresale, createPresaleCheckout, PRESALE_PACKAGES } from "@/lib/presales";
import { stripeEnabled } from "@/lib/stripe";
import { SITE } from "@/lib/seo";
import { currentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

const recent = new Map<string, number[]>();

/** Move-in presale: stores the qualifying answers, then opens a card checkout for the chosen package (or saves a free lead). */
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
  const need = s("need", 40);
  const packageId = PRESALE_PACKAGES.some((p) => p.id === b.packageId) ? (b.packageId as (typeof PRESALE_PACKAGES)[number]["id"]) : "free";
  if (name.length < 2) errors.name = "Your name";
  if (phone.replace(/\D/g, "").length < 9) errors.phone = "A WhatsApp number we can reach";
  if (!need) errors.need = "What are you looking for?";
  if (Object.keys(errors).length) return NextResponse.json({ ok: false, errors }, { status: 422 });

  const u = await currentUser().catch(() => null);
  const email = s("email", 200).toLowerCase();
  const tried = Array.isArray(b.tried) ? (b.tried as unknown[]).filter((x): x is string => typeof x === "string").map((x) => x.slice(0, 40)).slice(0, 8) : [];
  const rec = await createPresale({
    packageId,
    name,
    phone,
    email: /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email) ? email : (u?.email ?? null),
    situation: s("situation", 60),
    need,
    area: s("area", 80),
    budget: Number(b.budget) > 0 ? Math.round(Number(b.budget)) : null,
    moveIn: /^\d{4}-\d{2}-\d{2}$/.test(s("moveIn", 10)) ? s("moveIn", 10) : "",
    tried,
    worry: s("worry", 60),
    note: s("note", 400),
    page: s("page", 160) || "/move-in",
    userId: u?.id ?? null,
  });

  let payUrl: string | null = null;
  if (packageId !== "free" && stripeEnabled()) {
    const origin = new URL(req.url).origin.includes("localhost") ? new URL(req.url).origin : SITE;
    payUrl = (await createPresaleCheckout(rec.id, origin).catch((e) => (console.error("[presale] checkout", e), null)))?.checkoutUrl ?? null;
  }
  return NextResponse.json({ ok: true, id: rec.id, payUrl });
}
