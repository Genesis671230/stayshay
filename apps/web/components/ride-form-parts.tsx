"use client";

import { Icon } from "./ui";

/** Small controls shared by the ride forms. Inputs are 16px so iPhones don't zoom in when one is tapped. */
export const rideField = "h-12 w-full min-w-0 rounded-[14px] border border-line bg-white px-3.5 text-[16px] text-ink outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10";
export const rideLabel = "mb-1.5 block text-[13px] font-semibold text-ink-2";

export type Day = { pick: "today" | "tomorrow" | "date"; date: string };
/** The date in Dubai, n days from now. */
export const dubaiDay = (n = 0) => new Date(Date.now() + 4 * 3_600_000 + n * 86_400_000).toISOString().slice(0, 10);
export const dayIso = (d: Day) => (d.pick === "date" ? d.date : dubaiDay(d.pick === "today" ? 0 : 1));

export function Choice({ on, onClick, children, small = false }: { on: boolean; onClick: () => void; children: React.ReactNode; small?: boolean }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick} className={`shrink-0 rounded-[12px] border font-semibold transition active:scale-[.97] ${small ? "h-9 px-3 text-[13px]" : "h-11 px-3.5 text-[14px]"} ${on ? "border-brand bg-brand text-white" : "border-line bg-white text-ink-2 hover:border-brand/40"}`}>
      {children}
    </button>
  );
}

export function DayPicker({ value, onChange }: { value: Day; onChange: (d: Day) => void }) {
  return (
    <>
      <div className="grid grid-cols-3 gap-1.5">
        <Choice on={value.pick === "today"} onClick={() => onChange({ ...value, pick: "today" })}>Today</Choice>
        <Choice on={value.pick === "tomorrow"} onClick={() => onChange({ ...value, pick: "tomorrow" })}>Tomorrow</Choice>
        <Choice on={value.pick === "date"} onClick={() => onChange({ pick: "date", date: value.date || dubaiDay(2) })}>Other date</Choice>
      </div>
      {value.pick === "date" && <input type="date" aria-label="Date" className={`${rideField} mt-2`} min={dubaiDay()} value={value.date} onChange={(e) => onChange({ pick: "date", date: e.target.value })} required />}
    </>
  );
}

export function Stepper({ value, min, max, onChange, noun }: { value: number; min: number; max: number; onChange: (n: number) => void; noun: string }) {
  const b = "grid size-10 place-items-center rounded-[10px] text-[20px] font-bold text-brand hover:bg-surface disabled:opacity-30";
  return (
    <div className="flex h-12 items-center justify-between rounded-[14px] border border-line bg-white px-1">
      <button type="button" aria-label={`Fewer ${noun}`} onClick={() => onChange(Math.max(min, value - 1))} className={b} disabled={value <= min}>−</button>
      <span className="font-figure text-[16px] font-bold tabular-nums" aria-live="polite">{value}</span>
      <button type="button" aria-label={`More ${noun}`} onClick={() => onChange(Math.min(max, value + 1))} className={b} disabled={value >= max}>+</button>
    </div>
  );
}

/** The main button of every ride form: opens WhatsApp with the whole request typed out. */
export function WaQuote({ href, onTap, children }: { href: string; onTap: () => void; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" data-track="ride_whatsapp_now" onClick={onTap} className="mt-5 flex h-[54px] w-full items-center justify-center gap-2.5 rounded-full bg-[#25D366] text-[16.5px] font-bold text-white transition hover:brightness-105 active:scale-[.98]">
      <Icon name="whatsapp" size={21} /> {children}
    </a>
  );
}
