import { NextResponse } from "next/server";
import { isBot } from "@/lib/live";
import { bumpSaleStat, readSaleItems, type SaleEvent } from "@/lib/sales";

const KINDS: SaleEvent[] = ["views", "whatsapp", "call", "email", "costs"];
const recent = new Map<string, number[]>();

/** Counts views and contact clicks per sale item for /admin/sales. Always 204. */
export async function POST(req: Request) {
  const done = new NextResponse(null, { status: 204 });
  if (isBot(req.headers.get("user-agent") ?? "")) return done;
  const ip = req.headers.get("x-real-ip") || req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "?";
  const now = Date.now();
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < 60_000);
  if (hits.length > 30) return done;
  recent.set(ip, [...hits, now]);
  if (recent.size > 20000) recent.clear();
  const b = (await req.json().catch(() => ({}))) as { id?: string; k?: string };
  if (typeof b.id !== "string" || !KINDS.includes(b.k as SaleEvent)) return done;
  const { items } = await readSaleItems();
  if (items.some((x) => x.id === b.id)) await bumpSaleStat(b.id, b.k as SaleEvent).catch(() => {});
  return done;
}
