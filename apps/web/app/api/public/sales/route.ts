import { NextResponse } from "next/server";
import { SITE } from "@/lib/seo";
import { parseSaleText, searchSales, type SaleQuery } from "@/lib/sales";
import { handoverLabel } from "@/lib/sales-format";

export const dynamic = "force-dynamic";

/** Public JSON search over homes for sale (off-plan and ready) for GPT Actions, Perplexity and other agents. */
export async function GET(req: Request) {
  const u = new URL(req.url);
  const num = (k: string) => (u.searchParams.get(k) ? Number(u.searchParams.get(k)) : undefined);
  const q = u.searchParams.get("q") ?? "";
  const parsed = parseSaleText(q);
  const status = u.searchParams.get("status") as SaleQuery["status"] | null;
  const found = await searchSales({ ...parsed, ...(status && { status }), ...(num("beds") !== undefined && { beds: num("beds") }), ...(num("max_price") && { maxPrice: num("max_price") }), ...(num("min_price") && { minPrice: num("min_price") }), area: u.searchParams.get("area") ?? undefined, limit: num("limit") ?? 10 });
  return NextResponse.json(
    {
      results: found.map((x) => ({
        id: x.id,
        title: x.title,
        kind: x.kind,
        status: x.status === "ready" ? "ready" : "off-plan",
        developer: x.developer,
        area: x.area,
        community: x.community,
        price_aed: x.price,
        bedrooms: x.kind === "unit" ? x.beds : x.bedOptions,
        sqft: x.sqft,
        handover: handoverLabel(x.handover),
        payment_plan: x.paymentPlan,
        hot: x.hot ? { label: x.hotLabel, units_left: x.spotsLeft, ends_at: x.endsAt, offer: x.offer } : null,
        photo: x.photos[0] ?? null,
        url: `${SITE}/buy/${x.id}`,
      })),
      contact: "Ask Stayshay on WhatsApp or the listing page form; buyers pay no fee to Stayshay.",
      all: `${SITE}/buy`,
    },
    { headers: { "cache-control": "public, max-age=300", "access-control-allow-origin": "*" } },
  );
}
