"use client";

import { useState } from "react";

/** What an empty home costs its owner: rent for the empty weeks, nothing assumed or promised. */
export function EmptyCost() {
  const [rent, setRent] = useState("2500");
  const [weeks, setWeeks] = useState(4);
  const lost = Math.round((Number(rent) * 12 * weeks) / 52);
  return (
    <section className="mx-auto max-w-[1180px] px-4 pt-14 md:px-8" data-track-section="empty_cost">
      <div className="grid gap-6 rounded-[22px] bg-white p-6 ring-1 ring-line md:grid-cols-2 md:gap-12 md:p-10">
        <div>
          <h2 className="text-[28px] font-bold leading-tight tracking-[-0.02em] text-ink">What does an empty home cost you?</h2>
          <label className="mt-5 block text-[16px] font-semibold text-ink">Monthly rent in AED
            <input inputMode="numeric" value={rent} onChange={(e) => setRent(e.target.value.replace(/\D/g, "").slice(0, 6))} className="mt-2 h-12 w-full rounded-[12px] border border-line px-3.5 text-[16px] font-normal outline-none focus:border-brand" />
          </label>
          <label className="mt-5 block text-[16px] font-semibold text-ink">Empty for {weeks} {weeks === 1 ? "week" : "weeks"} a year
            <input type="range" min={1} max={20} value={weeks} onChange={(e) => setWeeks(Number(e.target.value))} className="mt-3 h-11 w-full accent-brand" />
          </label>
        </div>
        <div className="flex flex-col justify-center">
          <p className="text-[16px] text-ink-2">Rent you miss in a year</p>
          <p className="text-[44px] font-extrabold tracking-[-0.03em] text-ink" aria-live="polite">AED {lost.toLocaleString("en-US")}</p>
          <p className="mt-2 text-[16px] text-ink-2">List a month before your tenant leaves and the next one can be ready. We show you who is looking in your area now.</p>
        </div>
      </div>
    </section>
  );
}
