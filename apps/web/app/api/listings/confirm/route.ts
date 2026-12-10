import { NextResponse } from "next/server";
import { getListingsForAdmin, setOverride } from "@/lib/store";
import { confirmTokenOk } from "@/lib/confirm-link";
import { esc, notify } from "@/lib/telegram";
import { SITE } from "@/lib/seo";

/** Form POST from /still-available/[id]: the lister says it's still available, or that it's taken (hidden from renters). */
export async function POST(req: Request) {
  const f = await req.formData().catch(() => null);
  const id = String(f?.get("id") ?? "");
  const t = String(f?.get("t") ?? "");
  const answer = String(f?.get("answer") ?? "");
  if (!id || !confirmTokenOk(id, t) || !["yes", "taken"].includes(answer)) return NextResponse.json({ ok: false }, { status: 400 });
  const listing = (await getListingsForAdmin()).find((l) => l.id.toLowerCase() === id.toLowerCase());
  if (!listing) return NextResponse.json({ ok: false }, { status: 404 });
  const now = new Date().toISOString();
  if (answer === "yes") await setOverride(listing.id, { confirmedAt: now });
  else {
    await setOverride(listing.id, { status: "rented", confirmedAt: now });
    notify(`🔒 <b>Lister marked it taken</b>\n${esc(listing.id)} · ${esc(listing.title)}\nHidden from renters.`, { buttons: [[{ text: "Open admin", url: `${SITE}/admin` }]] });
  }
  return NextResponse.redirect(new URL(`/still-available/${listing.id.toLowerCase()}?t=${encodeURIComponent(t)}&done=${answer}`, SITE), 303);
}
