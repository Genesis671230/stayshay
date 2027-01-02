import { NextResponse } from "next/server";
import { normalizePhone } from "@stayshay/core";
import { denyUnlessAdmin } from "@/lib/admin-guard";
import { addAgency, publicUrl, readAgencies, syncAgency, updateAgency } from "@/lib/agencies";
import type { Agency, AgencyStatus } from "@/lib/agency-data";

/** Admin: add an agency by hand, say yes, pause, set its file link or the deal, and read its file now. */
export async function POST(req: Request) {
  const no = await denyUnlessAdmin();
  if (no) return no;
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const str = (k: string, n = 200) => (typeof b[k] === "string" ? (b[k] as string).trim().slice(0, n) : undefined);
  const feedUrl = str("feedUrl", 500);
  if (feedUrl && !(await publicUrl(feedUrl).catch(() => null))) return NextResponse.json({ ok: false, error: "This file link does not open." }, { status: 422 });
  if (b.action === "add") {
    const phone = normalizePhone(str("phone", 24) ?? "");
    const name = str("name", 80);
    if (!name || !phone) return NextResponse.json({ ok: false, error: "Name and WhatsApp number, please." }, { status: 422 });
    if ((await readAgencies()).some((a) => a.phone.replace(/\D/g, "") === phone.replace(/\D/g, ""))) return NextResponse.json({ ok: false, error: "This number is already here." }, { status: 409 });
    await addAgency({ name, phone, contact: str("contact", 60) || name, deal: str("deal"), feedUrl: feedUrl || undefined, status: "live" });
    return NextResponse.json({ ok: true });
  }
  const a = (await readAgencies()).find((x) => x.id === b.id);
  if (!a) return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
  if (b.action === "sync") {
    if (a.status !== "live") return NextResponse.json({ ok: false, error: "Set it live first." }, { status: 409 });
    return NextResponse.json({ ok: true, result: await syncAgency(a) });
  }
  const patch: Partial<Agency> = {};
  if (["pending", "live", "paused"].includes(String(b.status))) patch.status = b.status as AgencyStatus;
  if (str("deal") !== undefined) patch.deal = str("deal");
  if (feedUrl !== undefined) Object.assign(patch, { feedUrl: feedUrl || undefined, lastOk: undefined });
  await updateAgency(a.id, patch);
  return NextResponse.json({ ok: true });
}
