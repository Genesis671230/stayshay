import { NextResponse } from "next/server";
import { normalizePhone } from "@stayshay/core";
import { currentUser } from "@/lib/auth";
import { addLead } from "@/lib/store";
import { cleanSupplier, hasCar, jobName, supplierTitle } from "@/lib/supplier-data";
import { addSupplier, newSupplierId, saveSupplierPhotos } from "@/lib/suppliers";

/**
 * Someone lists a car, a driver or care at home (/list). multipart/form-data: `supplier` (JSON) and up to 8 `photos`.
 * Saved as "pending": the team approves it in Admin → Cars, drivers & care before anyone sees it.
 */
const hits = new Map<string, number[]>();

export async function POST(req: Request) {
  const ip = req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "?";
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60 * 60_000);
  if (recent.length >= 8) return NextResponse.json({ ok: false, error: "Too many listings from this connection. Try again in an hour." }, { status: 429 });
  const form = await req.formData().catch(() => null);
  let raw: Record<string, unknown>;
  try {
    raw = JSON.parse(String(form?.get("supplier") ?? ""));
  } catch {
    return NextResponse.json({ ok: false, error: "We couldn't read that. Please try again." }, { status: 400 });
  }
  if (raw.website) return NextResponse.json({ ok: true, id: "ok" }); // honeypot
  const { value, errors } = cleanSupplier(raw);
  const phone = normalizePhone(value.phone);
  if (!phone) errors.phone = "Enter your full WhatsApp number.";
  const files = (form?.getAll("photos") ?? []).filter((f): f is File => f instanceof File);
  if (hasCar(value) && !files.length) errors.photos = "Add at least one photo of the car.";
  if (Object.keys(errors).length) return NextResponse.json({ ok: false, errors }, { status: 422 });
  hits.set(ip, [...recent, now]);
  if (hits.size > 20000) hits.clear();

  const id = newSupplierId(value.kind);
  const photos = await saveSupplierPhotos(id, files);
  if (hasCar(value) && !photos.length) return NextResponse.json({ ok: false, errors: { photos: "We couldn't open that photo. Try another one." } }, { status: 422 });
  const user = await currentUser().catch(() => null);
  const s = await addSupplier(id, { ...value, phone: phone! }, { photos, source: "web", status: "pending", userId: user?.id ?? null });
  await addLead(
    "supplier",
    { name: s.name, phone: s.phone, supplier: id, offer: s.kind === "care" ? "care at home" : s.offer, what: supplierTitle(s), jobs: s.jobs.map((j) => jobName(s.kind, j)), city: s.city, areas: s.areas, photos: photos.length },
    { userId: user?.id ?? null, email: s.email || user?.email || null },
  );
  return NextResponse.json({ ok: true, id });
}
