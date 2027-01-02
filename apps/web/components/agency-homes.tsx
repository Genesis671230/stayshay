"use client";

import Image from "next/image";
import { useState } from "react";

export interface AgencyHome { id: string; title: string; area: string; priceAed: number; status: string; photo: string | null }

/** An agency's own homes: one tap for free or taken, one field for the price. */
export function AgencyHomes({ agency, t, initial }: { agency: string; t: string; initial: AgencyHome[] }) {
  const [homes, setHomes] = useState(initial);
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState<Record<string, string>>({});
  const send = async (h: AgencyHome, action: "free" | "taken" | "price", price?: number) => {
    setBusy(h.id);
    const r = await fetch("/api/agency", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ agency, t, listing: h.id, action, price }) }).catch(() => null);
    const j = (await r?.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
    setBusy("");
    setMsg((m) => ({ ...m, [h.id]: j?.ok ? "Saved. Renters see it now." : (j?.error ?? "Not saved. Please try again.") }));
    if (j?.ok) setHomes((all) => all.map((x) => (x.id === h.id ? { ...x, ...(action === "price" ? { priceAed: price! } : { status: action === "free" ? "live" : "rented" }) } : x)));
  };
  if (!homes.length) return <p className="mt-6 rounded-[16px] bg-surface p-5 text-[16px]">No homes yet. Send us photos and the rent on WhatsApp and they show here.</p>;
  return (
    <ul className="mt-6 grid gap-4">
      {homes.map((h) => {
        const open = ["live", "rented", "reserved"].includes(h.status);
        const free = h.status === "live";
        return (
          <li key={h.id} className="rounded-[18px] bg-white p-4 ring-1 ring-line">
            <div className="flex gap-3.5">
              <div className="relative size-[76px] shrink-0 overflow-hidden rounded-[12px] bg-surface">{h.photo && <Image src={h.photo} alt="" fill sizes="76px" className="object-cover" />}</div>
              <div className="min-w-0">
                <p className="text-[16px] font-bold leading-snug">{h.title}</p>
                <p className="mt-0.5 text-[14px] text-ink-2">{h.area} · {h.id}</p>
              </div>
            </div>
            {open ? (
              <>
                <div className="mt-3.5 grid grid-cols-2 gap-2">
                  <button disabled={!!busy} aria-pressed={free} onClick={() => send(h, "free")} className={`h-12 rounded-[12px] text-[16px] font-bold ${free ? "bg-brand text-white" : "bg-surface text-ink"}`}>Free</button>
                  <button disabled={!!busy} aria-pressed={!free} onClick={() => send(h, "taken")} className={`h-12 rounded-[12px] text-[16px] font-bold ${free ? "bg-surface text-ink" : "bg-ink text-white"}`}>Taken</button>
                </div>
                <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); void send(h, "price", Number(new FormData(e.currentTarget).get("price"))); }}>
                  <label className="flex h-12 min-w-0 flex-1 items-center gap-2 rounded-[12px] border border-line px-3 text-[15px] text-ink-2">AED<input name="price" aria-label="Rent a month" inputMode="numeric" defaultValue={h.priceAed} className="min-w-0 flex-1 bg-transparent text-[16px] font-bold text-ink focus:outline-none" />a month</label>
                  <button disabled={!!busy} className="h-12 rounded-[12px] px-4 text-[15px] font-bold text-brand ring-1 ring-line">Save</button>
                </form>
              </>
            ) : <p className="mt-3 text-[15px] text-ink-2">We are checking this home. It is not public yet.</p>}
            {msg[h.id] && <p role="status" className="mt-2 text-[14.5px] font-semibold text-brand">{msg[h.id]}</p>}
          </li>
        );
      })}
    </ul>
  );
}
