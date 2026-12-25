import { airportByCode, flightNumber, type BoardRow, type Flight, type FlightEnd } from "./flight-format";
import { readJson, updateJson } from "./store";

/**
 * Flight status and arrivals from AeroDataBox (sold through API.market). Server only: the key never reaches a browser.
 *   API_MARKET_KEY        the API.market key
 *   FLIGHT_MONTHLY_CALLS  stop here each month (default 4,500, inside the 5,000 of the Pro plan)
 * Answers are cached and shared by all visitors, and calls leave one per second, which is what the plan allows.
 */
const BASE = "https://prod.api.market/api/v1/aedbx/aerodatabox";
const USAGE = "flight-usage.json";
const cap = () => Number(process.env.FLIGHT_MONTHLY_CALLS) || 4500;
export const flightsEnabled = () => !!process.env.API_MARKET_KEY;

export class FlightError extends Error {
  constructor(public code: "off" | "busy") {
    super(code);
  }
}

type Raw = Record<string, unknown>;
type Time = { utc?: string; local?: string } | undefined;
const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim().slice(0, 80) : null);
const local = (t: Time) => t?.local?.replace("T", " ").slice(0, 16) ?? null;
const utc = (t: Time) => (t?.utc ? Date.parse(t.utc.replace(" ", "T").replace(/(\d)$/, "$1Z")) : NaN);

/* ---------- calls ---------- */

let queue: Promise<unknown> = Promise.resolve();
/** One call at a time, at least 1.1 s apart. Someone who would wait more than 8 s is told it is busy instead. */
let waiting = 0;
function spaced<T>(fn: () => Promise<T>): Promise<T> {
  if (waiting >= 7) return Promise.reject(new FlightError("busy"));
  waiting++;
  const run = queue.then(fn);
  queue = run.catch(() => {}).then(() => new Promise((r) => setTimeout(r, 1100))).finally(() => waiting--);
  return run;
}

async function spend(share: number) {
  const month = new Date().toISOString().slice(0, 7);
  let ok = false;
  await updateJson<{ month: string; calls: number }>(USAGE, { month, calls: 0 }, (u) => {
    const calls = u.month === month ? u.calls : 0;
    ok = calls < cap() * share;
    return { month, calls: ok ? calls + 1 : calls };
  });
  if (!ok) throw new FlightError("busy");
}
export const flightUsage = () => readJson<{ month: string; calls: number }>(USAGE, { month: "", calls: 0 });

async function call(path: string, share = 1): Promise<unknown> {
  const key = process.env.API_MARKET_KEY;
  if (!key) throw new FlightError("off");
  return spaced(async () => {
    await spend(share);
    const r = await fetch(BASE + path, { headers: { "x-api-market-key": key, accept: "application/json" }, cache: "no-store", signal: AbortSignal.timeout(12_000) }).catch(() => null);
    if (!r) throw new FlightError("busy");
    if (r.status === 204 || r.status === 404 || r.status === 400) return null;
    if (!r.ok) {
      console.error("[flights] provider answered", r.status);
      throw new FlightError(r.status === 401 || r.status === 403 ? "off" : "busy");
    }
    return r.json().catch(() => null);
  });
}

/** One shared answer per key. Two people asking at once cost one call. */
const cache = new Map<string, { until: number; value: Promise<unknown> }>();
function cached<T>(key: string, load: () => Promise<T>, ttl: (v: T) => number): Promise<T> {
  const hit = cache.get(key);
  if (hit && hit.until > Date.now()) return hit.value as Promise<T>;
  if (cache.size > 2000) cache.clear();
  const value = load();
  const entry = { until: Date.now() + 60_000, value };
  cache.set(key, entry);
  value.then((v) => (entry.until = Date.now() + ttl(v)), () => cache.delete(key));
  return value;
}

/* ---------- reading the answers ---------- */

const STATUS: Record<string, [string, Flight["phase"]]> = {
  Expected: ["Expected", "before"],
  CheckIn: ["Check-in open", "before"],
  Boarding: ["Boarding", "before"],
  GateClosed: ["Gate closed", "before"],
  Delayed: ["Delayed", "before"],
  Departed: ["In the air", "air"],
  EnRoute: ["In the air", "air"],
  Approaching: ["About to land", "air"],
  Arrived: ["Landed", "done"],
  Canceled: ["Cancelled", "off"],
  CanceledUncertain: ["May be cancelled", "off"],
  Diverted: ["Diverted", "off"],
};
const status = (v: unknown) => STATUS[String(v)] ?? (["Scheduled", "before"] as [string, Flight["phase"]]);

/** The best time known. An airport that just repeats the timetable loses to the provider's own prediction. */
function best(m: Raw | undefined): Time {
  const t = m as Record<string, Time> | undefined;
  const revised = t?.revisedTime?.utc && t.revisedTime.utc !== t.scheduledTime?.utc ? t.revisedTime : undefined;
  return t?.runwayTime ?? revised ?? t?.predictedTime ?? t?.revisedTime ?? t?.scheduledTime;
}

function end(m: Raw | undefined): FlightEnd {
  const a = (m?.airport ?? {}) as Raw;
  const planned = local(m?.scheduledTime as Time);
  const latest = local(best(m));
  return {
    code: str(a.iata) ?? str(a.icao) ?? "",
    city: str(a.municipalityName) ?? str(a.shortName) ?? str(a.name) ?? "",
    name: str(a.name) ?? "",
    terminal: str(m?.terminal),
    gate: str(m?.gate),
    belt: str(m?.baggageBelt),
    planned,
    latest: latest ?? planned,
  };
}

export function readFlight(f: Raw): Flight {
  const dep = f.departure as Raw | undefined;
  const arr = f.arrival as Raw | undefined;
  const [label, phase] = status(f.status);
  const [a, b] = [utc(best(dep)), utc(best(arr))];
  const live = [dep, arr].some((m) => Array.isArray(m?.quality) && (m.quality as string[]).includes("Live"));
  return {
    number: str(f.number) ?? "",
    airline: str((f.airline as Raw | undefined)?.name) ?? "",
    status: label,
    phase,
    from: end(dep),
    to: end(arr),
    progress: phase === "air" && b > a ? Math.min(0.97, Math.max(0.03, (Date.now() - a) / (b - a))) : null,
    live,
    updatedAt: str(f.lastUpdatedUtc),
  };
}

/** Flights with this number leaving or landing on the day (one number can fly two legs). Empty when there are none. */
export async function flightStatus(number: string, date: string): Promise<Flight[]> {
  const n = flightNumber(number);
  if (!n || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return [];
  return cached(
    `f:${n}:${date}`,
    async () => {
      const j = await call(`/flights/number/${n}/${date}?withAircraftImage=false&withLocation=false&dateLocalRole=Both`);
      return (Array.isArray(j) ? (j as Raw[]) : []).map(readFlight).filter((f) => f.from.code || f.to.code);
    },
    (v) => (!v.length ? 15 : v.some((f) => f.phase === "air") ? 3 : v.every((f) => f.phase === "done" || f.phase === "off") ? 60 : 10) * 60_000,
  );
}

/** Next arrivals at a UAE airport, from twenty minutes ago to six hours ahead. Boards may use at most half of the monthly calls. */
export async function arrivals(code: string): Promise<BoardRow[]> {
  const a = airportByCode(code);
  if (!a) return [];
  const rows = await cached(
    `b:${a.code}`,
    async () => {
      const at = (h: number) => new Date(Date.now() + (4 + h) * 3_600_000).toISOString().slice(0, 16);
      const j = (await call(`/flights/airports/iata/${a.code}/${at(-1)}/${at(6)}?direction=Arrival&withLeg=true&withCancelled=true&withCodeshared=false&withCargo=false&withPrivate=false`, 0.5)) as { arrivals?: Raw[] } | null;
      return (j?.arrivals ?? [])
        .map((f): BoardRow => {
          const to = end((f.arrival ?? f.movement) as Raw);
          const from = end((f.departure ?? f.movement) as Raw);
          return { number: str(f.number) ?? "", airline: str((f.airline as Raw | undefined)?.name) ?? "", city: from.city, planned: to.planned, latest: to.latest, terminal: to.terminal, status: status(f.status)[0] };
        })
        .filter((r) => r.number && r.planned)
        .sort((x, y) => (x.latest ?? "").localeCompare(y.latest ?? ""));
    },
    () => 20 * 60_000,
  );
  // Filtered on every read, so a shared answer never opens with flights that landed long ago.
  const from = new Date(Date.now() + 4 * 3_600_000 - 20 * 60_000).toISOString().slice(0, 16).replace("T", " ");
  return rows.filter((r) => (r.latest ?? r.planned ?? "") >= from);
}
