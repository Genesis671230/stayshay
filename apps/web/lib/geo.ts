import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PLACES, placeByName, pointOf, type Place } from "./rides";
import { AIRPORT_PINS, type AirportId } from "./trips";

/**
 * Our own address search and road distances for the ride forms. Both files are built from OpenStreetMap by
 * scripts/build-geo.py and live in memory, so nothing a visitor types is sent to another company.
 */
export type GeoKind = "area" | "airport" | "mall" | "hotel" | "metro" | "hospital" | "school" | "landmark" | "building" | "place";
export interface GeoPlace {
  /** Set for places in our own list (lib/rides.ts PLACES). */
  id?: string;
  name: string;
  where: string;
  kind: GeoKind;
  lat: number;
  lng: number;
}
export interface Trip {
  km: number;
  minutes: number;
  /** Salik gates on the way, each named once. */
  gates: string[];
  line: [number, number][];
}

const DIR = join(process.cwd(), "data", "geo");
const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();

/** Words people type for each airport, on top of its name. Terminals are separate because drivers wait at different doors. */
const AIRPORT_WORDS: Record<AirportId, string> = {
  dxb: "dxb dubai airport",
  "dxb-t1": "t1 terminal 1 dubai airport dxb",
  "dxb-t2": "t2 terminal 2 dubai airport dxb flydubai",
  "dxb-t3": "t3 terminal 3 dubai airport dxb emirates",
  dwc: "dwc al maktoum airport dubai south",
  auh: "auh abu dhabi airport terminal a",
  shj: "shj sharjah airport",
  rkt: "rkt rak ras al khaimah airport",
  fjr: "fjr fujairah airport",
  aan: "aan al ain airport",
};
const RANK: Record<GeoKind, number> = { airport: 26, area: 22, mall: 18, metro: 12, hotel: 12, landmark: 9, hospital: 6, building: 8, school: 2, place: -6 };

type Row = GeoPlace & { n: string; words: string[]; own: string[]; main: boolean };
/** Without a hint of where someone is, places around Dubai come first. */
const DUBAI = { lat: 25.17, lng: 55.27 };
let rows: Row[] | null = null;
function index(): Row[] {
  if (rows) return rows;
  const row = (p: GeoPlace, extra?: string): Row => {
    const n = norm(p.name);
    return { ...p, n, main: extra !== undefined, own: n.replace(/^(al|the) /, "").split(" "), words: [...new Set(norm(`${p.name} ${p.where} ${extra ?? ""}`).split(" "))] };
  };
  const out = (Object.keys(AIRPORT_PINS) as AirportId[]).map((id) => row({ id, ...AIRPORT_PINS[id], kind: "airport" }, AIRPORT_WORDS[id]));
  // The areas our own ride pages use, under the same names, so a price here matches the price on that page.
  for (const p of Object.values(PLACES)) if (p.kind === "area" && p.lat != null && p.lng != null) out.push(row({ id: p.key, name: p.name, where: p.emirate, kind: "area", lat: p.lat, lng: p.lng }, p.short));
  const have = new Set(out.map((r) => r.n));
  // "Al Marjan Island" in the map data is our "Al Marjan Island, Ras Al Khaimah": list it once, with the price.
  const own = Object.values(PLACES).filter((p): p is Place & { lat: number; lng: number } => p.kind === "area" && p.lat != null && p.lng != null);
  for (const [name, where, kind, lat, lng] of JSON.parse(readFileSync(join(DIR, "places.json"), "utf8")) as [string, string, GeoKind, number, number][]) {
    if (kind === "airport" || (kind === "area" && (have.has(norm(name)) || own.some((p) => norm(p.short) === norm(name) && crow({ lat, lng }, p) < 5)))) continue;
    out.push(row({ name, where, kind, lat, lng }));
  }
  return (rows = out);
}
const pub = ({ id, name, where, kind, lat, lng }: Row): GeoPlace => ({ ...(id ? { id } : {}), name, where, kind, lat, lng });

/** Every typed word must start a word of the place (or be one slip away from it, for longer words). */
export function searchPlaces(q: string, near?: { lat: number; lng: number }, max = 6): GeoPlace[] {
  const text = norm(q).slice(0, 80);
  if (text.length < 2) return [];
  const asked = text.split(" ");
  const hits: [number, Row][] = [];
  for (const r of index()) {
    let s = 0;
    for (const w of asked) {
      let best = 0;
      for (const x of r.words) {
        if (x === w) { best = 10; break; }
        if (x.startsWith(w)) best = Math.max(best, 7);
        else if (w.length >= 5 && oneOff(w, x.slice(0, Math.max(w.length, x.length > w.length + 1 ? w.length : x.length)))) best = Math.max(best, 3);
      }
      if (!best) { s = -1; break; }
      s += best;
    }
    if (s < 0) continue;
    // How much of the name was typed: "dubai mall" is The Dubai Mall before it is a mall somewhere in Dubai.
    const typed = r.own.filter((x) => asked.some((w) => x.startsWith(w))).length;
    const inName = asked.filter((w) => r.n.split(" ").some((x) => x.startsWith(w))).length / asked.length;
    const bare = text.replace(/^(al|the) /, "");
    s = (s / asked.length) * 3 + RANK[r.kind] + (r.main ? 14 : 0) + 14 * (typed / r.own.length) + 12 * inName + (r.own.join(" ") === bare ? 14 : r.own.join(" ").startsWith(bare) ? 8 : 0);
    s -= Math.min(14, crow(near ?? DUBAI, r) / 5);
    hits.push([s, r]);
  }
  hits.sort((a, b) => b[0] - a[0]);
  const out: Row[] = [];
  for (const [, r] of hits) {
    if (out.some((o) => o.n === r.n && crow(o, r) < 1.5)) continue;
    out.push(r);
    if (out.length === max) break;
  }
  return out.map(pub);
}
function oneOff(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1 || a[0] !== b[0]) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
}

/** The named place closest to a point, for "my location" and for a pin moved on the map. */
export function nearestPlace(lat: number, lng: number): GeoPlace {
  let best: Row | null = null;
  let d = Infinity;
  for (const r of index()) {
    if (Math.abs(r.lat - lat) > 0.03 || Math.abs(r.lng - lng) > 0.03) continue;
    // A building next door says more than the middle of an area.
    const x = crow({ lat, lng }, r) + (r.kind === "area" ? 0.3 : 0);
    if (x < d) (d = x), (best = r);
  }
  const close = best && d < 0.06;
  return { name: best ? (close ? best.name : `Near ${best.name}`) : "Pinned location", where: best?.where ?? "UAE", kind: "place", lat, lng };
}

/** Straight-line km. */
export function crow(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const r = Math.PI / 180;
  const h = Math.sin(((b.lat - a.lat) * r) / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lng - a.lng) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

type Graph = { n: number; gates: string[]; lat: Float32Array; lng: Float32Array; first: Uint32Array; to: Uint32Array; m: Float32Array; s: Float32Array; gate: Uint8Array };
let graph: Graph | null = null;
function roads(): Graph {
  if (graph) return graph;
  const file = readFileSync(join(DIR, "roads.bin"));
  const buf = file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength);
  const len = new DataView(buf).getUint32(0, true);
  const { n, e, gates } = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, len))) as { n: number; e: number; gates: string[] };
  let at = 4 + len;
  const take = <T,>(make: (o: number) => T, bytes: number) => {
    const v = make(at);
    at += bytes;
    return v;
  };
  return (graph = {
    n,
    gates,
    lat: take((o) => new Float32Array(buf, o, n), n * 4),
    lng: take((o) => new Float32Array(buf, o, n), n * 4),
    first: take((o) => new Uint32Array(buf, o, n + 1), (n + 1) * 4),
    to: take((o) => new Uint32Array(buf, o, e), e * 4),
    m: take((o) => new Float32Array(buf, o, e), e * 4),
    s: take((o) => new Float32Array(buf, o, e), e * 4),
    gate: take((o) => new Uint8Array(buf, o, e), e),
  });
}

/** The nearest few road junctions, so a building beside a one-way motorway still gets a sensible start. */
function snap(g: Graph, p: { lat: number; lng: number }): [number, number][] {
  const k = Math.cos((p.lat * Math.PI) / 180);
  const best: [number, number][] = [];
  for (let i = 0; i < g.n; i++) {
    const dy = g.lat[i] - p.lat;
    const dx = (g.lng[i] - p.lng) * k;
    const d = dx * dx + dy * dy;
    if (best.length < 6 || d < best[5][1]) {
      best.push([i, d]);
      best.sort((a, b) => a[1] - b[1]);
      if (best.length > 6) best.pop();
    }
  }
  return best.map(([i, d]) => [i, Math.sqrt(d) * 111_000 * 1.35]);
}

/** Fastest drive between two points on the main road network, with the Salik gates it goes through. */
export function drive(a: { lat: number; lng: number }, b: { lat: number; lng: number }): Trip | null {
  let g: Graph;
  try {
    g = roads();
  } catch {
    return null; // no road file: the quote falls back to straight-line distance
  }
  const starts = snap(g, a);
  const ends = new Map(snap(g, b));
  if (starts[0][1] > 25_000 || [...ends.values()][0] > 25_000) return null;
  const SLOW = 7; // metres a second on the small streets at each end
  const cost = new Float64Array(g.n).fill(Infinity);
  const prev = new Int32Array(g.n).fill(-1);
  const via = new Int32Array(g.n).fill(-1);
  const left = (i: number) => (crow({ lat: g.lat[i], lng: g.lng[i] }, b) * 1000) / 30;
  const heap: [number, number][] = [];
  const push = (x: [number, number]) => {
    let i = heap.push(x) - 1;
    while (i && heap[(i - 1) >> 1][0] > x[0]) (heap[i] = heap[(i - 1) >> 1]), (i = (i - 1) >> 1);
    heap[i] = x;
  };
  const pop = () => {
    const top = heap[0];
    const x = heap.pop()!;
    if (heap.length) {
      let i = 0;
      for (;;) {
        let c = 2 * i + 1;
        if (c >= heap.length) break;
        if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++;
        if (heap[c][0] >= x[0]) break;
        heap[i] = heap[c];
        i = c;
      }
      heap[i] = x;
    }
    return top;
  };
  const access = new Map(starts);
  for (const [i, d] of starts) (cost[i] = d / SLOW), push([cost[i] + left(i), i]);
  const done = new Uint8Array(g.n);
  let end = -1;
  let total = Infinity;
  while (heap.length) {
    const [f, i] = pop();
    if (f >= total) break;
    if (done[i]) continue;
    done[i] = 1;
    const last = ends.get(i);
    if (last !== undefined && cost[i] + last / SLOW < total) (total = cost[i] + last / SLOW), (end = i);
    for (let e = g.first[i]; e < g.first[i + 1]; e++) {
      const j = g.to[e];
      const c = cost[i] + g.s[e] + 1.5; // a moment for each junction
      if (c < cost[j]) (cost[j] = c), (prev[j] = i), (via[j] = e), push([c + left(j), j]);
    }
  }
  if (end < 0) return null;
  let m = ends.get(end)!;
  const gates: string[] = [];
  const line: [number, number][] = [[b.lat, b.lng]];
  let i = end;
  while (i >= 0) {
    line.push([+g.lat[i].toFixed(5), +g.lng[i].toFixed(5)]);
    if (prev[i] < 0) {
      m += access.get(i) ?? 0;
      break;
    }
    m += g.m[via[i]];
    const t = g.gate[via[i]];
    if (t && !gates.includes(g.gates[t - 1])) gates.unshift(g.gates[t - 1]);
    i = prev[i];
  }
  line.push([a.lat, a.lng]);
  return { km: Math.max(1, Math.round(m / 1000)), minutes: Math.max(5, Math.round((total + 120) / 300) * 5), gates, line: line.reverse() };
}

const ours = (p: Place): GeoPlace | null => {
  const at = pointOf(p);
  return at && { id: p.key, name: p.name, where: p.emirate, kind: p.kind === "airport" ? "airport" : "area", ...at };
};
/** A place by any name our pages or people use for it ("Dubai Marina", "DXB T1"), with its coordinates. */
export function placeNamed(name: string): GeoPlace | null {
  const known = placeByName(name);
  if (known) return ours(known);
  const n = norm(name);
  const r = n ? index().find((x) => x.n === n) : undefined;
  return r ? pub(r) : null;
}

/** What a form or an API caller sends for one end of a trip. Points outside the UAE are ignored. */
export function readPoint(v: unknown): GeoPlace | null {
  if (typeof v === "string") return placeNamed(v);
  if (!v || typeof v !== "object") return null;
  const o = v as Record<string, unknown>;
  const name = typeof o.name === "string" ? o.name.trim().slice(0, 120) : "";
  if (typeof o.id === "string" && Object.hasOwn(PLACES, o.id)) {
    const p = ours(PLACES[o.id]!);
    if (p) return p;
  }
  const lat = Number(o.lat);
  const lng = Number(o.lng);
  if (o.lat != null && o.lng != null && lat > 22.5 && lat < 26.3 && lng > 51 && lng < 56.6) return { name: name || "Pinned location", where: "", kind: "place", lat, lng };
  return placeNamed(name);
}

export interface TripMap {
  w: number;
  h: number;
  /** Motorways, then main roads, then the trip itself, as SVG paths. */
  big: string;
  small: string;
  route: string;
  a: [number, number];
  b: [number, number];
  labels: { x: number; y: number; t: string }[];
}
/** A small map of the trip drawn from our own road file: nothing to load from a map company, so it shows with the price. */
export function tripMap(line: [number, number][], w = 360, h = 190): TripMap {
  const ky = 1 / Math.cos((line[0][0] * Math.PI) / 180);
  const X = (lng: number) => lng;
  const Y = (lat: number) => -lat * ky;
  let [x0, x1, y0, y1] = [Infinity, -Infinity, Infinity, -Infinity];
  for (const [la, lo] of line) (x0 = Math.min(x0, X(lo))), (x1 = Math.max(x1, X(lo))), (y0 = Math.min(y0, Y(la))), (y1 = Math.max(y1, Y(la)));
  const k = Math.min((w - 84) / Math.max(x1 - x0, 0.004), (h - 76) / Math.max(y1 - y0, 0.004));
  const ox = w / 2 - ((x0 + x1) / 2) * k;
  const oy = h / 2 + 6 - ((y0 + y1) / 2) * k;
  const at = (la: number, lo: number): [number, number] => [Math.round(X(lo) * k + ox), Math.round(Y(la) * k + oy)];
  const big: string[] = [];
  const small: string[] = [];
  try {
    const g = roads();
    const seen = new Set<string>();
    const wide = w / k > 0.35; // about 35 km across: main roads alone, or it turns into a hairball
    for (let i = 0; i < g.n; i++) {
      const [px, py] = at(g.lat[i], g.lng[i]);
      if (px < -40 || py < -40 || px > w + 40 || py > h + 40) continue;
      for (let e = g.first[i]; e < g.first[i + 1]; e++) {
        const kmh = (g.m[e] / g.s[e]) * 3.6;
        if (kmh < (wide ? 70 : 40)) continue;
        const [qx, qy] = at(g.lat[g.to[e]], g.lng[g.to[e]]);
        if (Math.abs(qx - px) + Math.abs(qy - py) < 2) continue;
        const id = px < qx || (px === qx && py < qy) ? `M${px} ${py}L${qx} ${qy}` : `M${qx} ${qy}L${px} ${py}`;
        if (seen.has(id)) continue;
        seen.add(id);
        (kmh >= 70 ? big : small).push(id);
      }
    }
  } catch {}
  const pts = line.map(([la, lo]) => at(la, lo)).filter((p, i, all) => !i || p[0] !== all[i - 1][0] || p[1] !== all[i - 1][1]);
  const a = pts[0];
  const b = pts[pts.length - 1];
  const labels: TripMap["labels"] = [];
  for (const p of Object.values(PLACES)) {
    if (p.lat == null || p.lng == null || labels.length === 5) continue;
    const [x, y] = at(p.lat, p.lng);
    const t = p.short.replace(/\s*\(.*\)/, "");
    const half = t.length * 3.1;
    if (x - half < 6 || x + half > w - 6 || y < 14 || y > h - 8) continue;
    if ([...labels, { x: a[0], y: a[1], t: "aaaa" }, { x: b[0], y: b[1], t: "aaaa" }].some((l) => Math.abs(l.y - y) < 17 && Math.abs(l.x - x) < half + l.t.length * 3.1 + 8)) continue;
    labels.push({ x, y, t });
  }
  return { w, h, big: big.join(""), small: small.join(""), route: `M${pts.map((p) => p.join(" ")).join("L")}`, a, b, labels };
}

/** What is mapped around a point: how many within `radius` km, and the closest one. Straight-line distance. */
export function around(at: { lat: number; lng: number }, kind: GeoKind, radius = 3, named?: RegExp): { count: number; name: string; km: number } | null {
  const near = new Map<string, number>();
  // `named` narrows only which place may be called the closest.
  let best: { name: string; km: number } | null = null;
  for (const r of index()) {
    if (r.kind !== kind) continue;
    const km = crow(at, r);
    if ((!best || km < best.km) && (!named || named.test(r.name))) best = { name: r.name, km };
    if (km <= radius) near.set(r.n, km);
  }
  return best && { ...best, count: near.size };
}
