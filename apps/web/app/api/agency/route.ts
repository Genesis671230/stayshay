import { NextResponse } from "next/server";
import { agencyHomes, agencyTokenOk, patchOverrides, readAgencies } from "@/lib/agencies";
import type { Listing } from "@stayshay/core";
import { updateJson } from "@/lib/store";
import { SITE } from "@/lib/seo";
import { esc, notify } from "@/lib/telegram";

/** One tap from an agency's private page: free, taken, or a new monthly price. Live at once for homes the team approved. */
export async function POST(req: Request) {
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const id = String(b.agency ?? "");
  if (!agencyTokenOk(id, String(b.t ?? ""))) return NextResponse.json({ ok: false, error: "This link has expired." }, { status: 401 });
  const agency = (await readAgencies()).find((a) => a.id.toLowerCase() === id.toLowerCase());
  if (!agency || agency.status !== "live") return NextResponse.json({ ok: false, error: "This account is paused. Message us on WhatsApp." }, { status: 403 });
  const home = (await agencyHomes(agency)).find((l) => l.id === String(b.listing ?? ""));
  if (!home) return NextResponse.json({ ok: false, error: "Home not found." }, { status: 404 });
  const shown = home.status ?? "live";
  // A home still being checked, or one the team hid, never goes public from here.
  if (!["live", "rented", "reserved"].includes(shown)) return NextResponse.json({ ok: false, error: "We are still checking this home." }, { status: 409 });
  const now = new Date().toISOString();
  let note = "";
  if (b.action === "free") {
    await patchOverrides(new Map([[home.id, { status: "live", confirmedAt: now, feedWas: null }]]));
    note = "free";
  } else if (b.action === "taken") {
    await patchOverrides(new Map([[home.id, { status: "rented", confirmedAt: now, feedWas: null }]]));
    note = "taken";
  } else if (b.action === "price") {
    const p = Math.round(Number(b.price));
    if (!(p >= 200 && p <= 100_000)) return NextResponse.json({ ok: false, error: "Enter the rent for one month." }, { status: 422 });
    if (p < home.priceAed * 0.4 || p > home.priceAed * 2.5) return NextResponse.json({ ok: false, error: "That is a big change. Please message us so we can check it." }, { status: 422 });
    await patchOverrides(new Map([[home.id, { priceAed: p, confirmedAt: now }]]));
    // The text from their file names the old yearly rent: take that line out so the page shows one price.
    if (home.feedRef)
      await updateJson<Listing[]>("listings.json", [], (all) =>
        all.map((l) => { const lines = (l.descriptionLines ?? []).filter((x) => !/^AED [\d,]+ a year, /.test(x)); return l.id === home.id ? { ...l, description: lines.join("\n"), descriptionLines: lines } : l; }),
      );
    note = `AED ${home.priceAed} → ${p}`;
  } else return NextResponse.json({ ok: false }, { status: 400 });
  notify(`🏢 <b>${esc(agency.name)}</b>\n${esc(home.id)} · ${esc(home.title)}\n${esc(note)}`, { buttons: [[{ text: "See it", url: `${SITE}/listing/${home.id.toLowerCase()}` }]] });
  return NextResponse.json({ ok: true });
}
