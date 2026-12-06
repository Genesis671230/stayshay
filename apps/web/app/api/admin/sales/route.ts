import { NextResponse } from "next/server";
import { adminAllowed } from "@/lib/admin-guard";
import { readSaleItems, setSaleAdmin, type SaleAdmin } from "@/lib/sales";

/** Admin: publish/unpublish a sale item and set its featuring (hot, spots left, deadline, offer). */
export async function PATCH(req: Request) {
  if (!(await adminAllowed())) return NextResponse.json({ ok: false }, { status: 401 });
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const id = typeof b.id === "string" ? b.id : "";
  const { items } = await readSaleItems();
  if (!items.some((x) => x.id === id)) return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });
  const str = (k: string, n: number) => (typeof b[k] === "string" ? (b[k] as string).trim().slice(0, n) : undefined);
  const patch: Partial<SaleAdmin> = {};
  if (b.visibility === "public" || b.visibility === "private") patch.visibility = b.visibility;
  for (const k of ["permit", "hotLabel", "offer", "note"] as const) {
    const v = str(k, k === "note" ? 500 : 80);
    if (v !== undefined) patch[k] = v;
  }
  if (typeof b.hot === "boolean") patch.hot = b.hot;
  if ("spotsLeft" in b) patch.spotsLeft = typeof b.spotsLeft === "number" && b.spotsLeft >= 0 ? Math.min(Math.round(b.spotsLeft), 9999) : null;
  if ("endsAt" in b) patch.endsAt = typeof b.endsAt === "string" && !Number.isNaN(Date.parse(b.endsAt)) ? new Date(b.endsAt).toISOString() : null;
  if (typeof b.order === "number") patch.order = Math.round(b.order);
  if (patch.visibility === "public") {
    const cur = (await import("@/lib/sales").then((m) => m.readSaleAdmin()))[id];
    if (!(patch.permit ?? cur?.permit)) return NextResponse.json({ ok: false, error: "Add the DLD permit or broker-agreement reference before publishing." }, { status: 422 });
  }
  return NextResponse.json({ ok: true, admin: await setSaleAdmin(id, patch) });
}
