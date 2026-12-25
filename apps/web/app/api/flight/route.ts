import { NextResponse } from "next/server";
import { airportByCode, flightNumber, uaeDay } from "@/lib/flight-format";
import { FlightError, arrivals, flightStatus } from "@/lib/flights";

export const dynamic = "force-dynamic";

const hits = new Map<string, number[]>();
/** 20 lookups per visitor in 10 minutes: every new one costs a paid call. */
function limited(ip: string) {
  if (hits.size > 5000) hits.clear();
  const recent = (hits.get(ip) ?? []).filter((t) => Date.now() - t < 600_000);
  recent.push(Date.now());
  hits.set(ip, recent);
  return recent.length > 20;
}

/** ?number=EK203&date=2026-12-26 → that flight. ?airport=DXB → its next arrivals. */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const reply = (body: object, status = 200) => NextResponse.json(body, { status, headers: { "cache-control": "no-store" } });
  if (limited(req.headers.get("cf-connecting-ip") || req.headers.get("x-real-ip") || "local")) return reply({ ok: false, error: "slow" }, 429);
  try {
    if (q.has("airport")) {
      const a = airportByCode(q.get("airport") ?? "");
      return a ? reply({ ok: true, arrivals: await arrivals(a.code) }) : reply({ ok: false, error: "airport" }, 422);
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
