import { NextResponse } from "next/server";
import { activeSponsors, readSponsors } from "@/lib/events";

export const dynamic = "force-dynamic";

/** Live sponsor cards for the rail and phone strips. Price stays private. */
export async function GET() {
  const list = activeSponsors(await readSponsors()).map(({ priceAed: _p, ...s }) => s);
  return NextResponse.json({ sponsors: list }, { headers: { "cache-control": "public, max-age=300" } });
}
