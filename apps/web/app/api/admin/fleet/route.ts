import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { adminAllowed } from "@/lib/admin-guard";
import { readFleet, removeVehicle, saveVehicle } from "@/lib/fleet";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await adminAllowed())) return NextResponse.json({ error: "Not allowed" }, { status: 401 });
  return NextResponse.json({ fleet: await readFleet() });
}

/** Save one car ({ vehicle, prevKey }) or remove one ({ remove }). Ride pages refresh right away. */
export async function POST(req: Request) {
  if (!(await adminAllowed())) return NextResponse.json({ error: "Not allowed" }, { status: 401 });
  const b = (await req.json().catch(() => null)) as { remove?: string; vehicle?: Record<string, unknown>; prevKey?: string } | null;
  try {
    const fleet = b?.remove ? await removeVehicle(String(b.remove)) : b?.vehicle ? await saveVehicle(b.vehicle, b.prevKey) : null;
    if (!fleet) return NextResponse.json({ error: "Nothing to save" }, { status: 400 });
    revalidatePath("/rides", "layout");
    return NextResponse.json({ fleet });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
