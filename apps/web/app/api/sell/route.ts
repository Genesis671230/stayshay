import { NextResponse } from "next/server";
import { normalizePhone } from "@stayshay/core";
import { addLead } from "@/lib/store";
import { currentUser } from "@/lib/auth";
import { estimate, type ValuationInput } from "@/lib/valuation";

const TYPES = ["Apartment", "Villa", "Townhouse"] as const;

function parse(b: Record<string, unknown>): ValuationInput | null {
  const type = TYPES.find((t) => t === b.type);
  const area = typeof b.area === "string" ? b.area.trim().slice(0, 80) : "";
  const beds = Math.max(0, Math.min(10, Math.round(Number(b.beds))));
  const sqft = Math.round(Number(b.sqft));
  if (!type || !area || !Number.isFinite(beds) || !(sqft >= 150 && sqft <= 50_000)) return null;
  return { type, area, beds, sqft };
}

/**
 * POST { type, area, beds, sqft } → price estimate.
 * POST { ..., name, phone, goal, note } → also saves a "seller" lead for the team (free valuation / listing).
 */
export async function POST(req: Request) {
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const input = parse(b);
  if (!input) return NextResponse.json({ ok: false, error: "details" }, { status: 422 });
  const est = await estimate(input);
  if (b.phone !== undefined) {
    const phone = normalizePhone(String(b.phone ?? ""));
    const name = String(b.name ?? "").trim().slice(0, 80);
    if (!phone || !name) return NextResponse.json({ ok: false, error: "contact" }, { status: 422 });
    const goal = ["sell", "rent", "value"].includes(String(b.goal)) ? String(b.goal) : "sell";
    const u = await currentUser();
    await addLead(
      "seller",
      { name, phone, goal, ...input, estimate: est ? `${est.low}-${est.high}` : null, note: String(b.note ?? "").slice(0, 500) },
      { ...(u && { userId: u.id, email: u.email }) },
    );
  }
  return NextResponse.json({ ok: true, estimate: est });
}
