import { NextResponse } from "next/server";
import { adminAllowed } from "@/lib/admin-guard";
import { readSponsors, writeSponsors, type Sponsor } from "@/lib/events";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!(await adminAllowed())) return NextResponse.json({ error: "Not allowed" }, { status: 401 });
  const b = (await req.json().catch(() => null)) as { remove?: string; sponsor?: Partial<Sponsor> } | null;
  let list = await readSponsors();
  if (b?.remove) list = list.filter((s) => s.id !== b.remove);
  else if (b?.sponsor) {
    const s = b.sponsor;
    const str = (v: unknown, n: number) => (typeof v === "string" ? v.trim().slice(0, n) : "");
    const href = str(s.href, 400);
    if (!str(s.name, 60) || !str(s.title, 80) || !/^https:\/\//.test(href) || !/^\d{4}-\d{2}-\d{2}$/.test(str(s.until, 10)))
      return NextResponse.json({ error: "Name, headline, an https link and an end date are needed" }, { status: 400 });
    const photo = str(s.photo, 400);
    const item: Sponsor = {
      id: str(s.id, 40) || `sp_${Date.now().toString(36)}`,
      name: str(s.name, 60),
      title: str(s.title, 80),
      line: str(s.line, 140),
      href,
      photo: /^(\/|https:\/\/)/.test(photo) ? photo : undefined,
      tag: str(s.tag, 40) || undefined,
      until: str(s.until, 10),
      priceAed: Number(s.priceAed) > 0 ? Math.round(Number(s.priceAed)) : undefined,
    };
    list = [item, ...list.filter((x) => x.id !== item.id)];
  }
  await writeSponsors(list);
  return NextResponse.json({ sponsors: list });
}
