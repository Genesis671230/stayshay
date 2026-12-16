"use client";

import { useState } from "react";
import Image from "next/image";
import { RIDE_SERVICES, type ServiceKey, type Vehicle } from "@/lib/fleet-data";

/**
 * Admin → Fleet: every car shown on the ride pages, its photo, seats, rates per service and which services it
 * appears on. Saving updates the live ride pages at once.
 */

const RATES: [keyof Vehicle, string, string][] = [
  ["transfer", "Airport transfer", "per trip"],
  ["hour", "Per hour", "AED"],
  ["minHours", "Min. hours", "h"],
  ["day", "Full day (10 h)", "AED"],
  ["month", "Monthly pick & drop", "AED"],
  ["safari", "Desert safari", "per car"],
  ["package5", "5-hour package", "wedding / event"],
];
const ALL: { key: ServiceKey; name: string }[] = [{ key: "airport-pickup", name: "Airport pick-up" }, ...RIDE_SERVICES.map((s) => ({ key: s.key, name: s.name }))];
const BLANK: Vehicle = { key: "", name: "", class: "", seats: 3, bags: 2, photo: "/visuals/rides/luxury.webp", hour: 0, minHours: 3, day: 0, transfer: 0, month: 0, safari: 0, package5: 0, services: [], active: true };
const input = "h-10 w-full rounded-lg border bg-background px-3 text-[14px] outline-none focus:ring-2 focus:ring-ring";

function Editor({ v, onSaved, onCancel }: { v: Vehicle; onSaved: (f: Vehicle[]) => void; onCancel: () => void }) {
  const [f, setF] = useState<Vehicle>(v);
  const [msg, setMsg] = useState("");
  const set = <K extends keyof Vehicle>(k: K, val: Vehicle[K]) => setF((x) => ({ ...x, [k]: val }));
  const post = async (body: unknown) => {
    setMsg("Saving…");
    const r = await fetch("/api/admin/fleet", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    const j = (await r.json().catch(() => ({}))) as { fleet?: Vehicle[]; error?: string };
    if (!r.ok || !j.fleet) return setMsg(j.error ?? "Could not save");
    setMsg("Saved");
    onSaved(j.fleet);
  };
  return (
    <div className="space-y-4 rounded-xl border bg-card p-5">
      <div className="grid gap-3 md:grid-cols-4">
        <label className="md:col-span-2">
          <span className="text-[12px] font-semibold">Model</span>
          <input className={input} value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="Mercedes-Benz E-Class" />
        </label>
        <label>
          <span className="text-[12px] font-semibold">Class</span>
          <input className={input} value={f.class} onChange={(e) => set("class", e.target.value)} placeholder="Executive sedan" />
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label>
            <span className="text-[12px] font-semibold">Seats</span>
            <input type="number" className={input} value={f.seats} onChange={(e) => set("seats", Number(e.target.value))} />
          </label>
          <label>
            <span className="text-[12px] font-semibold">Bags</span>
            <input type="number" className={input} value={f.bags} onChange={(e) => set("bags", Number(e.target.value))} />
          </label>
        </div>
        <label className="md:col-span-3">
          <span className="text-[12px] font-semibold">Photo (/visuals/… or https link)</span>
          <input className={input} value={f.photo} onChange={(e) => set("photo", e.target.value)} />
        </label>
        <label className="flex items-end gap-2 pb-2 text-[14px]">
          <input type="checkbox" checked={f.active} onChange={(e) => set("active", e.target.checked)} className="size-4" /> Show on the site
        </label>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-7">
        {RATES.map(([k, label, hint]) => (
          <label key={k}>
            <span className="text-[12px] font-semibold">{label}</span>
            <input type="number" className={input} value={Number(f[k]) || 0} onChange={(e) => set(k, Number(e.target.value) as never)} />
            <span className="text-[11px] text-muted-foreground">{hint} · 0 = not offered</span>
          </label>
        ))}
      </div>
      <div>
        <p className="text-[12px] font-semibold">Shown on</p>
        <div className="mt-1.5 flex flex-wrap gap-2">
          {ALL.map((s) => {
            const on = f.services.includes(s.key);
            return (
              <button type="button" key={s.key} onClick={() => set("services", on ? f.services.filter((x) => x !== s.key) : [...f.services, s.key])} className={`rounded-full border px-3 py-1 text-[13px] ${on ? "border-foreground bg-foreground text-background" : ""}`}>
                {s.name}
              </button>
            );
          })}
        </div>
      </div>
      <label className="block">
        <span className="text-[12px] font-semibold">Internal note (not shown)</span>
        <input className={input} value={f.note ?? ""} onChange={(e) => set("note", e.target.value)} placeholder="Partner, plate, contact…" />
      </label>
      <div className="flex items-center gap-2">
        <button onClick={() => post({ vehicle: f, prevKey: v.key || undefined })} className="h-10 rounded-lg bg-foreground px-5 text-[14px] font-semibold text-background">
          Save
        </button>
        <button onClick={onCancel} className="h-10 rounded-lg border px-4 text-[14px]">
          Cancel
        </button>
        {v.key && (
          <button onClick={() => confirm(`Remove ${v.name} from the fleet?`) && post({ remove: v.key })} className="ml-auto h-10 rounded-lg px-4 text-[14px] text-red-600">
            Remove
          </button>
        )}
        <span className="text-[13px] text-muted-foreground">{msg}</span>
      </div>
    </div>
  );
}

export function AdminFleet({ initial }: { initial: Vehicle[] }) {
  const [fleet, setFleet] = useState(initial);
  const [edit, setEdit] = useState<Vehicle | null>(null);
  const aed = (n: number) => (n ? `AED ${n.toLocaleString("en")}` : "—");
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold">Fleet</h1>
          <p className="mt-1 max-w-[680px] text-[13.5px] text-muted-foreground">The cars on every ride page (airport, desert safari, tours, weekend trips, students, limousines, corporate, weddings) and their “from” prices. Area pages add distance on top. Shown as “model or similar” with a representative photo.</p>
        </div>
        <button onClick={() => setEdit(BLANK)} className="h-10 rounded-lg bg-foreground px-4 text-[14px] font-semibold text-background">
          Add a car
        </button>
      </div>
      {edit && !edit.key && <Editor v={edit} onSaved={(f) => (setFleet(f), setEdit(null))} onCancel={() => setEdit(null)} />}
      <div className="space-y-3">
        {fleet.map((v) =>
          edit?.key === v.key ? (
            <Editor key={v.key} v={v} onSaved={(f) => (setFleet(f), setEdit(null))} onCancel={() => setEdit(null)} />
          ) : (
            <button key={v.key} onClick={() => setEdit(v)} className={`flex w-full items-center gap-4 rounded-xl border bg-card p-3 text-left hover:bg-muted/40 ${v.active ? "" : "opacity-50"}`}>
              <span className="relative h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-muted">
                <Image src={v.photo} alt="" fill sizes="96px" className="object-cover" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-bold">
                  {v.name} <span className="font-normal text-muted-foreground">· {v.class} · {v.seats} seats</span>
                </span>
                <span className="mt-0.5 block truncate text-[12.5px] text-muted-foreground">
                  Transfer {aed(v.transfer)} · Hour {aed(v.hour)} (min {v.minHours}) · Day {aed(v.day)} · Month {aed(v.month)} · Safari {aed(v.safari)} · 5 h {aed(v.package5)}
                </span>
                <span className="mt-0.5 block truncate text-[12px] text-muted-foreground">{v.services.length} services{v.active ? "" : " · hidden"}</span>
              </span>
              <span className="text-[13px] font-semibold">Edit</span>
            </button>
          ),
        )}
      </div>
    </div>
  );
}
