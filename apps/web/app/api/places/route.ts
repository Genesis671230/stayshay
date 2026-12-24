import { NextResponse } from "next/server";
import { nearestPlace, searchPlaces } from "@/lib/geo";

export const dynamic = "force-dynamic";

/** Address search for the ride forms. POST, so what people type never lands in a log of web addresses. */
export async function POST(req: Request) {
  const b = (await req.json().catch(() => null)) as { q?: unknown; lat?: unknown; lng?: unknown; near?: { lat?: unknown; lng?: unknown } } | null;
  if (b?.lat != null && b?.lng != null) {
    const lat = Number(b.lat);
    const lng = Number(b.lng);
    if (!(lat > 22.5 && lat < 26.3 && lng > 51 && lng < 56.6)) return NextResponse.json({ place: null });
    return NextResponse.json({ place: nearestPlace(lat, lng) });
  }
  const near = b?.near && Number.isFinite(Number(b.near.lat)) && Number.isFinite(Number(b.near.lng)) ? { lat: Number(b.near.lat), lng: Number(b.near.lng) } : undefined;
  return NextResponse.json({ places: typeof b?.q === "string" ? searchPlaces(b.q, near) : [] });
}
