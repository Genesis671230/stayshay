import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { denyUnlessAdmin } from "@/lib/admin-guard";
import { setSiteCity, siteCity } from "@/lib/city";
import { isCity } from "@/lib/city-data";

export const dynamic = "force-dynamic";

/** The city the whole site starts in. Every page is rebuilt with the new name on its next visit. */
export async function POST(req: Request) {
  const no = await denyUnlessAdmin();
  if (no) return no;
  const { city } = (await req.json().catch(() => ({}))) as { city?: unknown };
  if (!isCity(city)) return NextResponse.json({ ok: false, error: "Pick a city from the list" }, { status: 400 });
  await setSiteCity(city);
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true, city: await siteCity() });
}
