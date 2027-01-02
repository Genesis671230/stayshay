import { NextResponse } from "next/server";
import { normalizePhone } from "@stayshay/core";
import { addAgency, publicUrl, readAgencies } from "@/lib/agencies";
import { SITE } from "@/lib/seo";
import { esc, notify } from "@/lib/telegram";

const hits = new Map<string, number[]>();

/** An agency asks to list with us (/agencies). Saved as pending: nothing is read or shown until the team says yes. */
export async function POST(req: Request) {
  const ip = req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "?";
  const recent = (hits.get(ip) ?? []).filter((t) => Date.now() - t < 3_600_000);
  if (recent.length >= 4) return NextResponse.json({ ok: false, errors: { phone: "Too many tries. Please message us on WhatsApp." } }, { status: 429 });
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  if (b.website) return NextResponse.json({ ok: true }); // honeypot
  const str = (k: string, n: number) => String(b[k] ?? "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n);
  const errors: Record<string, string> = {};
  const name = str("name", 80);
  const contact = str("contact", 60);
  const phone = normalizePhone(str("phone", 24));
  const feedUrl = str("feedUrl", 500);
  if (name.length < 2) errors.name = "Your agency name";
  if (contact.length < 2) errors.contact = "Your name";
  if (!phone) errors.phone = "Enter a valid WhatsApp number";
  if (feedUrl) await publicUrl(feedUrl).catch(() => (errors.feedUrl = "This link does not open. Leave it empty if you are not sure."));
  if (Object.keys(errors).length) return NextResponse.json({ ok: false, errors }, { status: 422 });
  hits.set(ip, [...recent, Date.now()]);
  if (hits.size > 5000) hits.clear();
  if ((await readAgencies()).some((a) => a.phone.replace(/\D/g, "") === phone!.replace(/\D/g, ""))) return NextResponse.json({ ok: true });
  const a = await addAgency({ name, contact, phone: phone!, areas: str("areas", 200) || undefined, homes: Math.min(9999, Math.max(0, Math.round(Number(b.homes) || 0))) || undefined, feedUrl: feedUrl || undefined, status: "pending" });
  notify(`🏢 <b>New agency: ${esc(name)}</b>\n${esc(contact)} · +${esc(phone!.replace(/\D/g, ""))}\n${a.homes ? `${a.homes} homes · ` : ""}${esc(a.areas ?? "")}${feedUrl ? "\nSent an XML link" : ""}`, { urgent: true, buttons: [[{ text: "WhatsApp them", url: `https://wa.me/${phone!.replace(/\D/g, "")}` }, { text: "Open agencies", url: `${SITE}/admin/agencies` }]] });
  return NextResponse.json({ ok: true });
}
