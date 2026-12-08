"use client";

import { useEffect, useMemo, useState } from "react";
import { splitRent, type SplitRoom } from "@stayshay/core/src/client.ts";
import { track } from "./analytics";

const START: SplitRoom[] = [
  { name: "Master bedroom", sqft: 200, people: 1, privateBath: true, balcony: true },
  { name: "Room 2", sqft: 150, people: 1, privateBath: false, balcony: false },
  { name: "Room 3", sqft: 120, people: 2, privateBath: false, balcony: false },
];
const field = "h-10 w-full rounded-[10px] border border-line bg-white px-3 text-[14px] focus:border-brand focus:outline-none";

/** Flatmate rent splitter. State lives in the URL (?r=…) so a split can be shared in the flat's WhatsApp group. */
export function SplitRent() {
  const [rent, setRent] = useState(9000);
  const [bills, setBills] = useState(900);
  const [method, setMethod] = useState<"fair" | "equal">("fair");
  const [rooms, setRooms] = useState<SplitRoom[]>(START);

  useEffect(() => {
    try {
      const q = new URLSearchParams(location.search).get("s");
      if (!q) return;
      const v = JSON.parse(decodeURIComponent(atob(q)));
      if (v.rent) setRent(v.rent);
      if (v.bills != null) setBills(v.bills);
      if (v.method) setMethod(v.method);
      if (Array.isArray(v.rooms) && v.rooms.length) setRooms(v.rooms.slice(0, 8));
    } catch {}
  }, []);

  const out = useMemo(() => splitRent({ rentAed: rent, billsAed: bills, rooms, method }), [rent, bills, rooms, method]);
  const share = () => {
    const s = btoa(encodeURIComponent(JSON.stringify({ rent, bills, method, rooms })));
    const url = `${location.origin}/tools/split-rent?s=${s}`;
    const text = [`Our rent split (AED ${rent.toLocaleString("en-US")} rent + AED ${bills.toLocaleString("en-US")} bills):`, ...out.rows.map((r) => `• ${r.name}: AED ${r.totalPerPersonAed.toLocaleString("en-US")} per person${r.people > 1 ? ` (${r.people} people)` : ""}`), url].join("\n");
    track("split_rent_share", { rooms: rooms.length });
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  };
  const set = (i: number, patch: Partial<SplitRoom>) => setRooms((rs) => rs.map((r, j) => (j === i ? { ...r, ...patch } : r)));

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <label className="block text-[12.5px] font-semibold">
            Monthly rent (AED)
            <input type="number" min={0} className={`${field} mt-1`} value={rent || ""} onChange={(e) => setRent(Number(e.target.value))} />
          </label>
          <label className="block text-[12.5px] font-semibold">
            Monthly bills (AED)
            <input type="number" min={0} className={`${field} mt-1`} value={bills || ""} onChange={(e) => setBills(Number(e.target.value))} />
          </label>
        </div>
        <div className="inline-flex rounded-full bg-surface p-1 text-[13.5px] font-semibold">
          {(["fair", "equal"] as const).map((m) => (
            <button key={m} type="button" onClick={() => setMethod(m)} className={`h-9 rounded-full px-4 ${method === m ? "bg-white text-brand shadow-sm" : "text-muted"}`}>
              {m === "fair" ? "Fair (by room)" : "Equal per person"}
            </button>
          ))}
        </div>
        {rooms.map((r, i) => (
          <div key={i} className="rounded-[16px] border border-line bg-white p-3.5">
            <div className="flex items-center gap-2">
              <input className={`${field} flex-1 font-semibold`} value={r.name} onChange={(e) => set(i, { name: e.target.value })} aria-label="Room name" />
              {rooms.length > 1 && (
                <button type="button" onClick={() => setRooms(rooms.filter((_, j) => j !== i))} className="h-10 px-2 text-[13px] text-muted hover:text-warn" aria-label="Remove room">
                  Remove
                </button>
              )}
            </div>
            <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <label className="text-[12px] text-muted">
                Size (sq ft)
                <input type="number" min={0} className={`${field} mt-0.5`} value={r.sqft ?? ""} onChange={(e) => set(i, { sqft: e.target.value ? Number(e.target.value) : null })} disabled={method === "equal"} />
              </label>
              <label className="text-[12px] text-muted">
                People
                <input type="number" min={1} max={6} className={`${field} mt-0.5`} value={r.people} onChange={(e) => set(i, { people: Math.max(1, Math.min(6, Number(e.target.value) || 1)) })} />
              </label>
              <label className="flex items-center gap-2 pt-5 text-[13px]">
                <input type="checkbox" checked={!!r.privateBath} onChange={(e) => set(i, { privateBath: e.target.checked })} disabled={method === "equal"} /> Own bathroom
              </label>
              <label className="flex items-center gap-2 pt-5 text-[13px]">
                <input type="checkbox" checked={!!r.balcony} onChange={(e) => set(i, { balcony: e.target.checked })} disabled={method === "equal"} /> Balcony
              </label>
            </div>
          </div>
        ))}
        {rooms.length < 8 && (
          <button type="button" onClick={() => setRooms([...rooms, { name: `Room ${rooms.length + 1}`, sqft: 120, people: 1 }])} className="h-10 rounded-full border border-dashed border-line-strong px-4 text-[13.5px] font-semibold text-brand">
            + Add room
          </button>
        )}
      </div>

      <div className="h-fit rounded-[22px] bg-[#06190f] p-5 text-white lg:sticky lg:top-24">
        <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#b7f5d6]">Each person pays</p>
        <ul className="mt-3 divide-y divide-white/10">
          {out.rows.map((r) => (
            <li key={r.name} className="flex items-center justify-between gap-3 py-3">
              <span>
                <span className="block text-[15px] font-semibold">{r.name}</span>
                <span className="text-[12.5px] text-white/60">
                  Rent AED {r.perPersonAed.toLocaleString("en-US")} + bills AED {r.billsPerPersonAed.toLocaleString("en-US")}
                  {r.people > 1 ? ` · ${r.people} sharing` : ""}
                </span>
              </span>
              <span className="text-[22px] font-extrabold tracking-[-0.02em] text-[#6ee7b7]">AED {r.totalPerPersonAed.toLocaleString("en-US")}</span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-[12px] text-white/50">
          {method === "fair" ? "35% of the rent covers shared space (kitchen, hall) and is split per person; the rest follows room size, plus 15% for an own bathroom and 5% for a balcony." : "Rent split equally by person."} Adds up to AED {out.check.toLocaleString("en-US")}.
        </p>
        <button type="button" onClick={share} className="mt-4 flex h-11 w-full items-center justify-center rounded-[12px] bg-[#25d366] text-[14.5px] font-bold text-[#06190f]">
          Share in the flat’s WhatsApp group
        </button>
        <a href="/roommates" className="mt-2 flex h-11 w-full items-center justify-center rounded-[12px] bg-white/10 text-[14.5px] font-semibold ring-1 ring-white/20">
          Need a flatmate to fill a room? Find one
        </a>
      </div>
    </div>
  );
}
