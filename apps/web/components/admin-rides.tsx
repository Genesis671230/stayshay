"use client";

import { useMemo, useState } from "react";
import { Banknote, Car, CreditCard, Link2, MessageCircle, Plus, Search } from "lucide-react";
import { STATUS_LABEL, rideQuoteMessage, rideSummary, type RideBooking, type RideStatus } from "@/lib/ride-format";
import { StatCard } from "./admin-shell";

type Driver = { name: string; phone: string; label: string };
type Legacy = { id: string; createdAt: string; name: string; phone: string; status: string; data: Record<string, unknown> };
const input = "w-full rounded-[10px] border border-line bg-white px-2.5 py-1.5 text-[13px] outline-none focus:border-fresh";
const TONE: Record<RideStatus, string> = { new: "bg-[#ffe4dc] text-[#b3361a]", quoted: "bg-[#fff3cd] text-[#8a6100]", confirmed: "bg-[#e0ecff] text-[#1d4ed8]", paid: "bg-[#dff6ea] text-[#0f6b43]", done: "bg-surface text-ink-2", cancelled: "bg-surface text-muted line-through" };
const FILTERS: ("open" | RideStatus | "all")[] = ["open", "new", "quoted", "confirmed", "paid", "done", "cancelled", "all"];
const wa = (phone: string, text?: string) => `https://wa.me/${phone.replace(/\D/g, "")}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
const ago = (iso: string) => {
  const m = Math.round((Date.now() - Date.parse(iso)) / 60000);
  return m < 60 ? `${m}m ago` : m < 1440 ? `${Math.round(m / 60)}h ago` : `${Math.round(m / 1440)}d ago`;
};

export function AdminRides({ initial, legacy, stripe, drivers }: { drivers: Driver[]; initial: RideBooking[]; legacy: Legacy[]; stripe: "live" | "test" | "off" }) {
  const [list, setList] = useState(initial);
  const [f, setF] = useState<(typeof FILTERS)[number]>("open");
  const [q, setQ] = useState("");
  const [err, setErr] = useState<Record<string, string>>({});
  const [adding, setAdding] = useState(false);

  const put = (b: RideBooking) => setList((l) => (l.some((x) => x.id === b.id) ? l.map((x) => (x.id === b.id ? b : x)) : [b, ...l]));
  const call = async (method: "PATCH" | "POST", body: Record<string, unknown>, id = String(body.id ?? "new")) => {
    const r = await fetch("/api/admin/rides", { method, headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (j.ok) {
      put(j.booking);
      setErr((e) => ({ ...e, [id]: "" }));
      return j.booking as RideBooking;
    }
    setErr((e) => ({ ...e, [id]: j.error || "Could not save" }));
    return null;
  };

  const since30 = Date.now() - 30 * 86_400_000;
  const stats = useMemo(() => {
    const m = list.filter((b) => Date.parse(b.createdAt) >= since30);
    const paid = m.filter((b) => b.paidAt);
    const revenue = paid.reduce((n, b) => n + (b.paidAed ?? 0), 0);
    const cost = paid.reduce((n, b) => n + (b.costAed ?? 0), 0);
    const pipeline = m.filter((b) => !b.paidAt && b.status !== "cancelled" && b.status !== "done").reduce((n, b) => n + (b.priceAed ?? b.estimateAed ?? 0), 0);
    return { count: m.length, paid: paid.length, revenue, margin: revenue - cost, pipeline, open: list.filter((b) => b.status === "new").length };
  }, [list, since30]);

  const shown = list.filter((b) => {
    if (f === "open" && !["new", "quoted", "confirmed", "paid"].includes(b.status)) return false;
    if (f !== "open" && f !== "all" && b.status !== f) return false;
    if (!q) return true;
    return `${b.id} ${b.name} ${b.phone} ${b.from} ${b.to} ${b.what} ${b.driverName}`.toLowerCase().includes(q.toLowerCase());
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold tracking-[-0.02em]">Rides & cars</h1>
          <p className="text-[13px] text-muted">
            Transfers, monthly pick & drop and car rental. Set the price, assign a driver, send the card link. Stripe: <b className={stripe === "live" ? "text-fresh" : "text-[#c2410c]"}>{stripe}</b>
          </p>
        </div>
        <button onClick={() => setAdding((x) => !x)} className="inline-flex h-10 items-center gap-1.5 rounded-full bg-brand px-4 text-[13.5px] font-semibold text-white">
          <Plus size={16} /> Add a booking
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        <StatCard label="Bookings · 30d" value={stats.count} icon={Car} />
        <StatCard label="New, not handled" value={stats.open} icon={MessageCircle} tone={stats.open ? "warn" : "default"} />
        <StatCard label="Paid · 30d" value={`AED ${stats.revenue.toLocaleString()}`} icon={Banknote} tone="brand" hint={`${stats.paid} rides`} />
        <StatCard label="Margin · 30d" value={`AED ${stats.margin.toLocaleString()}`} icon={CreditCard} tone="fresh" hint="Paid minus driver cost" />
        <StatCard label="Unpaid pipeline" value={`AED ${stats.pipeline.toLocaleString()}`} icon={Link2} hint="Send pay links" />
      </div>

      {adding && <AddForm onDone={(b) => (b && put(b), setAdding(false))} />}

      <div className="flex flex-wrap items-center gap-2">
        {FILTERS.map((x) => (
          <button key={x} onClick={() => setF(x)} className={`h-8 rounded-full px-3 text-[12.5px] font-semibold ${f === x ? "bg-ink text-white" : "bg-surface text-ink-2"}`}>
            {x === "open" ? "Open" : x === "all" ? "All" : STATUS_LABEL[x]} · {x === "open" ? list.filter((b) => ["new", "quoted", "confirmed", "paid"].includes(b.status)).length : x === "all" ? list.length : list.filter((b) => b.status === x).length}
          </button>
        ))}
        <label className="ml-auto flex h-9 items-center gap-2 rounded-full border border-line bg-white px-3">
          <Search size={14} className="text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name, phone, route, ref" className="w-48 text-[13px] outline-none" />
        </label>
      </div>

      {shown.length === 0 && <p className="rounded-[14px] bg-surface p-6 text-center text-[14px] text-muted">No bookings here yet.</p>}
      <div className="space-y-3">
        {shown.map((b) => (
          <Row key={b.id} b={b} drivers={drivers} err={err[b.id]} save={(p) => call("PATCH", { id: b.id, ...p })} payLink={() => call("POST", { id: b.id, action: "paylink" })} />
        ))}
      </div>

      {legacy.length > 0 && (
        <details className="rounded-[14px] border border-line bg-white p-4">
          <summary className="cursor-pointer text-[13.5px] font-semibold">Older ride requests from the inbox ({legacy.length})</summary>
          <ul className="mt-3 space-y-2 text-[13px]">
            {legacy.map((l) => (
              <li key={l.id} className="flex flex-wrap items-center gap-2 border-t border-line pt-2">
                <span className="text-muted">{l.createdAt.slice(0, 10)}</span>
                <b>{l.name}</b>
                <span>{l.data.mode === "rental" ? `${l.data.what ?? "rental"} · ${l.data.car ?? ""}` : `${l.data.from ?? "?"} → ${l.data.to ?? "?"}`}</span>
                <span className="text-muted">{String(l.data.date ?? "")}</span>
                <span className="rounded-full bg-surface px-2 text-[11.5px]">{l.status}</span>
                <a href={wa(l.phone)} target="_blank" rel="noreferrer" className="ml-auto text-fresh underline">WhatsApp</a>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

function Row({ b, err, save, payLink, drivers }: { drivers: Driver[]; b: RideBooking; err?: string; save: (p: Record<string, unknown>) => Promise<RideBooking | null>; payLink: () => Promise<RideBooking | null> }) {
  const [price, setPrice] = useState(String(b.priceAed ?? b.estimateAed ?? ""));
  const [cost, setCost] = useState(String(b.costAed ?? ""));
  const [driver, setDriver] = useState(b.driverName ?? "");
  const [driverPhone, setDriverPhone] = useState(b.driverPhone ?? "");
  const [note, setNote] = useState(b.adminNote ?? "");
  const [busy, setBusy] = useState(false);

  const saveAll = async () => {
    setBusy(true);
    const patch: Record<string, unknown> = { driverName: driver, driverPhone, adminNote: note, costAed: cost };
    if (String(b.priceAed ?? "") !== price) patch.priceAed = price;
    await save(patch);
    setBusy(false);
  };
  const link = async () => {
    setBusy(true);
    if (String(b.priceAed ?? "") !== price) await save({ priceAed: price });
    await payLink();
    setBusy(false);
  };

  return (
    <div className="rounded-[16px] border border-line bg-white p-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className={`rounded-full px-2.5 py-0.5 text-[11.5px] font-bold ${TONE[b.status]}`}>{STATUS_LABEL[b.status]}</span>
        <b className="text-[14px]">{b.id}</b>
        <span className="text-[13px] text-ink-2">{b.name}</span>
        <span className="text-[12px] text-muted">+{b.phone}{b.email ? ` · ${b.email}` : ""}</span>
        <span className="text-[12px] text-muted">· {ago(b.createdAt)} · {b.channel}{b.src ? ` · ${b.src}` : ""}</span>
        {b.customerConfirmedAt && <span className="rounded-full bg-[#dff6ea] px-2.5 py-0.5 text-[12px] font-bold text-[#0f6b43]">Customer said yes</span>}
        {b.paidAt && <span className="ml-auto rounded-full bg-[#dff6ea] px-2.5 py-0.5 text-[12px] font-bold text-[#0f6b43]">AED {b.paidAed} paid</span>}
      </div>
      <p className="mt-1.5 text-[14px] font-semibold">{rideSummary(b)}</p>
      {b.note && <p className="text-[13px] text-ink-2">“{b.note}”</p>}
      {b.estimateAed ? <p className="text-[12px] text-muted">Site fare AED {b.estimateAed}</p> : null}

      <div className="mt-3 grid gap-2 sm:grid-cols-5">
        <label className="text-[11.5px] text-muted">Price AED<input className={input} value={price} onChange={(e) => setPrice(e.target.value)} inputMode="numeric" /></label>
        <label className="text-[11.5px] text-muted">Driver cost AED<input className={input} value={cost} onChange={(e) => setCost(e.target.value)} inputMode="numeric" /></label>
        <label className="text-[11.5px] text-muted">Driver<input className={input} list={`drivers-${b.id}`} value={driver} onChange={(e) => { setDriver(e.target.value); const hit = drivers.find((x) => x.name === e.target.value); if (hit) setDriverPhone(hit.phone); }} /><datalist id={`drivers-${b.id}`}>{drivers.map((x) => <option key={x.phone + x.label} value={x.name}>{x.label}</option>)}</datalist></label>
        <label className="text-[11.5px] text-muted">Driver phone<input className={input} value={driverPhone} onChange={(e) => setDriverPhone(e.target.value)} /></label>
        <label className="text-[11.5px] text-muted">Note<input className={input} value={note} onChange={(e) => setNote(e.target.value)} /></label>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button disabled={busy} onClick={saveAll} className="h-8 rounded-full bg-ink px-3 text-[12.5px] font-semibold text-white disabled:opacity-50">Save</button>
        {!b.paidAt && (
          <button disabled={busy} onClick={link} className="inline-flex h-8 items-center gap-1 rounded-full bg-[#635bff] px-3 text-[12.5px] font-semibold text-white disabled:opacity-50">
            <CreditCard size={14} /> {b.checkoutUrl ? "New pay link" : "Create pay link"}
          </button>
        )}
        <a href={wa(b.phone, rideQuoteMessage(b))} target="_blank" rel="noreferrer" className="inline-flex h-8 items-center gap-1 rounded-full bg-whatsapp px-3 text-[12.5px] font-semibold text-white">
          <MessageCircle size={14} /> {b.priceAed && !b.customerConfirmedAt && !b.paidAt ? "Ask to confirm" : "Send"} {b.checkoutUrl ? "· price + pay link" : b.priceAed ? "· price" : "booking link"}
        </a>
        {b.driverPhone && (
          <a href={wa(b.driverPhone, `New job ${b.id}: ${rideSummary(b)}. Customer ${b.name} +${b.phone}.${b.note ? ` Note: ${b.note}` : ""}`)} target="_blank" rel="noreferrer" className="inline-flex h-8 items-center gap-1 rounded-full border border-line px-3 text-[12.5px] font-semibold">
            <Car size={14} /> Send job to driver
          </a>
        )}
        {b.checkoutUrl && !b.paidAt && (
          <button onClick={() => navigator.clipboard.writeText(b.checkoutUrl!)} className="h-8 rounded-full border border-line px-3 text-[12.5px]">Copy pay link</button>
        )}
        <select value={b.status} onChange={(e) => save({ status: e.target.value })} className="ml-auto h-8 rounded-full border border-line bg-white px-2 text-[12.5px]">
          {(["new", "quoted", "confirmed", "paid", "done", "cancelled"] as RideStatus[]).map((s) => (
            <option key={s} value={s} disabled={s === "paid" && !b.paidAt}>{STATUS_LABEL[s]}</option>
          ))}
        </select>
      </div>
      {err && <p className="mt-2 text-[12.5px] text-[#c2410c]">{err}</p>}
    </div>
  );
}

function AddForm({ onDone }: { onDone: (b: RideBooking | null) => void }) {
  const [f, setF] = useState({ mode: "transfer", name: "", phone: "", from: "", to: "", what: "", date: new Date().toISOString().slice(0, 10), time: "", priceAed: "", note: "" });
  const [error, setError] = useState("");
  const set = (k: keyof typeof f, v: string) => setF((x) => ({ ...x, [k]: v }));
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = await fetch("/api/admin/rides", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(f) });
    const j = await r.json().catch(() => ({}));
    if (j.ok) onDone(j.booking);
    else setError(j.error || "Could not add");
  };
  return (
    <form onSubmit={submit} className="grid gap-2 rounded-[16px] border border-line bg-white p-4 sm:grid-cols-4">
      <select className={input} value={f.mode} onChange={(e) => set("mode", e.target.value)}>
        <option value="transfer">Transfer</option>
        <option value="monthly">Monthly pick & drop</option>
        <option value="rental">Car rental</option>
      </select>
      <input className={input} placeholder="Name" value={f.name} onChange={(e) => set("name", e.target.value)} />
      <input className={input} placeholder="WhatsApp" value={f.phone} onChange={(e) => set("phone", e.target.value)} />
      <input className={input} placeholder="Price AED" value={f.priceAed} onChange={(e) => set("priceAed", e.target.value)} />
      {f.mode === "transfer" ? (
        <>
          <input className={input} placeholder="From" value={f.from} onChange={(e) => set("from", e.target.value)} />
          <input className={input} placeholder="To" value={f.to} onChange={(e) => set("to", e.target.value)} />
        </>
      ) : (
        <input className={`${input} sm:col-span-2`} placeholder="What (car, route, months)" value={f.what} onChange={(e) => set("what", e.target.value)} />
      )}
      <input type="date" className={input} value={f.date} onChange={(e) => set("date", e.target.value)} />
      <input type="time" className={input} value={f.time} onChange={(e) => set("time", e.target.value)} />
      <input className={`${input} sm:col-span-3`} placeholder="Note" value={f.note} onChange={(e) => set("note", e.target.value)} />
      <button className="h-9 rounded-full bg-brand text-[13px] font-semibold text-white">Add</button>
      {error && <p className="text-[12.5px] text-[#c2410c] sm:col-span-4">{error}</p>}
    </form>
  );
}
