import { NextResponse } from "next/server";
import { AREA_BY_SLUG, checkContact, validateLead } from "@stayshay/core";
import { addBoardPost, readBoard } from "@/lib/board";
import { addLead } from "@/lib/store";
import { SITE } from "@/lib/seo";
import { getWanted } from "@/lib/wanted";
import { esc, notify, type Button } from "@/lib/telegram";

export const dynamic = "force-dynamic";
const recent = new Map<string, number[]>();
const bad = (errors: Record<string, string>, status = 422) => NextResponse.json({ ok: false, errors }, { status });

/** { kind: "post" | "reply" | "connect" }. Posts and answers wait for approval; "connect" only tells the team, who ask both people first. */
export async function POST(req: Request) {
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  if (b.website) return NextResponse.json({ ok: true }); // a bot filled the hidden field
  const ip = req.headers.get("cf-connecting-ip") || req.headers.get("x-real-ip") || "";
  const now = Date.now();
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < 600_000);
  if (hits.length >= 6) return bad({ form: "That is a lot of messages. Please wait a few minutes." }, 429);

  const kind = (["post", "reply", "connect"] as const).find((k) => k === b.kind);
  const text = String(b.text ?? "").trim().slice(0, 400);
  const name = String(b.name ?? "").trim().slice(0, 60);
  const phone = String(b.phone ?? "").trim();
  if (!kind) return bad({ form: "Something went wrong. Please try again." });
  if (kind !== "connect" && text.length < 10) return bad({ text: "Write a few more words." });
  if (text && checkContact(text).blocked) return bad({ text: "Please take out phone numbers, links and handles. We introduce people ourselves." });
  if (name.length < 2 || checkContact(name).blocked) return bad({ name: "Your first name, please." });
  if (!/^\+\d{8,15}$/.test(phone)) return bad({ phone: "Check your WhatsApp number." });

  const chat = (label: string, p: string): Button => ({ text: label, url: `https://wa.me/${p.replace(/\D/g, "")}` });
  const approve = (id: string): Button[] => [{ text: "Show on site", data: `bdok:${id}` }, { text: "Hide", data: `bdno:${id}` }];
  const count = () => {
    hits.push(now);
    recent.set(ip, hits);
    if (recent.size > 5000) recent.clear();
  };

  if (kind === "post") {
    const areaSlug = String(b.areaSlug ?? "");
    const area = AREA_BY_SLUG.get(areaSlug);
    if (!area) return bad({ areaSlug: "Pick an area." });
    const check = validateLead({ kind: "tenant", types: [b.type], areaSlugs: [areaSlug], budget: Number(b.budget), moveIn: b.moveIn, household: b.household, name, phone });
    if (!check.ok || !check.value || check.value.kind !== "tenant") return bad(check.errors as Record<string, string>);
    count();
    const v = check.value;
    const others = (await getWanted()).filter((w) => w.areaSlugs.includes(areaSlug)).length;
    const post = await addBoardPost({ parentId: null, name, phone, text, areaSlug, type: v.types[0], budget: v.budget, moveIn: v.moveIn, household: v.household });
    await addLead("tenant", { ...(v as unknown as Record<string, unknown>), name: v.name, phone: v.phone, message: text, page: "/wanted" });
    notify(`🗣 <b>Renters' board: new message</b> · ${esc(area.name)}\n${esc(post.name)}: ${esc(text)}\n\nNot public until you tap Show.`, { urgent: true, buttons: [approve(post.id), [chat("WhatsApp them", phone)]] });
    return NextResponse.json({ ok: true, others });
  }

  const parent = (await readBoard()).find((p) => p.id === b.parentId && !p.parentId && p.status === "live");
  if (!parent) return bad({ form: "That message is no longer here." }, 404);
  count();
  if (kind === "reply") {
    const post = await addBoardPost({ parentId: parent.id, name, phone, text, areaSlug: parent.areaSlug });
    notify(`💬 <b>Renters' board: answer</b> to ${esc(parent.name)}\n"${esc(parent.text.slice(0, 120))}"\n\n${esc(post.name)}: ${esc(text)}\n\nNot public until you tap Show.`, { urgent: true, buttons: [approve(post.id), [chat(`WhatsApp ${post.name}`, phone), chat(`WhatsApp ${parent.name}`, parent.phone)]] });
  } else {
    notify(`🤝 <b>Introduce two renters</b> · ${esc(AREA_BY_SLUG.get(parent.areaSlug)?.name ?? "")}\n${esc(name)} wants to meet ${esc(parent.name)}${text ? `\n"${esc(text)}"` : ""}\n\nAsk ${esc(parent.name)} first, then introduce them.\n${SITE}/wanted?area=${parent.areaSlug}`, { urgent: true, buttons: [[chat(`Ask ${parent.name}`, parent.phone), chat(`WhatsApp ${name.split(" ")[0]}`, phone)]] });
  }
  return NextResponse.json({ ok: true });
}
