import { NextResponse } from "next/server";
import { airportByCode, flightNumber, uaeDay } from "@/lib/flight-format";
import { FlightError, board, flightStatus } from "@/lib/flights";

export const dynamic = "force-dynamic";

const hits = new Map<string, number[]>();
/** Per visitor in 10 minutes: 20 searches (each new one costs a call) or 80 looks at the shared boards. */
function limited(ip: string, max: number) {
  if (hits.size > 5000) hits.clear();
  const recent = (hits.get(ip) ?? []).filter((t) => Date.now() - t < 600_000);
  recent.push(Date.now());
  hits.set(ip, recent);
  return recent.length > max;
}

/** ?number=EK203&date=2026-12-26 → that flight. ?airport=DXB&dir=departures → every flight on that board. */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const reply = (body: object, status = 200) => NextResponse.json(body, { status, headers: { "cache-control": "no-store" } });
  const ip = req.headers.get("cf-connecting-ip") || req.headers.get("x-real-ip") || "local";
  if (q.has("airport") ? limited(`b${ip}`, 80) : limited(ip, 20)) return reply({ ok: false, error: "slow" }, 429);
  try {
    if (q.has("airport")) {
      const a = airportByCode(q.get("airport") ?? "");
      if (!a) return reply({ ok: false, error: "airport" }, 422);
      const b = await board(a.code);
      const leaving = q.get("dir") === "departures";
      const since = new Date(Date.now() + 3.5 * 3_600_000).toISOString().slice(0, 16).replace("T", " ");
      return reply({ ok: true, at: b.at, until: b.until, rows: (leaving ? b.departures : b.arrivals).filter((f) => ((leaving ? f.from : f.to).latest ?? "") >= since) });
    }
    const number = flightNumber(q.get("number"));
    const date = q.get("date") || uaeDay();
    if (!number) return reply({ ok: false, error: "number" }, 422);
    // Beyond this the provider has no timetable worth paying for.
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < uaeDay(-3) || date > uaeDay(300)) return reply({ ok: false, error: "date" }, 422);
    return reply({ ok: true, flights: await flightStatus(number, date) });
  } catch (e) {
    if (e instanceof FlightError) return reply({ ok: false, error: e.code }, 503);
    console.error("[flights]", e);
    return reply({ ok: false, error: "busy" }, 503);
  }
}
