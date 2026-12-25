import { NextResponse } from "next/server";
import { normalizePhone } from "@stayshay/core";
import { denyUnlessAdmin } from "@/lib/admin-guard";
import { cleanSupplier, type SupplierStatus } from "@/lib/supplier-data";
import { MAX_SUPPLIER_PHOTOS, addSupplier, newSupplierId, readSuppliers, saveSupplierPhotos, updateSupplier } from "@/lib/suppliers";

export const dynamic = "force-dynamic";
const STATUSES: SupplierStatus[] = ["pending", "live", "hidden", "archived"];

export async function GET() {
  return (await denyUnlessAdmin()) ?? NextResponse.json({ ok: true, suppliers: await readSuppliers() });
}

/** Add one, or save an edit (`id`): multipart with `supplier` (JSON incl. `photos` to keep and `adminNote`) and new `photos`. */
export async function POST(req: Request) {
  const no = await denyUnlessAdmin();
  if (no) return no;
  const form = await req.formData().catch(() => null);
  let raw: Record<string, unknown>;
  try {
    raw = JSON.parse(String(form?.get("supplier") ?? ""));
  } catch {
    return NextResponse.json({ ok: false, error: "Could not read the form" }, { status: 400 });
  }
  const { value, errors } = cleanSupplier(raw);
  const phone = normalizePhone(value.phone);
  if (!phone) errors.phone = "Full WhatsApp number";
  if (Object.keys(errors).length) return NextResponse.json({ ok: false, errors, error: Object.values(errors).join(" ") }, { status: 422 });
  const id = typeof raw.id === "string" && raw.id ? raw.id : null;
  const old = id ? (await readSuppliers()).find((s) => s.id === id) : null;
  if (id && !old) return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
  const useId = id ?? newSupplierId(value.kind);
  const kept = (Array.isArray(raw.photos) ? raw.photos.map(String) : []).filter((p) => old?.photos.includes(p));
  const added = await saveSupplierPhotos(useId, (form?.getAll("photos") ?? []).filter((f): f is File => f instanceof File));
  const photos = [...kept, ...added].slice(0, MAX_SUPPLIER_PHOTOS);
  const adminNote = typeof raw.adminNote === "string" ? raw.adminNote.trim().slice(0, 1000) : "";
  const supplier = id
    ? await updateSupplier(id, (s) => ({ ...value, phone: phone!, photos, adminNote, status: s.status, source: s.source, userId: s.userId, id: s.id, createdAt: s.createdAt, updatedAt: s.updatedAt }))
    : await addSupplier(useId, { ...value, phone: phone! }, { photos, adminNote, source: "admin", status: "pending" });
  return NextResponse.json({ ok: true, supplier });
}

/** Approve, hide, archive or bring back. Archived ones are kept, never erased. */
export async function PATCH(req: Request) {
  const no = await denyUnlessAdmin();
  if (no) return no;
  const b = (await req.json().catch(() => ({}))) as { id?: string; status?: SupplierStatus };
  if (!b.id || !b.status || !STATUSES.includes(b.status)) return NextResponse.json({ ok: false, error: "Nothing to change" }, { status: 400 });
  const supplier = await updateSupplier(b.id, (s) => ({ ...s, status: b.status! }));
  return supplier ? NextResponse.json({ ok: true, supplier }) : NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
}
