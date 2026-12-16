"use client";

import { useState } from "react";
import { PRESALE_PACKAGES, suggestPackage, type PresalePackageId } from "@/lib/presale-packages";
import { stayshayWhatsapp } from "@/lib/contact";
import { track } from "./analytics";

const SITUATIONS = ["Already in the UAE", "Arriving in the next 30 days", "Relocating with family or company"];
const NEEDS = ["Bed space", "Partition", "Private room", "Studio", "Apartment / 1BR"];
const TRIED = ["Dubizzle / Property Finder", "Facebook groups", "An agent", "Friends", "Nothing yet"];
const WORRIES = ["Getting scammed", "Budget", "Time: I need it fast", "Commute to work", "Ladies only / safety"];

function Chips({ options, value, onChange, multi }: { options: string[]; value: string[]; onChange: (v: string[]) => void; multi?: boolean }) {
  return (
    <div className="mt-2 flex flex-wrap gap-2">
      {options.map((o) => {
        const on = value.includes(o);
        return (
          <button
            key={o}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(multi ? (on ? value.filter((x) => x !== o) : [...value, o]) : [o])}
            className={`rounded-full px-3.5 py-2 text-[14px] font-semibold ring-1 transition-colors ${on ? "bg-brand text-white ring-brand" : "bg-white text-ink ring-line hover:ring-brand/50"}`}
          >
            {o}
          </button>
        );
      })}
    </div>
  );
}

const label = "text-[13.5px] font-bold text-ink";
const input = "mt-1.5 h-12 w-full rounded-[14px] border border-line bg-white px-4 text-[15px] outline-none focus:border-brand";

/** Two steps: the qualifying questions, then the package and payment. Free options stay one tap away. */
export function PresaleForm({ cancelled }: { cancelled?: boolean }) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [situation, setSituation] = useState<string[]>([]);
  const [need, setNeed] = useState<string[]>([]);
  const [tried, setTried] = useState<string[]>([]);
  const [worry, setWorry] = useState<string[]>([]);
  const [f, setF] = useState({ area: "", budget: "", moveIn: "", name: "", phone: "", email: "", note: "", website: "" });
  const [pkg, setPkg] = useState<PresalePackageId>("match");
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [doneId, setDoneId] = useState("");
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  const next = () => {
    if (!need.length) return setErrors({ need: "Pick what you're looking for" });
    setErrors({});
    setPkg(suggestPackage(need[0], situation[0] ?? ""));
    setStep(2);
    track("presale_step", { step: 2, need: need[0] });
  };

  async function submit(packageId: PresalePackageId | "free") {
    setBusy(true);
    setErrors({});
    const r = await fetch("/api/presale", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...f, situation: situation[0] ?? "", need: need[0] ?? "", tried, worry: worry[0] ?? "", packageId, page: location.pathname }),
    }).catch(() => null);
    const j = (await r?.json().catch(() => null)) as { ok?: boolean; id?: string; payUrl?: string | null; errors?: Record<string, string>; error?: string } | null;
    setBusy(false);
    if (!j?.ok) return setErrors(j?.errors ?? { form: j?.error ?? "Something went wrong. Please WhatsApp us." });
    track(packageId === "free" ? "generate_lead" : "begin_checkout", { method: "presale", label: packageId });
    if (j.payUrl) return void (location.href = j.payUrl);
    setDoneId(j.id ?? "");
    setStep(3);
  }

  if (step === 3)
    return (
      <div className="rounded-[26px] bg-white p-6 text-center ring-1 ring-line md:p-8">
        <p className="mx-auto grid size-14 place-items-center rounded-full bg-mint text-[26px] text-brand">✓</p>
        <h3 className="font-display mt-4 text-[26px]">Got it{f.name ? `, ${f.name.split(" ")[0]}` : ""}. We&apos;re on it.</h3>
        <p className="mt-2 text-[15px] text-ink-2">A real person will WhatsApp you options today. Ref <b>{doneId}</b>.</p>
        <a
          href={stayshayWhatsapp(`Hi Stayshay, I just asked for move-in options (ref ${doneId}). ${need[0] ?? ""}${f.area ? ` near ${f.area}` : ""}${f.budget ? `, budget AED ${f.budget}` : ""}.`)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex h-12 items-center rounded-full bg-[#25D366] px-6 text-[15px] font-bold text-white"
        >
          Say hi on WhatsApp now
        </a>
      </div>
    );

  return (
    <div className="rounded-[26px] bg-white p-5 ring-1 ring-line md:p-8">
      {cancelled && <p className="mb-4 rounded-[14px] bg-[#fff4e5] p-3 text-[14px] text-ink-2">Payment not finished. Your answers are saved; pick a package again or ask for free options.</p>}
      <p className="text-[12.5px] font-extrabold uppercase tracking-[0.14em] text-[#e0431f]">Step {step} of 2</p>

      {step === 1 && (
        <div className="mt-3 space-y-5">
          <div>
            <p className={label}>Where are you right now?</p>
            <Chips options={SITUATIONS} value={situation} onChange={setSituation} />
          </div>
          <div>
            <p className={label}>What are you looking for?</p>
            <Chips options={NEEDS} value={need} onChange={setNeed} />
            {errors.need && <p className="mt-1 text-[13px] text-[#c62828]">{errors.need}</p>}
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <label className="block">
              <span className={label}>Area or office location</span>
              <input className={input} value={f.area} onChange={set("area")} placeholder="e.g. Business Bay office" />
            </label>
            <label className="block">
              <span className={label}>Max rent a month (AED)</span>
              <input className={input} inputMode="numeric" value={f.budget} onChange={set("budget")} placeholder="e.g. 2500" />
            </label>
            <label className="block">
              <span className={label}>Move-in date</span>
              <input className={input} type="date" value={f.moveIn} onChange={set("moveIn")} />
            </label>
          </div>
          <div>
            <p className={label}>What have you already tried?</p>
            <Chips options={TRIED} value={tried} onChange={setTried} multi />
          </div>
          <div>
            <p className={label}>What worries you most?</p>
            <Chips options={WORRIES} value={worry} onChange={setWorry} />
          </div>
          <button type="button" onClick={next} className="inline-flex h-13 w-full items-center justify-center rounded-full bg-brand px-7 py-3.5 text-[16px] font-bold text-white md:w-auto">
            Show me my options →
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="mt-3">
          <p className="text-[15px] text-ink-2">Based on your answers we suggest <b className="text-ink">{PRESALE_PACKAGES.find((p) => p.id === pkg)?.name}</b>. Pick any one.</p>
          <div className="mt-4 grid gap-3 lg:grid-cols-3">
            {PRESALE_PACKAGES.map((p) => {
              const on = p.id === pkg;
              return (
                <button key={p.id} type="button" onClick={() => setPkg(p.id)} aria-pressed={on} className={`rounded-[20px] p-4 text-left ring-2 transition-colors ${on ? "bg-mint/60 ring-brand" : "bg-white ring-line hover:ring-brand/40"}`}>
                  <span className="text-[11.5px] font-extrabold uppercase tracking-[0.1em] text-brand">{p.tag}</span>
                  <p className="mt-1 text-[17px] font-bold text-ink">{p.name}</p>
                  <p className="text-[26px] font-extrabold tracking-[-0.02em] text-ink">AED {p.priceAed.toLocaleString("en-US")}</p>
                  <p className="mt-1 text-[13px] text-muted">{p.who}</p>
                </button>
              );
            })}
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <label className="block">
              <span className={label}>Your name</span>
              <input className={input} value={f.name} onChange={set("name")} autoComplete="name" />
              {errors.name && <span className="mt-1 block text-[13px] text-[#c62828]">{errors.name}</span>}
            </label>
            <label className="block">
              <span className={label}>WhatsApp number</span>
              <input className={input} value={f.phone} onChange={set("phone")} inputMode="tel" autoComplete="tel" placeholder="+971 or your number abroad" />
              {errors.phone && <span className="mt-1 block text-[13px] text-[#c62828]">{errors.phone}</span>}
            </label>
            <label className="block">
              <span className={label}>Email (for the receipt)</span>
              <input className={input} value={f.email} onChange={set("email")} type="email" autoComplete="email" />
            </label>
          </div>
          <input className="hidden" tabIndex={-1} autoComplete="off" value={f.website} onChange={set("website")} aria-hidden />
          <label className="mt-4 block">
            <span className={label}>Anything else? (optional)</span>
            <textarea className={`${input} h-20 py-3`} value={f.note} onChange={set("note")} placeholder="Ladies only, near metro, parking, pets…" />
          </label>
          {errors.form && <p className="mt-3 text-[14px] text-[#c62828]">{errors.form}</p>}
          <div className="mt-5 flex flex-col gap-3 md:flex-row md:items-center">
            <button type="button" disabled={busy} onClick={() => submit(pkg)} className="inline-flex h-13 items-center justify-center rounded-full bg-[#ff5a36] px-7 py-3.5 text-[16px] font-bold text-white shadow-lg disabled:opacity-60">
              {busy ? "Opening secure checkout…" : `Pay AED ${PRESALE_PACKAGES.find((p) => p.id === pkg)?.priceAed.toLocaleString("en-US")} and start my search`}
            </button>
            <button type="button" disabled={busy} onClick={() => submit("free")} className="text-[14.5px] font-semibold text-brand underline underline-offset-4">
              Not ready? Send me 3 free options first
            </button>
          </div>
          <p className="mt-3 text-[13px] text-muted">
            Card payment by Stripe. {PRESALE_PACKAGES.find((p) => p.id === pkg)?.guarantee} <button type="button" className="underline" onClick={() => setStep(1)}>Change answers</button>
          </p>
        </div>
      )}
    </div>
  );
}
