import { airportByCode, flightNumber, uaeDay, type Flight, type FlightEnd } from "./flight-format";
import { readJson, updateJson } from "./store";

/**
 * Flight status and arrivals from AeroDataBox (sold through API.market). Server only: the key never reaches a browser.
 *   API_MARKET_KEY        the API.market key
 *   FLIGHT_MONTHLY_CALLS  stop here each month (default 4,500, inside the 5,000 of the Pro plan)
 *   FLIGHT_BOARD_DAILY    airport board refreshes a day (default 35, made for the 400-call trial; 130 suits Pro)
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

type Usage = { month: string; calls: number; day?: string; boards?: number };
/** Airport boards refresh by themselves, so they have their own daily limit and can't use up the searches. */
const boardCap = () => Number(process.env.FLIGHT_BOARD_DAILY) || 35;
async function spend(kind: "search" | "board") {
  const month = new Date().toISOString().slice(0, 7);
  const day = uaeDay();
  let ok = false;
  await updateJson<Usage>(USAGE, { month, calls: 0 }, (u) => {
    const calls = u.month === month ? u.calls : 0;
    const used = u.day === day ? (u.boards ?? 0) : 0;
    ok = calls < cap() && (kind === "search" || used < boardCap());
    return { month, calls: ok ? calls + 1 : calls, day, boards: ok && kind === "board" ? used + 1 : used };
  });
  if (!ok) throw new FlightError("busy");
}
export const flightUsage = () => readJson<Usage>(USAGE, { month: "", calls: 0 });

async function call(path: string, kind: "search" | "board" = "search"): Promise<unknown> {
  const key = process.env.API_MARKET_KEY;
  if (!key) throw new FlightError("off");
  return spaced(async () => {
    await spend(kind);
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
  let [label, phase] = status(f.status);
  // Some airports keep saying "Expected" after take-off. A recorded take-off settles it.
  if (phase === "before" && utc(dep?.runwayTime as Time) < Date.now()) [label, phase] = ["In the air", "air"];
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
    (v) => (!v.length ? 15 : v.some((f) => f.phase === "air") ? 10 : v.every((f) => f.phase === "done" || f.phase === "off") ? 60 : 10) * 60_000,
  );
}

/* ---------- airport boards ---------- */

export interface Board {
  at: number;
  /** Timetable known up to here. */
  until: number;
  arrivals: Flight[];
  departures: Flight[];
}
const HOUR = 3_600_000;
const wall = (ms: number) => new Date(ms + 4 * HOUR).toISOString().slice(0, 16);
const boards = new Map<string, Board>();
const loading = new Map<string, Promise<Board>>();
const fileOf = (code: string) => `flight-board-${code}.json`;

/** One call brings every arrival and departure in a 12-hour window, each with both of its ends. */
async function windowOf(a: { code: string; short: string; name: string }, from: number, to: number) {
  const j = (await call(`/flights/airports/iata/${a.code}/${wall(from)}/${wall(to)}?direction=Both&withLeg=true&withCancelled=true&withCodeshared=false&withCargo=false&withPrivate=false`, "board")) as { arrivals?: Raw[]; departures?: Raw[] } | null;
  const here = { iata: a.code, name: a.name, municipalityName: a.short };
  // The provider leaves out the airport that was asked about.
  const read = (rows: Raw[] | undefined, side: "arrival" | "departure") =>
    (rows ?? []).map((f) => readFlight({ ...f, [side]: { ...((f[side] ?? f.movement) as Raw), airport: here } })).filter((f) => f.number && (side === "arrival" ? f.to : f.from).planned);
  return { arrivals: read(j?.arrivals, "arrival"), departures: read(j?.departures, "departure") };
}

async function refresh(a: { code: string; short: string; name: string }, old: Board | undefined): Promise<Board> {
  const now = Date.now();
  const near = await windowOf(a, now - HOUR, now + 11 * HOUR);
  let until = Math.max(old?.until ?? 0, now + 11 * HOUR);
  const parts = [near];
  // The far half of the day is timetable only, so it is fetched about twice a day.
  if (until < now + 12 * HOUR) {
    const far = await windowOf(a, now + 11 * HOUR, now + 23 * HOUR).catch(() => null);
    if (far) (parts.push(far), (until = now + 23 * HOUR));
  }
  const merge = (k: "arrivals" | "departures") => {
    const end = (f: Flight) => (k === "arrivals" ? f.to : f.from);
    const rows = new Map<string, Flight>();
    for (const f of [...(old?.[k] ?? []), ...parts.flatMap((p) => p[k])]) rows.set(`${f.number}${end(f).planned}`, f);
    const since = wall(now - 2 * HOUR).replace("T", " ");
    return [...rows.values()].filter((f) => (end(f).latest ?? "") >= since).sort((x, y) => (end(x).latest ?? "").localeCompare(end(y).latest ?? ""));
  };
  const b: Board = { at: now, until, arrivals: merge("arrivals"), departures: merge("departures") };
  boards.set(a.code, b);
  await updateJson<Board | null>(fileOf(a.code), null, () => b);
  return b;
}

/**
 * Every flight at a UAE airport for the next 11 to 23 hours. One saved board is shared by all visitors and refreshed at
 * most hourly; when the day's calls are spent, the last one is shown with the time it was read.
 */
export async function board(code: string): Promise<Board> {
  const a = airportByCode(code);
  if (!a) return { at: 0, until: 0, arrivals: [], departures: [] };
  const old = boards.get(a.code) ?? (await readJson<Board | null>(fileOf(a.code), null)) ?? undefined;
  if (old) boards.set(a.code, old);
  if (old && Date.now() - old.at < HOUR) return old;
  const run = loading.get(a.code) ?? refresh(a, old).finally(() => loading.delete(a.code));
  loading.set(a.code, run);
  if (old && old.until > Date.now() + HOUR) return Promise.race([run.catch(() => old), new Promise<Board>((r) => setTimeout(() => r(old), 4000))]);
  return run;
}
