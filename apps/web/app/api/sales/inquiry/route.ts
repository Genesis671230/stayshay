import { NextResponse } from "next/server";
import { addLead } from "@/lib/store";
import { currentUser } from "@/lib/auth";
import { adminAllowed } from "@/lib/admin-guard";
import { bumpSaleStat, getSaleWithAgent } from "@/lib/sales";

/**
 * A buyer asks about a home for sale. The lead comes to Stayshay (admin inbox + Telegram); the team forwards it to
 * the listing agent named in `forwardTo`, which only admins see.
 */
const hits = new Map<string, number[]>();
export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "?";
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 30 * 60_000);
  if (recent.length >= 6) return NextResponse.json({ ok: false, error: "slow_down" }, { status: 429 });
  hits.set(ip, [...recent, now]);
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const s = (k: string, n = 80) => (typeof b[k] === "string" ? (b[k] as string).trim().slice(0, n) : "");
  if (s("website")) return NextResponse.json({ ok: true });
  const found = await getSaleWithAgent(s("id", 20));
  if (!found || (found.admin?.visibility === "private" && !(await adminAllowed()))) return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });
  const errors: Record<string, string> = {};
  const name = s("name");
  const digits = s("phone", 24).replace(/\D/g, "");
  const phone = digits.startsWith("05") && digits.length === 10 ? `971${digits.slice(1)}` : digits;
  const email = s("email", 200).toLowerCase();
  if (name.length < 2) errors.name = "Your name";
  if (phone.length < 9 || phone.length > 15) errors.phone = "WhatsApp number with country code";
  if (email && !/^\S+@\S+\.\S+$/.test(email)) errors.email = "Check your email";
  if (Object.keys(errors).length) return NextResponse.json({ ok: false, errors }, { status: 422 });
  const { item } = found;
  const a = item.agent;
  const u = await currentUser().catch(() => null);
  await addLead(
    "sale",
    {
      name,
      phone,
      ...(email && { email }),
      intent: s("intent", 20),
      when: s("when", 30),
      message: s("message", 600),
      item: `${item.title} · ${item.price ? `AED ${item.price.toLocaleString("en-US")}` : "price on request"}`,
      itemId: item.id,
      status: item.status === "ready" ? "Ready" : "Off-plan",
      forwardTo: a ? `${a.name} (${a.agency ?? "agency"}${a.brn ? `, BRN ${a.brn}` : ""}) ${a.mobile ?? a.whatsapp ?? a.phone ?? ""}${a.email ? ` ${a.email}` : ""}` : item.developer ? `Developer: ${item.developer}` : "",
      sourceUrl: item.sourceUrl,
    },
    { email: email || u?.email || null, userId: u?.id ?? null, listingId: item.id, listingTitle: item.title },
  );
  await bumpSaleStat(item.id, "leads").catch(() => {});
  return NextResponse.json({ ok: true });
}
