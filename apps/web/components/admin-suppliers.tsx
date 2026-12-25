"use client";

import { useMemo, useState } from "react";
import { Archive, Car, Check, EyeOff, MessageCircle, Pencil, Plus, Search, Undo2 } from "lucide-react";
import { CITIES, cityOf, type CityId } from "@/lib/city-data";
import { CARE_JOBS, CAR_TYPES, LANGUAGES, PERMITS, RATES, RIDE_JOBS, RIDE_OFFERS, STATUS_NAME, blankSupplier, hasCar, hasPerson, jobName, supplierTitle, type RideOffer, type Supplier, type SupplierInput, type SupplierKind, type SupplierStatus } from "@/lib/supplier-data";
import { PickField, TextField, fieldBox, fieldName } from "./fields";
import { PhoneField } from "./phone-field";
import { PhotoPicker } from "./photo-picker";
import { Chips } from "./supplier-funnel";

const btn = "inline-flex h-11 items-center gap-1.5 rounded-[12px] px-3.5 text-[14px] font-semibold";
const line = `${btn} border border-line bg-white text-ink hover:border-ink`;
const TONE: Record<SupplierStatus, string> = { pending: "bg-[#fff3cd] text-[#7a5600]", live: "bg-mint text-brand", hidden: "bg-surface text-ink-2", archived: "bg-surface text-ink-2" };
type Draft = SupplierInput & { id?: string; photos: string[]; adminNote?: string };

function Editor({ start, onSaved, onClose }: { start: Draft; onSaved: (s: Supplier) => void; onClose: () => void }) {
  const [f, setF] = useState<Draft>(start);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const car = f.car ?? blankSupplier("ride").car!;
  const person = f.person ?? blankSupplier(f.kind).person!;
  const set = (p: Partial<Draft>) => setF((x) => ({ ...x, ...p }));
  const setCar = (p: Partial<typeof car>) => set({ car: { ...car, ...p } });
  const setPerson = (p: Partial<typeof person>) => set({ person: { ...person, ...p } });
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    const body = new FormData();
    body.set("supplier", JSON.stringify({ ...f, photos: f.photos.filter((p) => p.startsWith("/")) }));
    for (const [i, p] of f.photos.filter((x) => x.startsWith("data:")).entries()) body.append("photos", await (await fetch(p)).blob(), `photo-${i + 1}.jpg`);
    const r = await fetch("/api/admin/suppliers", { method: "POST", body }).catch(() => null);
    const j = await r?.json().catch(() => null);
    setBusy(false);
    if (j?.ok) onSaved(j.supplier);
    else setMsg(j?.error ?? "Could not save. Try again.");
  };
  return (
    <form onSubmit={save} className="space-y-4 rounded-[16px] border border-brand bg-white p-4 md:p-5">
      <h2 className="text-[20px] font-bold">{f.id ? `Edit ${supplierTitle(f)}` : f.kind === "ride" ? "Add a car or driver" : "Add a care professional"}</h2>
      {f.kind === "ride" && (
        <PickField label="What is it" value={f.offer} onChange={(e) => set({ offer: e.target.value as RideOffer })}>
          {RIDE_OFFERS.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
        </PickField>
      )}
      <Chips label="Jobs" items={f.kind === "ride" ? RIDE_JOBS : CARE_JOBS} on={f.jobs} onChange={(jobs) => set({ jobs })} />
      <PhotoPicker photos={f.photos} onChange={(photos) => set({ photos })} />
      {hasCar(f) && (
        <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
          <TextField label="Make and model" value={car.model} onChange={(e) => setCar({ model: e.target.value })} />
          <TextField label="Year" inputMode="numeric" value={car.year || ""} onChange={(e) => setCar({ year: Number(e.target.value.replace(/\D/g, "")) })} />
          <PickField label="Kind" value={car.type} onChange={(e) => setCar({ type: e.target.value })}>{CAR_TYPES.map((t) => <option key={t}>{t}</option>)}</PickField>
          <TextField label="Colour" value={car.color} onChange={(e) => setCar({ color: e.target.value })} />
          <TextField label="Passenger seats" inputMode="numeric" value={car.seats || ""} onChange={(e) => setCar({ seats: Number(e.target.value.replace(/\D/g, "")) })} />
          <TextField label="Large bags" inputMode="numeric" value={car.bags || ""} onChange={(e) => setCar({ bags: Number(e.target.value.replace(/\D/g, "")) })} />
          <TextField label="Cars like this" inputMode="numeric" value={car.count || ""} onChange={(e) => setCar({ count: Number(e.target.value.replace(/\D/g, "")) })} />
          <TextField label="Plate (private)" value={car.plate} onChange={(e) => setCar({ plate: e.target.value })} />
        </div>
      )}
      {hasPerson(f) && (
        <>
          <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
            <TextField label={f.kind === "ride" ? "Driver" : "Professional"} value={person.name} onChange={(e) => setPerson({ name: e.target.value })} />
            {f.kind === "care" && <TextField label="Business" value={person.business} onChange={(e) => setPerson({ business: e.target.value })} />}
            <PickField label="Woman or man" value={person.gender} onChange={(e) => setPerson({ gender: e.target.value as "" })}><option value="">Not said</option><option value="woman">Woman</option><option value="man">Man</option></PickField>
            <TextField label="Years of work" inputMode="numeric" value={person.years || ""} onChange={(e) => setPerson({ years: Number(e.target.value.replace(/\D/g, "")) })} />
            <PickField label="Permit or licence" value={person.permit} onChange={(e) => setPerson({ permit: e.target.value })}><option value="">Not said</option>{PERMITS.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</PickField>
          </div>
          <Chips label="Languages" items={LANGUAGES.map((l) => [l, l])} on={person.languages} onChange={(languages) => setPerson({ languages })} />
        </>
      )}
      <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
        <PickField label="City" value={f.city} onChange={(e) => set({ city: e.target.value as CityId })}>{CITIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</PickField>
        <TextField label="Areas" value={f.areas} onChange={(e) => set({ areas: e.target.value })} />
        {RATES[f.kind].map(([k, n]) => <TextField key={k} label={`${n}, AED`} inputMode="numeric" value={f.rates[k] || ""} onChange={(e) => set({ rates: { ...f.rates, [k]: Number(e.target.value.replace(/\D/g, "")) || undefined } })} />)}
      </div>
      <div className="grid gap-2 md:grid-cols-3">
        <TextField label="Contact name" value={f.name} onChange={(e) => set({ name: e.target.value })} />
        <div className={fieldBox}><span className={fieldName}>WhatsApp number</span><PhoneField bare value={f.phone} onChange={(phone) => set({ phone })} /></div>
        <TextField label="Email" type="email" value={f.email} onChange={(e) => set({ email: e.target.value })} />
      </div>
      <TextField label="What they told us" value={f.about} onChange={(e) => set({ about: e.target.value })} />
      <TextField label="Team note (private)" value={f.adminNote ?? ""} onChange={(e) => set({ adminNote: e.target.value })} />
      <div className="flex flex-wrap items-center gap-2">
        <button disabled={busy} className={`${btn} bg-brand px-6 text-white disabled:opacity-60`}>{busy ? "Saving" : "Save"}</button>
        <button type="button" onClick={onClose} className={line}>Cancel</button>
        {msg && <span role="alert" className="text-[14px] text-[#b3380c]">{msg}</span>}
      </div>
    </form>
  );
}

const PAST: Record<SupplierStatus, string> = { live: "is live now", hidden: "is hidden from the site", archived: "is archived", pending: "is back in review" };

/** Admin → Cars, drivers & care: everything people sent from /list, plus what the team adds. */
export function AdminSuppliers({ initial }: { initial: Supplier[] }) {
  const [all, setAll] = useState(initial);
  const [tab, setTab] = useState<SupplierStatus>(initial.some((s) => s.status === "pending") ? "pending" : "live");
  const [kind, setKind] = useState<SupplierKind | "">("");
  const [q, setQ] = useState("");
  const [edit, setEdit] = useState<Draft | null>(null);
  const [said, setSaid] = useState("");
  const put = (s: Supplier) => setAll((l) => (l.some((x) => x.id === s.id) ? l.map((x) => (x.id === s.id ? s : x)) : [s, ...l]));
  const move = async (s: Supplier, status: SupplierStatus) => {
    const r = await fetch("/api/admin/suppliers", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: s.id, status }) }).catch(() => null);
    const j = await r?.json().catch(() => null);
    if (j?.ok) put(j.supplier);
    setSaid(j?.ok ? `${supplierTitle(s)} ${PAST[status]}.` : (j?.error ?? "Could not save. Try again."));
  };
  const shown = useMemo(() => all.filter((s) => s.status === tab && (!kind || s.kind === kind) && `${s.id} ${supplierTitle(s)} ${s.name} ${s.phone} ${s.areas} ${s.jobs.join(" ")}`.toLowerCase().includes(q.trim().toLowerCase())), [all, tab, kind, q]);
  return (
    <div className="mx-auto max-w-[1240px] space-y-4 px-4 py-6 md:px-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[28px] font-bold tracking-[-0.02em]">Cars, drivers & care</h1>
          <p className="mt-1 text-[14px] text-ink-2">What people list with us. Only the ones set live show on the ride and care pages, without a phone number.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setEdit({ ...blankSupplier("ride"), photos: [] })} className={`${btn} bg-brand text-white`}><Plus className="size-4" /> Car or driver</button>
          <button onClick={() => setEdit({ ...blankSupplier("care"), photos: [] })} className={`${btn} bg-brand text-white`}><Plus className="size-4" /> Care</button>
        </div>
      </div>
      {edit && !edit.id && <Editor key={edit.kind} start={edit} onClose={() => setEdit(null)} onSaved={(s) => (put(s), setEdit(null), setTab(s.status), setSaid(`${supplierTitle(s)} is saved. Set it live when it is ready.`))} />}
      <div className="flex flex-wrap items-center gap-2">
        {(Object.keys(STATUS_NAME) as SupplierStatus[]).map((s) => (
          <button key={s} onClick={() => setTab(s)} aria-pressed={tab === s} className={`${btn} ${tab === s ? "bg-ink text-white" : "border border-line bg-white text-ink"}`}>{STATUS_NAME[s]} {all.filter((x) => x.status === s).length}</button>
        ))}
        <select aria-label="Kind" value={kind} onChange={(e) => setKind(e.target.value as SupplierKind)} className="h-11 rounded-[12px] border border-line bg-white px-3 text-[14px] font-semibold"><option value="">Rides and care</option><option value="ride">Rides</option><option value="care">Care</option></select>
        <label className="flex h-11 min-w-[200px] flex-1 items-center gap-2 rounded-[12px] border border-line bg-white px-3 md:flex-none"><Search className="size-4 text-ink-2" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name, car, area, number" aria-label="Search" className="w-full bg-transparent text-[16px] outline-none md:text-[14px]" /></label>
      </div>
      <p role="status" className="text-[14px] font-semibold text-brand empty:hidden">{said}</p>
      {!shown.length && <p className="rounded-[16px] bg-white p-8 text-center text-[16px] text-ink-2 ring-1 ring-line">{q || kind ? "Nothing matches." : tab === "pending" ? "Nothing is waiting for review." : `Nothing is ${tab} yet.`}</p>}
      <div className="space-y-3">
        {shown.map((s) =>
          edit?.id === s.id ? (
            <Editor key={s.id} start={edit} onClose={() => setEdit(null)} onSaved={(x) => (put(x), setEdit(null), setSaid(`${supplierTitle(x)} is saved.`))} />
          ) : (
            <article key={s.id} className="flex flex-col gap-4 rounded-[16px] bg-white p-4 ring-1 ring-line md:flex-row">
              <div className="relative h-[150px] w-full shrink-0 overflow-hidden rounded-[12px] bg-surface md:w-[200px]">
                {/* eslint-disable-next-line @next/next/no-img-element -- uploaded photo */}
                {s.photos[0] ? <img src={s.photos[0]} alt="" className="size-full object-cover" /> : <Car className="absolute inset-0 m-auto size-8 text-ink-2" />}
                {s.photos.length > 1 && <span className="absolute bottom-2 right-2 rounded-[8px] bg-white px-2 py-0.5 text-[12px] font-bold">{s.photos.length} photos</span>}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-[20px] font-bold leading-tight">{supplierTitle(s)}</h2>
                  <span className={`rounded-[8px] px-2 py-0.5 text-[12px] font-bold ${TONE[s.status]}`}>{STATUS_NAME[s.status]}</span>
                  <span className="text-[14px] text-ink-2">{s.id}, {new Date(s.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Dubai" })}</span>
                </div>
                <p className="mt-1 text-[14px] text-ink">{s.kind === "ride" ? RIDE_OFFERS.find((o) => o.id === s.offer)?.name : "Care at home"}: {s.jobs.map((j) => jobName(s.kind, j)).join(", ")}</p>
                <p className="mt-1 text-[14px] leading-relaxed text-ink-2">
                  {[
                    s.car && [s.car.type, `${s.car.seats} seats`, `${s.car.bags} bags`, s.car.color, s.car.plate && `plate ${s.car.plate}`, s.car.count > 1 && `${s.car.count} cars`].filter(Boolean).join(", "),
                    s.person && [s.person.name, s.person.gender, s.person.years ? `${s.person.years} years` : "", s.person.permit && `permit: ${PERMITS.find(([k]) => k === s.person!.permit)?.[1].toLowerCase()}`, s.person.languages.join(", ")].filter(Boolean).join(", "),
                    [cityOf(s.city).label, s.areas].filter(Boolean).join(": "),
                    RATES[s.kind].filter(([k]) => s.rates[k]).map(([k, n]) => `${n} AED ${s.rates[k]!.toLocaleString("en-US")}`).join(", "),
                    s.about && `“${s.about}”`,
                    s.adminNote && `Note: ${s.adminNote}`,
                  ].filter(Boolean).map((t) => <span key={String(t)} className="block">{t}</span>)}
                </p>
                <p className="mt-1 text-[14px] font-semibold">{s.name}, +{s.phone}{s.email && `, ${s.email}`}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {(s.status === "pending" || s.status === "hidden") && <button onClick={() => void move(s, "live")} className={`${btn} bg-brand text-white`}><Check className="size-4" /> Set live</button>}
                  {s.status === "live" && <button onClick={() => void move(s, "hidden")} className={line}><EyeOff className="size-4" /> Hide</button>}
                  <button onClick={() => setEdit(s)} className={line}><Pencil className="size-4" /> Edit</button>
                  <a href={`https://wa.me/${s.phone}?text=${encodeURIComponent(`Hi ${s.name.split(" ")[0]}, this is Stayshay about your listing ${s.id}: ${supplierTitle(s)}.`)}`} target="_blank" rel="noreferrer" className={line}><MessageCircle className="size-4" /> WhatsApp</a>
                  {s.status === "archived" ? <button onClick={() => void move(s, "pending")} className={line}><Undo2 className="size-4" /> Bring back</button> : <button onClick={() => void move(s, "archived")} className={line}><Archive className="size-4" /> Archive</button>}
                </div>
              </div>
            </article>
          ),
        )}
      </div>
    </div>
  );
}
