import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { revalidatePath } from "next/cache";
import sharp from "sharp";
import { UPLOAD_DIR, readJson, updateJson } from "./store";
import { hasPerson, supplierLine, supplierTitle, type PublicSupplier, type Supplier, type SupplierInput, type SupplierKind } from "./supplier-data";

/** Cars, drivers and care professionals (suppliers.json). Nothing here is public until the team sets it live. */
const FILE = "suppliers.json";
export const MAX_SUPPLIER_PHOTOS = 8;
export const readSuppliers = () => readJson<Supplier[]>(FILE, []);

export async function saveSupplierPhotos(id: string, files: File[]): Promise<string[]> {
  const ok = files.filter((f) => f.size > 0 && f.size <= 12 * 1024 * 1024 && /^image\//.test(f.type)).slice(0, MAX_SUPPLIER_PHOTOS);
  if (!ok.length) return [];
  await mkdir(join(UPLOAD_DIR, id), { recursive: true });
  const out: string[] = [];
  for (const f of ok) {
    try {
      // Turned the right way up, made smaller, and stripped of hidden data such as where it was taken.
      const jpg = await sharp(Buffer.from(await f.arrayBuffer())).rotate().resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true }).jpeg({ quality: 80, mozjpeg: true }).toBuffer();
      const name = `${randomUUID().slice(0, 12)}.jpg`;
      await writeFile(join(UPLOAD_DIR, id, name), jpg);
      out.push(`/api/media/${id}/${name}`);
    } catch {
      /* not a readable image: skip it */
    }
  }
  return out;
}

export const newSupplierId = (kind: SupplierKind) => `${kind === "ride" ? "V" : "C"}${randomUUID().replace(/-/g, "").slice(0, 7).toUpperCase()}`;

export async function addSupplier(id: string, v: SupplierInput, extra: Pick<Supplier, "photos" | "source" | "status"> & Partial<Supplier>): Promise<Supplier> {
  const now = new Date().toISOString();
  const rec: Supplier = { ...v, ...extra, id, createdAt: now, updatedAt: now };
  await updateJson<Supplier[]>(FILE, [], (all) => [rec, ...all]);
  refresh();
  return rec;
}

export async function updateSupplier(id: string, fn: (s: Supplier) => Supplier): Promise<Supplier | null> {
  let found: Supplier | null = null;
  await updateJson<Supplier[]>(FILE, [], (all) => all.map((s) => (s.id === id ? (found = { ...fn(s), id, createdAt: s.createdAt, updatedAt: new Date().toISOString() }) : s)));
  refresh();
  return found;
}

/** Pages that show live cars and professionals are built ahead of time: rebuild them on the next visit. */
function refresh() {
  try {
    revalidatePath("/rides");
    revalidatePath("/services/[slug]", "page");
  } catch {
    /* outside a request */
  }
}

/** The live ones, without anything private. `job` keeps those who do that job. */
export async function liveSuppliers(kind: SupplierKind, job?: string): Promise<PublicSupplier[]> {
  return (await readSuppliers())
    .filter((s) => s.status === "live" && s.kind === kind && (!job || s.jobs.includes(job)))
    .slice(0, 12)
    .map((s) => ({ id: s.id, kind: s.kind, title: supplierTitle(s), line: supplierLine(s), photo: s.photos[0] ?? null, jobs: s.jobs }));
}

/** Live drivers, for handing a ride to someone in Admin → Rides. */
export async function liveDrivers(): Promise<{ name: string; phone: string; label: string }[]> {
  return (await readSuppliers()).filter((s) => s.status === "live" && s.kind === "ride" && hasPerson(s)).map((s) => ({ name: s.person?.name || s.name, phone: s.phone, label: supplierTitle(s) }));
}
