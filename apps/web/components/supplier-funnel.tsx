"use client";

import { useEffect, useState } from "react";
import { CITIES, type CityId } from "@/lib/city-data";
import { CARE_JOBS, CAR_TYPES, LANGUAGES, PERMITS, RATES, RIDE_JOBS, RIDE_OFFERS, blankSupplier, hasCar, hasPerson, type SupplierInput, type SupplierKind } from "@/lib/supplier-data";
import { track, trackLead, trackStep } from "./analytics";
import { useCity } from "./city";
import { PickField, TextField, fieldBox, fieldName } from "./fields";
import { FormSuccess } from "./form-success";
import { FunnelShell, OptionCard } from "./funnel";
import { PhoneField, phoneOk } from "./phone-field";
import { PhotoPicker } from "./photo-picker";
import { useMe } from "./quick-signin";

export function Chips({ items, on, onChange, label }: { items: [string, string][]; on: string[]; onChange: (v: string[]) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {items.map(([id, name]) => {
        const is = on.includes(id);
        return (
          <button key={id} type="button" aria-pressed={is} onClick={() => onChange(is ? on.filter((x) => x !== id) : [...on, id])} className={`min-h-11 rounded-[12px] border px-4 text-[14px] font-semibold text-ink ${is ? "border-lime bg-lime" : "border-line bg-white hover:border-brand"}`}>
            {name}
          </button>
        );
      })}
    </div>
  );
}

const H = ({ children }: { children: React.ReactNode }) => <h2 className="mb-2.5 mt-6 text-[16px] font-bold text-ink first:mt-0">{children}</h2>;
const Bad = ({ children }: { children?: string }) => (children ? <p role="alert" className="mt-1.5 text-[14px] text-[#b3380c]">{children}</p> : null);
const years = Array.from({ length: 22 }, (_, i) => 2027 - i);

type Step = "offer" | "car" | "photos" | "person" | "area" | "contact";
const DRAFT = (k: SupplierKind) => `stayshay:supplier-${k}`;

/** List a car, a driver or care at home. The steps follow what was chosen: a driver without a car is never asked for one. */
export function SupplierFunnel({ kind, onExit }: { kind: SupplierKind; onExit: () => void }) {
  const { id: city } = useCity();
  const { me } = useMe();
  const [f, setF] = useState<SupplierInput>(() => blankSupplier(kind));
  const [at, setAt] = useState(0);
  const [photos, setPhotos] = useState<string[]>([]);
  const [err, setErr] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState("");
  const ride = kind === "ride";
  const car = f.car ?? blankSupplier("ride").car!;
  const person = f.person ?? blankSupplier(kind).person!;
  const steps: Step[] = ride ? ["offer", ...(hasCar(f) ? (["car", "photos"] as Step[]) : []), ...(hasPerson(f) ? (["person"] as Step[]) : []), "area", "contact"] : ["offer", "person", "photos", "area", "contact"];
  const step = steps[at];

  const set = (p: Partial<SupplierInput>) => setF((x) => ({ ...x, ...p }));
  const setCar = (p: Partial<typeof car>) => setF((x) => ({ ...x, car: { ...car, ...p } }));
  const setPerson = (p: Partial<typeof person>) => setF((x) => ({ ...x, person: { ...person, ...p } }));

  // Words survive a reload; photos are too big to keep.
  useEffect(() => {
    try {
      const d = JSON.parse(sessionStorage.getItem(DRAFT(kind)) ?? "null");
      if (d?.kind === kind) return setF({ ...blankSupplier(kind), ...d });
    } catch {}
  }, [kind]);
  useEffect(() => {
    try {
      sessionStorage.setItem(DRAFT(kind), JSON.stringify(f));
    } catch {}
  }, [f, kind]);
  useEffect(() => setF((x) => (x.city ? x : { ...x, city })), [city]);
  useEffect(() => {
    if (me) setF((x) => ({ ...x, name: x.name || me.name, phone: x.phone || (me.phone ? `+${me.phone}` : ""), email: x.email || me.email }));
  }, [me]);

  const check = (): Record<string, string> => {
    if (step === "offer" && !f.jobs.length) return { jobs: "Choose at least one." };
    if (step === "car" && car.model.trim().length < 2) return { model: "Write the make and model." };
    if (step === "photos" && ride && !photos.length) return { photos: "Add at least one photo of the car." };
    if (step === "contact") return { ...(f.name.trim().length < 2 && { name: "Enter your name." }), ...(!phoneOk(f.phone) && { phone: "Enter your full WhatsApp number." }) };
    return {};
  };
  const next = async () => {
    const e = check();
    setErr(e);
    if (Object.keys(e).length) {
      track("form_error", { form_name: ride ? "list_ride" : "list_care", field: Object.keys(e)[0] });
      return;
    }
    trackStep(ride ? "list_ride" : "list_care", at + 1, step, ride ? { offer: f.offer } : {});
    if (step !== "contact") {
      setAt(at + 1);
      return window.scrollTo({ top: 0 });
    }
    setBusy(true);
    const body = new FormData();
    body.set("supplier", JSON.stringify(f));
    for (const [i, p] of photos.entries()) body.append("photos", await (await fetch(p)).blob(), `photo-${i + 1}.jpg`);
    const r = await fetch("/api/suppliers", { method: "POST", body }).catch(() => null);
    const j = (await r?.json().catch(() => null)) as { ok?: boolean; id?: string; error?: string; errors?: Record<string, string> } | null;
    setBusy(false);
    if (!j?.ok) {
      const e2 = j?.errors ?? { form: j?.error ?? "That did not send. Check your connection and try again." };
      setErr(e2);
      const back = steps.findIndex((s) => (e2.jobs && s === "offer") || (e2.model && s === "car") || (e2.photos && s === "photos"));
      if (back >= 0) setAt(back);
      return;
    }
    trackLead(ride ? "supplier_ride" : "supplier_care", { offer: f.offer ?? "care", supplier_city: f.city || "all" });
    try {
      sessionStorage.removeItem(DRAFT(kind));
    } catch {}
    setDone(j.id ?? "ok");
  };
  const image = ride ? (RIDE_OFFERS.find((o) => o.id === f.offer)?.photo ?? RIDE_OFFERS[0].photo) : "/visuals/film/care.jpg";

  if (done)
    return (
      <FunnelShell step={steps.length} total={steps.length} title="You are on the list" image={image}>
        <FormSuccess title="We have your details" refId={done} wa={`Hi Stayshay, I just listed ${ride ? (hasCar(f) ? `my ${car.model}` : "myself as a driver") : "my care services"}. Ref ${done}.`} cta="Message the team" kind="list" label={`${done} ${kind}`} className="rounded-[16px] border border-line bg-white p-5">
          Our team checks every listing. We message you on WhatsApp when it is live, or if we need a document.
        </FormSuccess>
        <button type="button" onClick={() => { setDone(""); setAt(0); setPhotos([]); setF((x) => ({ ...blankSupplier(kind, x.city), name: x.name, phone: x.phone, email: x.email })); }} className="mt-5 h-12 text-[16px] font-semibold text-ink underline underline-offset-4">
          {ride ? "Add another car or driver" : "Add another person"}
        </button>
      </FunnelShell>
    );

  const TITLE: Record<Step, [string, string?]> = {
    offer: ride ? ["What do you have?", "Free to list. Our team checks every one."] : ["What do you offer?", "Choose everything you do well."],
    car: ["Tell us about the car"],
    photos: ride ? ["Show the car", "Outside, inside and the boot. Daylight works best."] : ["Show your work", "A photo of you or your work. You can skip this."],
    person: ride ? ["Who drives?", "Customers only see the first name."] : ["Who comes to the home?", "Customers only see the first name or business name."],
    area: ["Where do you work, and for how much?", "Prices are for our team only. Leave one empty if you don’t offer it."],
    contact: ["How can we reach you?", "We message you on WhatsApp when your listing is live and when a customer asks for you. Your number stays private."],
  };
  return (
    <FunnelShell step={at + 1} total={steps.length} title={TITLE[step][0]} subtitle={TITLE[step][1]} image={image} onBack={() => (at ? setAt(at - 1) : onExit())} onNext={() => void next()} nextLabel={step === "contact" ? "Send for review" : "Continue"} busy={busy}>
      <div data-form={ride ? "list_ride" : "list_care"}>
        {step === "offer" && (
          <>
            {ride && (
              <div className="grid gap-2">
                {RIDE_OFFERS.map((o) => <OptionCard key={o.id} selected={f.offer === o.id} onClick={() => set({ offer: o.id, ...(o.id === "car_only" && { jobs: ["rental"] }) })} title={o.name} hint={o.hint} image={o.photo} />)}
              </div>
            )}
            {ride && <H>Which jobs do you take?</H>}
            <Chips label="Jobs" items={ride ? RIDE_JOBS : CARE_JOBS} on={f.jobs} onChange={(jobs) => set({ jobs })} />
            <Bad>{err.jobs}</Bad>
          </>
        )}
        {step === "car" && (
          <div className="grid gap-2">
            <TextField label="Make and model" value={car.model} onChange={(e) => setCar({ model: e.target.value })} placeholder="Toyota Highlander" maxLength={60} />
            <Bad>{err.model}</Bad>
            <div className="grid grid-cols-2 gap-2">
              <PickField label="Year" value={car.year} onChange={(e) => setCar({ year: Number(e.target.value) })}>
                <option value={0}>Choose</option>
                {years.map((y) => <option key={y}>{y}</option>)}
              </PickField>
              <PickField label="Kind" value={car.type} onChange={(e) => setCar({ type: e.target.value })}>
                {CAR_TYPES.map((t) => <option key={t}>{t}</option>)}
              </PickField>
              <PickField label="Passenger seats" value={car.seats} onChange={(e) => setCar({ seats: Number(e.target.value) })}>
                {[...Array.from({ length: 14 }, (_, i) => i + 1), 18, 22, 26, 30, 35, 50].map((n) => <option key={n}>{n}</option>)}
              </PickField>
              <PickField label="Large bags" value={car.bags} onChange={(e) => setCar({ bags: Number(e.target.value) })}>
                {Array.from({ length: 13 }, (_, i) => <option key={i}>{i}</option>)}
              </PickField>
              <TextField label="Colour" value={car.color} onChange={(e) => setCar({ color: e.target.value })} placeholder="White" maxLength={30} />
              <PickField label="Cars like this" value={car.count} onChange={(e) => setCar({ count: Number(e.target.value) })}>
                {[1, 2, 3, 4, 5, 10, 20, 50].map((n) => <option key={n} value={n}>{n >= 10 ? `${n} or more` : n}</option>)}
              </PickField>
            </div>
            <TextField label="Plate (private, optional)" value={car.plate} onChange={(e) => setCar({ plate: e.target.value })} placeholder="Only our team sees it" maxLength={20} />
          </div>
        )}
        {step === "photos" && (
          <>
            <PhotoPicker photos={photos} onChange={(p) => (setPhotos(p), setErr({}))} hint="Up to 8. The first one is the cover." />
            <Bad>{err.photos}</Bad>
          </>
        )}
        {step === "person" && (
          <>
            <div className="grid gap-2">
              {!ride && <TextField label="Business name (optional)" value={person.business} onChange={(e) => setPerson({ business: e.target.value })} maxLength={80} />}
              <TextField label={ride ? "Driver’s name" : "Name of the person"} value={person.name} onChange={(e) => setPerson({ name: e.target.value })} maxLength={60} autoComplete="off" />
              <div className="grid grid-cols-2 gap-2">
                <PickField label="Woman or man" value={person.gender} onChange={(e) => setPerson({ gender: e.target.value as "" | "woman" | "man" })}>
                  <option value="">Choose</option>
                  <option value="woman">Woman</option>
                  <option value="man">Man</option>
                </PickField>
                <PickField label="Years of work" value={person.years} onChange={(e) => setPerson({ years: Number(e.target.value) })}>
                  <option value={0}>Choose</option>
                  {Array.from({ length: 30 }, (_, i) => <option key={i + 1}>{i + 1}</option>)}
                </PickField>
              </div>
              <PickField label={ride ? "Permit to drive passengers" : "Licence for this work"} value={person.permit} onChange={(e) => setPerson({ permit: e.target.value })}>
                <option value="">Choose</option>
                {PERMITS.map(([k, n]) => <option key={k} value={k}>{n}</option>)}
              </PickField>
            </div>
            <H>Languages</H>
            <Chips label="Languages" items={LANGUAGES.map((l) => [l, l])} on={person.languages} onChange={(languages) => setPerson({ languages })} />
          </>
        )}
        {step === "area" && (
          <>
            <div className="grid gap-2">
              <PickField label="City" value={f.city} onChange={(e) => set({ city: e.target.value as CityId })}>
                {CITIES.map((c) => <option key={c.id} value={c.id}>{c.id ? c.label : "Anywhere in the UAE"}</option>)}
              </PickField>
              <TextField label="Areas (optional)" value={f.areas} onChange={(e) => set({ areas: e.target.value })} placeholder="The areas you reach easily" maxLength={200} />
            </div>
            <H>Your price in AED</H>
            <div className="grid grid-cols-2 gap-2">
              {RATES[kind].map(([k, name]) => <TextField key={k} label={name} inputMode="numeric" value={f.rates[k] || ""} onChange={(e) => set({ rates: { ...f.rates, [k]: Number(e.target.value.replace(/\D/g, "").slice(0, 6)) || undefined } })} placeholder="0" />)}
            </div>
            <H>Anything else? (optional)</H>
            <textarea aria-label="Anything else" value={f.about} onChange={(e) => set({ about: e.target.value })} maxLength={1200} rows={4} placeholder={ride ? "Child seat, Wi-Fi, hours you work" : "What you bring, hours you work, training"} className="w-full rounded-[12px] border border-line bg-white p-4 text-[16px] outline-none placeholder:text-[#5d6d65] focus:border-brand focus:ring-2 focus:ring-lime" />
          </>
        )}
        {step === "contact" && (
          <div className="grid gap-2">
            <TextField label="Your name" value={f.name} onChange={(e) => set({ name: e.target.value })} autoComplete="name" maxLength={60} />
            <Bad>{err.name}</Bad>
            <div className={fieldBox}>
              <span className={fieldName}>WhatsApp number</span>
              <PhoneField bare value={f.phone} onChange={(phone) => set({ phone })} invalid={!!err.phone} />
            </div>
            <Bad>{err.phone}</Bad>
            <TextField label="Email (optional)" type="email" value={f.email} onChange={(e) => set({ email: e.target.value })} autoComplete="email" maxLength={200} />
            <Bad>{err.form}</Bad>
            <p className="mt-2 text-[14px] leading-snug text-ink-2">Nothing goes public until our team has checked it. We may ask for {ride ? "the car card, insurance and driving permit" : "an ID and your licence"} on WhatsApp.</p>
          </div>
        )}
      </div>
    </FunnelShell>
  );
}
