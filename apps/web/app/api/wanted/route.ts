import { NextResponse } from "next/server";
import { fitsHome, type ListingType } from "@stayshay/core";
import { getWanted } from "@/lib/wanted";

export const dynamic = "force-dynamic";

/** How many renters asked for this kind of home in this area. A number only: no names, no phones. */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const all = await getWanted();
  const area = q.get("area") ?? "";
  return NextResponse.json({
    same: all.filter((w) => fitsHome(w, { type: q.get("type") as ListingType, areaSlug: area })).length,
    area: all.filter((w) => w.areaSlugs.includes(area)).length,
  });
}
