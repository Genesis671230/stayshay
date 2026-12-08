/** Fair rent split for flatmates: shared space split per person, private space by room size and extras. */
export interface SplitRoom {
  name: string;
  /** Room size; any unit, only the ratio matters. Missing = average room. */
  sqft?: number | null;
  people: number;
  privateBath?: boolean;
  balcony?: boolean;
}
export interface SplitInput {
  rentAed: number;
  /** Monthly DEWA, Wi-Fi, gas, cleaner: always split per person. */
  billsAed?: number;
  rooms: SplitRoom[];
  method?: "fair" | "equal";
  /** Share of rent treated as shared living space (kitchen, hall), split per person. Default 0.35. */
  sharedShare?: number;
}
export interface SplitRow {
  name: string;
  people: number;
  roomRentAed: number;
  perPersonAed: number;
  billsPerPersonAed: number;
  totalPerPersonAed: number;
}

const BATH = 0.15;
const BALCONY = 0.05;

export function splitRent(input: SplitInput): { rows: SplitRow[]; people: number; check: number } {
  const rooms = input.rooms.filter((r) => r.people > 0).slice(0, 12);
  const people = rooms.reduce((s, r) => s + r.people, 0);
  if (!rooms.length || !people || !(input.rentAed > 0)) return { rows: [], people: 0, check: 0 };
  const sizes = rooms.map((r) => (r.sqft && r.sqft > 0 ? r.sqft : 0));
  const avg = sizes.filter(Boolean).reduce((s, x, _i, a) => s + x / a.length, 0) || 1;
  const weight = rooms.map((r, i) => (sizes[i] || avg) * (1 + (r.privateBath ? BATH : 0) + (r.balcony ? BALCONY : 0)));
  const wsum = weight.reduce((s, w) => s + w, 0);
  const shared = input.method === "equal" ? 1 : Math.min(0.9, Math.max(0, input.sharedShare ?? 0.35));
  const raw = rooms.map((r, i) => input.rentAed * shared * (r.people / people) + input.rentAed * (1 - shared) * (weight[i] / wsum));
  // Round to whole dirhams and give the rounding difference to the biggest share, so it adds up exactly.
  const rounded = raw.map((x) => Math.round(x));
  const diff = input.rentAed - rounded.reduce((s, x) => s + x, 0);
  rounded[raw.indexOf(Math.max(...raw))] += Math.round(diff);
  const bills = Math.max(0, input.billsAed ?? 0) / people;
  const rows = rooms.map((r, i) => {
    const per = rounded[i] / r.people;
    return { name: r.name || `Room ${i + 1}`, people: r.people, roomRentAed: rounded[i], perPersonAed: Math.round(per), billsPerPersonAed: Math.round(bills), totalPerPersonAed: Math.round(per + bills) };
  });
  return { rows, people, check: rounded.reduce((s, x) => s + x, 0) };
}
