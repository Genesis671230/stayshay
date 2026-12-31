import { drive } from "@/lib/geo";
import { PLACES, pointOf } from "@/lib/rides";

/** Two gates on one stretch (Al Mamzar North and South) are charged once, so they show once. */
const gateNames = (g: string[]) => [...new Set(g.map((x) => x.replace(/\s+(North|South)$/i, "")))];

export interface RoadRow { name: string; km: number; min: number; gates: string[] }

/** Real road distance, minutes and Salik gates from each place to one point, nearest first. */
export function roadRows(keys: string[], to: { lat: number; lng: number }): RoadRow[] {
  return keys
    .flatMap((k) => {
      const p = PLACES[k];
      const at = p && pointOf(p);
      const t = at && drive(at, to);
      return t && t.km >= 2 ? [{ name: p.short, km: Math.round(t.km), min: t.minutes, gates: gateNames(t.gates) }] : [];
    })
    .sort((a, b) => a.min - b.min);
}

export function RoadTable({ rows, first }: { rows: RoadRow[]; first: string }) {
  return (
    <div className="no-scrollbar -mx-5 mt-4 overflow-x-auto px-5 md:mx-0 md:px-0">
      <table className="w-full max-w-[860px] border-b border-line text-left text-[16px]">
        <thead><tr className="text-[14px] text-ink-2">{[first, "Drive", "Distance", "Salik gates"].map((x) => <th key={x} scope="col" className="py-3 pr-4 font-semibold">{x}</th>)}</tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.name} className="border-t border-line align-top">
              <th scope="row" className="py-3 pr-4 font-bold">{r.name}</th>
              <td className="whitespace-nowrap py-3 pr-4">{r.min} min</td>
              <td className="whitespace-nowrap py-3 pr-4">{r.km} km</td>
              <td className="py-3">{r.gates.length ? r.gates.join(", ") : "None"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
