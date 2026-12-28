"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { MessageCircle, Plus, Search } from "lucide-react";
import type { Reservation } from "@/lib/reservations";
import type { LeadRecord, LeadStatus } from "@/lib/store";
import { SLOTS } from "./care-order";
import { DayField, PickField, TextField, fieldBox, fieldName } from "./fields";
import { PhoneField } from "./phone-field";

type Home = Reservation & { area?: string; link?: string };
type Pro = { name: string; phone: string; title: string; jobs: string[] };
const btn = "inline-flex h-11 items-center gap-1.5 rounded-[12px] px-3.5 text-[14px] font-semibold";
const line = `${btn} border border-line bg-white text-ink hover:border-ink`;
const HOME: Record<Reservation["status"], string> = { pending_payment: "Waiting for payment", reserved: "Reserved", paid: "Paid", moved_in: "Moved in", cancelled: "Cancelled", refunded: "Refunded" };
const VISIT: Record<LeadStatus, string> = { new: "New", contacted: "Talking", matched: "Confirmed", closed: "Finished" };
const wa = (phone: string, text: string) => `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
const day = (d: string) => (/^\d{4}-\d{2}-\d{2}$/.test(d) ? new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }) : d || "No day");
const s = (x: unknown) => (typeof x === "string" ? x : "");

async function send(method: "POST" | "PATCH", body: unknown) {
  const r = await fetch("/api/admin/reservations", { method, headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
  return ((await r?.json().catch(() => null)) ?? { ok: false, error: "Could not save. Try again." }) as { ok: boolean; error?: string; home?: Home; visit?: LeadRecord };
}

function Add({ kind, services, onDone, onClose }: { kind: "home" | "care"; services: [string, string][]; onDone: (r: { home?: Home; visit?: LeadRecord }) => void; onClose: () => void }) {
  const [f, setF] = useState({ name: "", phone: "", email: "", date: "", listing: "", service: "", area: "", time: SLOTS[2], note: "" });
  const [msg, setMsg] = useState("");
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const j = await send("POST", { kind, ...f });
        if (j.ok) onDone(j);
        else setMsg(j.error ?? "Could not save.");
      }}
      className="grid gap-2 rounded-[16px] border border-brand bg-white p-4 md:grid-cols-3"
    >
      <h2 className="text-[20px] font-bold md:col-span-3">{kind === "home" ? "Add a home reservation" : "Add a care visit"}</h2>
      <TextField label="Customer" value={f.name} onChange={set("name")} />
      <div className={fieldBox}><span className={fieldName}>WhatsApp number</span><PhoneField bare value={f.phone} onChange={(phone) => setF({ ...f, phone })} /></div>
      <DayField label={kind === "home" ? "Move-in day" : "Day"} value={f.date} empty="Choose" onChange={(date) => setF({ ...f, date })} />
      {kind === "home" ? (
        <>
          <TextField label="Home number" value={f.listing} onChange={set("listing")} placeholder="SS1024" />
          <TextField label="Email" type="email" value={f.email} onChange={set("email")} />
        </>
      ) : (
        <>
          <PickField label="Service" value={f.service} onChange={set("service")}><option value="">Choose</option>{services.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</PickField>
          <TextField label="Area" value={f.area} onChange={set("area")} />
          <PickField label="Time" value={f.time} onChange={set("time")}>{SLOTS.map((x) => <option key={x}>{x}</option>)}</PickField>
        </>
      )}
      <TextField label="Note" value={f.note} onChange={set("note")} />
      <div className="flex flex-wrap items-center gap-2 md:col-span-3">
        <button className={`${btn} bg-brand px-6 text-white`}>Save</button>
        <button type="button" onClick={onClose} className={line}>Cancel</button>
        {msg && <span role="alert" className="text-[14px] text-[#b3380c]">{msg}</span>}
      </div>
    </form>
  );
}

function HomeRow({ r, put }: { r: Home; put: (r: Home) => void }) {
  const [date, setDate] = useState(r.moveIn);
  const [note, setNote] = useState(r.adminNote ?? "");
  const [msg, setMsg] = useState("");
  const save = async (p: object) => {
    const j = await send("PATCH", { kind: "home", id: r.id, ...p });
    if (j.home) put({ ...j.home, area: r.area });
    setMsg(j.ok ? "Saved" : (j.error ?? ""));
  };
  const over = r.status === "cancelled" || r.status === "refunded" || r.status === "moved_in";
  return (
    <article className="rounded-[16px] bg-white p-4 ring-1 ring-line">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h3 className="text-[16px] font-bold">{r.name}</h3>
        <span className="rounded-[8px] bg-mint px-2 py-0.5 text-[12px] font-bold text-brand">{HOME[r.status]}</span>
        {!over && r.ownerOkAt && <span className="rounded-[8px] bg-mint px-2 py-0.5 text-[12px] font-bold text-brand">{r.renterConfirmedAt ? "Renter said yes" : "Owner said yes"}</span>}
        <span className="text-[14px] text-ink-2">{r.id}</span>
      </div>
      <p className="mt-1 text-[14px]"><Link href={`/listing/${r.listingId.toLowerCase()}`} target="_blank" className="font-semibold underline underline-offset-4">{r.listingTitle}</Link>{r.area && `, ${r.area}`}, AED {r.rentAed.toLocaleString("en-US")} a month</p>
      <p className="mt-1 text-[14px] text-ink-2">+{r.phone.replace(/^\+/, "")}{r.email && `, ${r.email}`}. {r.feeAed ? `Fee AED ${r.feeAed}` : "No fee"}. Move-in {day(r.moveIn)}.{r.note && ` “${r.note}”`}</p>
      <div className="mt-3 grid gap-2 md:grid-cols-[180px_1fr]">
        <DayField label="Move-in day" value={date} onChange={setDate} />
        <TextField label="Team note (private)" value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {(date !== r.moveIn || note !== (r.adminNote ?? "")) && <button onClick={() => void save({ date, note })} className={`${btn} bg-brand text-white`}>Save changes</button>}
        {!over && r.status !== "pending_payment" && <button onClick={() => void save({ ownerOk: !r.ownerOkAt })} className={line}>{r.ownerOkAt ? "Owner changed their mind" : "Owner said yes"}</button>}
        {!over && r.status !== "pending_payment" && <button onClick={() => void save({ status: "moved_in" })} className={line}>Moved in</button>}
        {!over && <button onClick={() => void save({ status: "cancelled" })} className={line}>Cancel</button>}
        {r.status === "cancelled" && !r.paidAt && !r.feeAed && <button onClick={() => void save({ status: "reserved" })} className={line}>Bring back</button>}
        <a href={wa(r.phone, `Hi ${r.name.split(" ")[0]}, this is Stayshay about your reservation ${r.id}: ${r.listingTitle}.${!over && r.link ? (r.ownerOkAt && !r.renterConfirmedAt ? ` The owner says it is free. See it and confirm here: ${r.link}` : ` Your booking: ${r.link}`) : ""}`)} target="_blank" rel="noreferrer" className={line}><MessageCircle className="size-4" /> {!over && r.ownerOkAt && !r.renterConfirmedAt ? "Ask to confirm" : "WhatsApp"}</a>
        <span role="status" className="text-[14px] text-ink-2">{msg}</span>
      </div>
      {r.status !== "cancelled" && r.paidAt && <p className="mt-2 text-[14px] text-ink-2">Paid with Stripe. Cancelling here does not send the money back: refund it in Stripe.</p>}
    </article>
  );
}

function VisitRow({ l, pros, put }: { l: LeadRecord; pros: Pro[]; put: (l: LeadRecord) => void }) {
  const d = l.data;
  const start = { date: s(d.date), time: s(d.time), pro: s(d.pro), proPhone: s(d.proPhone), price: d.priceAed ? String(d.priceAed) : "", note: s(d.teamNote) };
  const [f, setF] = useState(start);
  const [msg, setMsg] = useState("");
  const jobs = Array.isArray(d.jobs) ? d.jobs.join(", ") : s(d.serviceName);
  const fit = pros.filter((p) => p.jobs.includes(s(d.service)));
  const save = async (p: object = {}) => {
    const j = await send("PATCH", { kind: "care", id: l.id, ...f, ...p });
    if (j.visit) put(j.visit);
    setMsg(j.ok ? "Saved" : (j.error ?? ""));
  };
  const what = `${jobs}, ${s(d.area)}, ${day(f.date)}, ${f.time}`;
  return (
    <article className="rounded-[16px] bg-white p-4 ring-1 ring-line">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h3 className="text-[16px] font-bold">{l.name}</h3>
        <span className="rounded-[8px] bg-mint px-2 py-0.5 text-[12px] font-bold text-brand">{VISIT[l.status]}</span>
        <span className="text-[14px] text-ink-2">{l.id}</span>
      </div>
      <p className="mt-1 text-[14px] font-semibold">{s(d.serviceName)}: {jobs}</p>
      <p className="mt-1 text-[14px] text-ink-2">{s(d.area)}, {Number(d.people) > 1 ? `${d.people} people` : "one person"}{d.woman ? ", asked for a woman" : ""}. +{l.phone.replace(/^\+/, "")}.{s(d.note) && ` “${s(d.note)}”`}</p>
      <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-6">
        <DayField label="Day" value={f.date} onChange={(date) => setF({ ...f, date })} />
        <PickField label="Time" value={f.time} onChange={(e) => setF({ ...f, time: e.target.value })}>{[...new Set([f.time, ...SLOTS])].map((x) => <option key={x}>{x}</option>)}</PickField>
        <TextField label="Price, AED" inputMode="numeric" value={f.price} onChange={(e) => setF({ ...f, price: e.target.value.replace(/\D/g, "").slice(0, 6) })} />
        <PickField label="Who goes" value={f.proPhone ? `${f.pro}|${f.proPhone}` : ""} onChange={(e) => { const [pro = "", proPhone = ""] = e.target.value.split("|"); setF({ ...f, pro, proPhone }); }}>
          <option value="">{fit.length ? "Choose" : "Nobody live yet"}</option>
          {f.proPhone && !fit.some((p) => p.phone === f.proPhone) && <option value={`${f.pro}|${f.proPhone}`}>{f.pro}</option>}
          {fit.map((p) => <option key={p.phone + p.title} value={`${p.name}|${p.phone}`}>{p.title}</option>)}
        </PickField>
        <TextField className="col-span-2" label="Team note (private)" value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} maxLength={500} />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {JSON.stringify(f) !== JSON.stringify(start) && <button onClick={() => void save()} className={`${btn} bg-brand text-white`}>Save changes</button>}
        {(l.status === "new" || l.status === "contacted") && <button onClick={() => void save({ status: "matched" })} className={line}>Confirm</button>}
        {l.status !== "closed" ? <button onClick={() => void save({ status: "closed" })} className={line}>Finish or cancel</button> : <button onClick={() => void save({ status: "contacted" })} className={line}>Open again</button>}
        <a href={wa(l.phone, `Hi ${l.name.split(" ")[0]}, this is Stayshay about your visit: ${what}.${f.price ? ` The price is AED ${f.price}.` : ""}${f.pro ? ` ${f.pro.split(" ")[0]} will come to you.` : ""}`)} target="_blank" rel="noreferrer" className={line}><MessageCircle className="size-4" /> Customer</a>
        {f.proPhone && <a href={wa(f.proPhone, `New visit ${l.id}: ${what}. Can you take it?`)} target="_blank" rel="noreferrer" className={line}><MessageCircle className="size-4" /> {f.pro.split(" ")[0]}</a>}
        <span role="status" className="text-[14px] text-ink-2">{msg}</span>
      </div>
    </article>
  );
}

const OPEN_HOME = new Set<string>(["pending_payment", "reserved", "paid"]);

/** Admin → Reservations: homes and care visits, open ones first. */
export function AdminReservations({ homes: h0, visits: v0, ridesOpen, services, pros }: { homes: Home[]; visits: LeadRecord[]; ridesOpen: number; services: [string, string][]; pros: Pro[] }) {
  const [homes, setHomes] = useState(h0);
  const [visits, setVisits] = useState(v0);
  const [tab, setTab] = useState<"home" | "care">(v0.some((v) => v.status === "new") || (!h0.some((r) => OPEN_HOME.has(r.status)) && v0.some((v) => v.status !== "closed")) ? "care" : "home");
  const [past, setPast] = useState(false);
  const [adding, setAdding] = useState(false);
  const [q, setQ] = useState("");
  const has = (x: string) => x.toLowerCase().includes(q.trim().toLowerCase());
  const shownHomes = useMemo(() => homes.filter((r) => OPEN_HOME.has(r.status) !== past && has(`${r.id} ${r.name} ${r.phone} ${r.listingTitle} ${r.area}`)), [homes, past, q]); // eslint-disable-line react-hooks/exhaustive-deps
  const shownVisits = useMemo(() => visits.filter((l) => (l.status === "closed") === past && has(`${l.id} ${l.name} ${l.phone} ${JSON.stringify(l.data)}`)), [visits, past, q]); // eslint-disable-line react-hooks/exhaustive-deps
  const none = tab === "home" ? !shownHomes.length : !shownVisits.length;
  const open = { home: homes.filter((r) => OPEN_HOME.has(r.status)).length, care: visits.filter((l) => l.status !== "closed").length };
  return (
    <div className="mx-auto max-w-[1240px] space-y-4 px-4 py-6 md:px-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[28px] font-bold tracking-[-0.02em]">Reservations</h1>
          <p className="mt-1 text-[14px] text-ink-2">Homes and care visits. Rides are in <Link href="/admin/rides" className="font-semibold text-ink underline underline-offset-4">Rides & cars ({ridesOpen} open)</Link>.</p>
        </div>
        <button onClick={() => setAdding(true)} className={`${btn} bg-brand text-white`}><Plus className="size-4" /> {tab === "home" ? "Home reservation" : "Care visit"}</button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {([["home", "Homes"], ["care", "Care"]] as const).map(([k, n]) => <button key={k} aria-pressed={tab === k} onClick={() => (setTab(k), setAdding(false))} className={`${btn} ${tab === k ? "bg-ink text-white" : "border border-line bg-white text-ink"}`}>{n} {open[k]}</button>)}
        <select aria-label="Which ones" value={past ? "past" : "open"} onChange={(e) => setPast(e.target.value === "past")} className="h-11 rounded-[12px] border border-line bg-white px-3 text-[14px] font-semibold"><option value="open">Open</option><option value="past">Past</option></select>
        <label className="flex h-11 min-w-[200px] flex-1 items-center gap-2 rounded-[12px] border border-line bg-white px-3 md:flex-none"><Search className="size-4 text-ink-2" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name, number, reference" aria-label="Search" className="w-full bg-transparent text-[16px] outline-none md:text-[14px]" /></label>
      </div>
      {adding && <Add key={tab} kind={tab} services={services} onClose={() => setAdding(false)} onDone={(r) => { if (r.home) setHomes((x) => [r.home!, ...x]); if (r.visit) setVisits((x) => [r.visit!, ...x]); setAdding(false); setPast(false); }} />}
      {none && <p className="rounded-[16px] bg-white p-8 text-center text-[16px] text-ink-2 ring-1 ring-line">{q ? "Nothing matches." : past ? "Nothing here yet." : "Nothing is open."}</p>}
      <div className="space-y-3">
        {tab === "home" ? shownHomes.map((r) => <HomeRow key={r.id} r={r} put={(n) => setHomes((x) => x.map((y) => (y.id === n.id ? n : y)))} />) : shownVisits.map((l) => <VisitRow key={`${l.id}${l.updatedAt}`} l={l} pros={pros} put={(n) => setVisits((x) => x.map((y) => (y.id === n.id ? n : y)))} />)}
      </div>
    </div>
  );
}
