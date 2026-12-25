"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { PhotoHero, h2, wrap } from "./blocks";
import { SLOTS } from "./care-order";
import { DayField, PickField, TextField, mainButton, onWhite, useToday } from "./fields";
import { trackClick } from "./track";

const CHIPS = ["Woman therapist", "Man therapist", "Two people", "Older relative", "Late evening"];

/** The care page's form and, further down, what matters to them. Both travel to the treatment's own order form. */
export function CareStart({ treatments, photo, children }: { treatments: { slug: string; name: string }[]; photo: string; children: React.ReactNode }) {
  const router = useRouter();
  const today = useToday();
  const [f, setF] = useState({ job: "", area: "", date: "", time: SLOTS[2] });
  const [on, setOn] = useState<string[]>([]);
  const [ask, setAsk] = useState(false);
  const toggle = (c: string) => {
    setOn((x) => (x.includes(c) ? x.filter((y) => y !== c) : [...x.filter((y) => !(/therapist/.test(c) && /therapist/.test(y))), c]));
    if (c === "Late evening") setF((x) => ({ ...x, time: on.includes(c) ? SLOTS[2] : SLOTS[3] }));
  };
  const go = () => {
    if (!f.job) {
      setAsk(true);
      return document.getElementById("care-job")?.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }
    const note = on.filter((c) => c === "Man therapist" || c === "Older relative").join(", ");
    const p = new URLSearchParams(Object.entries({ area: f.area.trim(), date: f.date, time: f.time, note, woman: on.includes("Woman therapist") ? "1" : "", people: on.includes("Two people") ? "2" : "" }).filter(([, v]) => v));
    trackClick("care_start", f.job);
    router.push(`/services/${f.job}?${p}#order`);
  };
  return (
    <>
      <PhotoHero photo={photo} title="Your appointment is at home" sub="Hair, massage, nails, skin and physiotherapy.">
        <form
          id="care-job"
          className="grid gap-2 rounded-[16px] bg-white p-4 shadow-[0_8px_24px_rgb(11_42_31/0.10)]"
          onSubmit={(e) => {
            e.preventDefault();
            go();
          }}
        >
          <PickField label="Treatment" value={f.job} onChange={(e) => (setF({ ...f, job: e.target.value }), setAsk(false))}>
            <option value="" disabled>Choose one</option>
            {treatments.map((t) => <option key={t.slug} value={t.slug}>{t.name}</option>)}
          </PickField>
          {ask && <p role="alert" className="text-[14px] text-[#b3380c]">Choose a treatment first.</p>}
          <TextField label="Where" placeholder="Your area" value={f.area} onChange={(e) => setF({ ...f, area: e.target.value })} maxLength={60} />
          <div className="grid grid-cols-2 gap-2">
            <DayField label="Day" value={f.date} min={today} onChange={(date) => setF({ ...f, date })} />
            <PickField label="Time" value={f.time} onChange={(e) => setF({ ...f, time: e.target.value })}>
              {SLOTS.map((s) => <option key={s} value={s}>{s.replace(/ \(.*/, "")}</option>)}
            </PickField>
          </div>
          <button type="submit" className={`${mainButton} ${onWhite}`}>Choose a time</button>
        </form>
      </PhotoHero>
      {children}
      <section className={`${wrap} pt-11 md:pt-16`}>
        <h2 className={h2}>Tell us what matters</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {CHIPS.map((c) => (
            <button key={c} type="button" aria-pressed={on.includes(c)} onClick={() => toggle(c)} className={`h-11 rounded-[12px] border px-4 text-[14px] font-semibold text-ink ${on.includes(c) ? "border-lime bg-lime" : "border-line bg-white hover:border-brand"}`}>
              {c}
            </button>
          ))}
        </div>
        {on.length > 0 && <button type="button" onClick={go} className={`mt-4 md:w-[280px] ${mainButton} ${onWhite}`}>Choose a time</button>}
      </section>
    </>
  );
}
