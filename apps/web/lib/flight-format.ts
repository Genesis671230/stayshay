/** Flight shapes and airports shared by the server and the browser (no server imports). */
export interface FlightEnd {
  code: string;
  city: string;
  name: string;
  terminal: string | null;
  gate: string | null;
  belt: string | null;
  /** Local wall-clock times at that airport, "YYYY-MM-DD HH:MM". */
  planned: string | null;
  latest: string | null;
}
export interface Flight {
  number: string;
  airline: string;
  status: string;
  /** "before" the flight leaves, in the "air", "done", or "off" when it is cancelled or diverted. */
  phase: "before" | "air" | "done" | "off";
  from: FlightEnd;
  to: FlightEnd;
  /** Share of the flight time passed, 0 to 1. Only while it is in the air. */
  progress: number | null;
  /** False when only the timetable is known. */
  live: boolean;
  updatedAt: string | null;
}
export const AIRPORTS = [
  { code: "DXB", call: "Dubai Airport", slug: "dxb", name: "Dubai International Airport", short: "Dubai International", lat: 25.2486, lng: 55.3525 },
  { code: "AUH", call: "Abu Dhabi Airport", slug: "auh", name: "Zayed International Airport", short: "Zayed, Abu Dhabi", lat: 24.4431, lng: 54.6511 },
  { code: "SHJ", call: "Sharjah Airport", slug: "shj", name: "Sharjah International Airport", short: "Sharjah", lat: 25.3214, lng: 55.5203 },
  { code: "DWC", call: "Al Maktoum Airport", slug: "dwc", name: "Al Maktoum International Airport", short: "Al Maktoum", lat: 24.8857, lng: 55.1583 },
  { code: "RKT", call: "Ras Al Khaimah Airport", slug: "rkt", name: "Ras Al Khaimah International Airport", short: "Ras Al Khaimah", lat: 25.613, lng: 55.9404 },
  { code: "AAN", call: "Al Ain Airport", slug: "aan", name: "Al Ain International Airport", short: "Al Ain", lat: 24.2608, lng: 55.6138 },
  { code: "FJR", call: "Fujairah Airport", slug: "fjr", name: "Fujairah International Airport", short: "Fujairah", lat: 25.1127, lng: 56.3337 },
] as const;
export const airportByCode = (code: string) => AIRPORTS.find((a) => a.code === code.toUpperCase());

/** "ek 203" → "EK203". Null when it can't be a flight number. */
export function flightNumber(v: unknown): string | null {
  const s = typeof v === "string" ? v.toUpperCase().replace(/[\s-]/g, "") : "";
  return /^(?=.{0,2}[A-Z])[A-Z0-9]{2}[A-Z]?\d{1,4}[A-Z]?$/.test(s) ? s : null;
}
export const clock = (t: string | null) => t?.slice(11, 16) ?? "";
/** Today in the UAE, moved by `days`. */
export const uaeDay = (days = 0) => new Date(Date.now() + 4 * 3_600_000 + days * 86_400_000).toISOString().slice(0, 10);
