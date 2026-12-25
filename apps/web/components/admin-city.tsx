"use client";

import { useState } from "react";
import { CITIES, cityText, type CityId } from "@/lib/city-data";

const SAMPLES = ["Massage at home in Dubai", "Home services in Dubai", "Your next room in Dubai, found for you in 24 hours."];

/** Admin → City & region: one switch for the name the whole site uses. */
export function AdminCity({ initial }: { initial: CityId }) {
  const [saved, setSaved] = useState(initial);
  const [city, setCity] = useState(initial);
  const [msg, setMsg] = useState("");
  const save = async () => {
    setMsg("Saving");
    const r = await fetch("/api/admin/settings", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ city }) }).catch(() => null);
    const j = await r?.json().catch(() => null);
    if (j?.ok) setSaved(city);
    setMsg(j?.ok ? "Saved. Pages change on their next visit." : (j?.error ?? "Could not save. Try again."));
  };
  return (
    <div className="mx-auto max-w-[760px] px-4 py-6 md:px-8">
      <h1 className="text-[28px] font-bold tracking-[-0.02em]">City & region</h1>
      <p className="mt-1 text-[16px] leading-snug text-ink-2">The city the site starts in. Visitors can still pick their own at the top of the page.</p>
      <div role="radiogroup" aria-label="City" className="mt-6 grid gap-2 sm:grid-cols-2">
        {CITIES.map((c) => (
          <label key={c.id} className={`flex h-14 cursor-pointer items-center gap-3 rounded-[12px] border bg-white px-4 text-[16px] font-semibold ${city === c.id ? "border-brand shadow-[inset_0_0_0_1px_var(--brand)]" : "border-line hover:border-brand"}`}>
            <input type="radio" name="city" checked={city === c.id} onChange={() => (setCity(c.id), setMsg(""))} className="size-5 accent-[#123d2e]" /> {c.label}
            {saved === c.id && <span className="ml-auto text-[14px] font-normal text-ink-2">Now</span>}
          </label>
        ))}
      </div>
      <h2 className="mt-7 text-[20px] font-bold">How headings will read</h2>
      <ul className="mt-2 border-b border-line text-[16px]">
        {SAMPLES.map((s) => <li key={s} className="border-t border-line py-3">{cityText(s, city)}</li>)}
      </ul>
      <p className="mt-4 text-[14px] leading-snug text-ink-2">With All UAE, titles in Google stay as they are today. When you pick another city, Google titles change to it too, so searches that name Dubai can find us less often. Pages about one area, an airport or a Dubai rule never change.</p>
      <div className="mt-5 flex items-center gap-3">
        <button onClick={() => void save()} disabled={city === saved} className="h-[52px] rounded-[12px] bg-brand px-8 text-[16px] font-bold text-white disabled:bg-line disabled:text-[#4d5c55]">Save</button>
        <span role="status" className="text-[14px] font-semibold text-brand">{msg}</span>
      </div>
    </div>
  );
}
