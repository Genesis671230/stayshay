"use client";

import { useState } from "react";
import { AREAS } from "@stayshay/core/src/client.ts";
import { PROPERTIES, SERVICES, type Property, type Service } from "@/lib/landlord";
import { stayshayWhatsapp } from "@/lib/contact";
import { track } from "./analytics";

const field = "w-full rounded-[12px] border border-line bg-white px-3.5 py-3 text-[15px] focus:border-brand focus:outline-none";
const chip = (on: boolean) => `h-10 rounded-full border px-4 text-[14px] font-medium transition ${on ? "border-brand bg-brand text-white" : "border-line bg-white hover:border-brand"}`;

export function LandlordForm({ initialService = "tenant" }: { initialService?: Service }) {
  const [property, setProperty] = useState<Property>("studio");
  const [service, setService] = useState<Service>(initialService);
  const [areaSlug, setArea] = useState("");
  const [rent, setRent] = useState("");
  const [units, setUnits] = useState("1");
  const [furnished, setFurnished] = useState(false);
  const [vacantFrom, setVacant] = useState("");
  const [note, setNote] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const err = (k: string) => (errors[k] ? <span className="mt-1 block text-[12.5px] text-warn">{errors[k]}</span> : null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const res = await fetch("/api/landlords", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ property, service, areaSlug, rent, units, furnished, vacantFrom, note, name, phone, website }) }).catch(() => null);
    const j = (await res?.json().catch(() => null)) as { ok?: boolean; errors?: Record<string, string> } | null;
    setBusy(false);
    if (j?.ok) {
      setSent(true);
      track("generate_lead", { method: "landlord_proposal", service });
    } else setErrors(j?.errors ?? { phone: "Couldn't send. Try WhatsApp instead." });
  };

  if (sent)
    return (
      <div className="rounded-[24px] bg-white p-6 ring-1 ring-line">
        <p className="text-[20px] font-bold">Got it. We&apos;ll WhatsApp you within the hour.</p>
        <p className="mt-2 text-[15px] text-ink-2">Send 4 to 8 photos of the place on WhatsApp so we can price it and start straight away.</p>
        <a href={stayshayWhatsapp(`Hi Stayshay, I just asked for a landlord proposal (${SERVICES[service]}, ${PROPERTIES[property]}). Here are my photos:`)} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex h-11 items-center rounded-[12px] bg-[#25d366] px-5 text-[15px] font-bold text-[#06190f]">
          Send photos on WhatsApp
        </a>
      </div>
    );

  return (
    <form onSubmit={submit} className="grid gap-5 rounded-[24px] bg-white p-5 ring-1 ring-line md:p-7">
      <div>
        <p className="text-[14px] font-semibold">What do you need?</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {(Object.keys(SERVICES) as Service[]).map((k) => (
            <button type="button" key={k} onClick={() => setService(k)} className={chip(service === k)}>
              {SERVICES[k]}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="text-[14px] font-semibold">What do you own?</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {(Object.keys(PROPERTIES) as Property[]).map((k) => (
            <button type="button" key={k} onClick={() => setProperty(k)} className={chip(property === k)}>
              {PROPERTIES[k]}
            </button>
          ))}
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block text-[14px] font-semibold">
          Area
          <select value={areaSlug} onChange={(e) => setArea(e.target.value)} className={`${field} mt-1.5`}>
            <option value="">Choose…</option>
            {[...AREAS].sort((a, b) => a.name.localeCompare(b.name)).map((a) => (
              <option key={a.slug} value={a.slug}>
                {a.name}
              </option>
            ))}
          </select>
          {err("areaSlug")}
        </label>
        <label className="block text-[14px] font-semibold">
          Rent asked (AED / month)
          <input inputMode="numeric" value={rent} onChange={(e) => setRent(e.target.value.replace(/\D/g, ""))} placeholder="4500" className={`${field} mt-1.5`} />
          {err("rent")}
        </label>
        <label className="block text-[14px] font-semibold">
          Units
          <input inputMode="numeric" value={units} onChange={(e) => setUnits(e.target.value.replace(/\D/g, ""))} className={`${field} mt-1.5`} />
          {err("units")}
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-[14px] font-semibold">
          Free from (optional)
          <input type="date" value={vacantFrom} onChange={(e) => setVacant(e.target.value)} className={`${field} mt-1.5`} />
        </label>
        <label className="flex items-center gap-2 self-end pb-3 text-[14px] font-semibold">
          <input type="checkbox" checked={furnished} onChange={(e) => setFurnished(e.target.checked)} className="size-4 accent-[#123d2e]" /> Already furnished
        </label>
      </div>
      <label className="block text-[14px] font-semibold">
        Anything else (optional)
        <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} placeholder="Building name, parking, chiller, who it suits…" className={`${field} mt-1.5`} />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-[14px] font-semibold">
          Your name
          <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className={`${field} mt-1.5`} />
          {err("name")}
        </label>
        <label className="block text-[14px] font-semibold">
          WhatsApp number
          <input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" autoComplete="tel" placeholder="05x xxx xxxx" className={`${field} mt-1.5`} />
          {err("phone")}
        </label>
      </div>
      <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} className="hidden" aria-hidden />
      {err("property")}
      {err("service")}
      <button disabled={busy} className="h-12 rounded-[14px] bg-brand text-[16px] font-bold text-white hover:bg-brand-deep disabled:opacity-60">
        {busy ? "Sending…" : "Get my proposal"}
      </button>
      <p className="text-center text-[12.5px] text-muted">Free, no obligation. You hear from a person on WhatsApp, usually within the hour.</p>
    </form>
  );
}
