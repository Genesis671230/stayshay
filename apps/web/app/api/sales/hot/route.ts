import { NextResponse } from "next/server";
import { adminAllowed } from "@/lib/admin-guard";
import { hotSale } from "@/lib/sales";

export const dynamic = "force-dynamic";

/** The featured "hot" home for the header badge (admins also get private ones, to preview). */
export async function GET() {
  const preview = await adminAllowed().catch(() => false);
  const x = await hotSale({ preview });
  if (!x) return NextResponse.json({ hot: null });
  return NextResponse.json({
    hot: { id: x.id, title: x.title, area: x.area, price: x.price, label: x.hotLabel, spotsLeft: x.spotsLeft, endsAt: x.endsAt, offer: x.offer, photo: x.photos[0] ?? null, preview: !x.isPublic },
  });
}
