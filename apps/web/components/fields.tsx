"use client";

import { useEffect, useState } from "react";

/** One look for every booking field: a white 56px box, the label above the value. */
export const fieldBox = "fld relative block h-[56px] min-w-0 rounded-[12px] border border-line bg-white text-left text-ink transition focus-within:border-brand focus-within:ring-2 focus-within:ring-lime";
export const fieldName = "block px-4 pt-2 text-[12px] font-semibold leading-[1.4] text-[#4b5c54]";
export const fieldValue = "place-field block h-[26px] w-full min-w-0 truncate bg-transparent px-4 text-[16px] leading-[1.5] text-ink outline-none placeholder:text-[#5d6d65]";
export const mainButton = "flex h-[52px] w-full items-center justify-center rounded-[12px] text-[16px] font-bold transition active:scale-[.99] disabled:opacity-60";
export const onDark = "bg-lime text-ink hover:brightness-95";
export const onWhite = "bg-brand text-white hover:bg-brand-deep";

export const uaeDate = (n = 0) => new Date(Date.now() + 4 * 3_600_000 + n * 86_400_000).toISOString().slice(0, 10);
/** Set after the page loads: pages are built ahead of time, so the server can't know what today is. */
export function useToday(): string {
  const [t, setT] = useState("");
  useEffect(() => setT(uaeDate()), []);
  return t;
}
export const dayLabel = (d: string, today: string, empty = "Today") =>
  !d ? empty : d === today ? "Today" : today && d === uaeDate(1) ? "Tomorrow" : new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });

export function TextField({ label, className = "", ...rest }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={`${fieldBox} ${className}`}>
      <span className={fieldName}>{label}</span>
      <input className={fieldValue} {...rest} />
    </label>
  );
}

export function PickField({ label, className = "", children, ...rest }: { label: string } & React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <label className={`${fieldBox} ${className}`}>
      <span className={fieldName}>{label}</span>
      <select className={`${fieldValue} absolute inset-0 h-full cursor-pointer appearance-none rounded-[12px] pr-9 pt-[22px]`} {...rest}>{children}</select>
      <svg className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M6 9l6 6 6-6" /></svg>
    </label>
  );
}

/** The phone's own calendar behind a readable "Today", "Tomorrow" or "Mon 28 Dec". */
export function DayField({ label, value, onChange, min, empty, className = "" }: { label: string; value: string; onChange: (d: string) => void; min?: string; empty?: string; className?: string }) {
  const today = useToday();
  return (
    <label className={`${fieldBox} ${className}`}>
      <span className={fieldName}>{label}</span>
      <span className={fieldValue} aria-hidden>{dayLabel(value, today, empty)}</span>
      <input
        type="date"
        aria-label={label}
        value={value}
        min={min}
        onClick={(e) => {
          try {
            e.currentTarget.showPicker();
          } catch {}
        }}
        onChange={(e) => onChange(e.target.value)}
        className="absolute inset-0 size-full cursor-pointer opacity-0"
      />
    </label>
  );
}

export const TIMES = Array.from({ length: 96 }, (_, i) => `${String(Math.floor(i / 4)).padStart(2, "0")}:${String((i % 4) * 15).padStart(2, "0")}`);
/** Quarter hours. `empty` is what no choice means: "Now" for today, "Choose" otherwise. */
export function TimeField({ label, value, onChange, empty, required, className }: { label: string; value: string; onChange: (t: string) => void; empty?: string; required?: boolean; className?: string }) {
  return (
    <PickField label={label} value={value} onChange={(e) => onChange(e.target.value)} required={required} className={className}>
      {empty && <option value="">{empty}</option>}
      {value && !TIMES.includes(value) && <option>{value}</option>}
      {TIMES.map((t) => <option key={t}>{t}</option>)}
    </PickField>
  );
}
