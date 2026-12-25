"use client";

import { useEffect, useRef, useState } from "react";
import { COMMON, COUNTRIES, cleanNational, countryOf, dialOf, flag } from "@/lib/countries";

/**
 * WhatsApp number from any country: pick the flag, or type + and the code and the flag follows.
 * `value` is what the API gets: the full number, "+971501234567". A number saved without the + ("971501234567") is read too.
 */
export function toIntl(raw: string): string {
  const t = raw.trim();
  if (/^(\+|00)/.test(t)) return `+${t.replace(/^00/, "").replace(/\D/g, "")}`;
  const d = t.replace(/\D/g, "");
  if (!d) return "";
  if (/^0?5\d{0,8}$/.test(d)) return `+971${d.replace(/^0/, "")}`;
  return d.length >= 10 || d.startsWith("971") ? `+${d}` : `+971${d.replace(/^0/, "")}`;
}

/** Enough digits to be a real number: 9 for a UAE mobile, 8 to 15 in all elsewhere. */
export const phoneOk = (intl: string) => /^\+9715\d{8}$/.test(intl) || (!intl.startsWith("+971") && /^\+\d{8,15}$/.test(intl));

export function PhoneField({ value, onChange, className = "", autoFocus = false, invalid = false, required = false, bare = false, dark = false, label = "WhatsApp number" }: { bare?: boolean; dark?: boolean; label?: string; value: string; onChange: (intl: string) => void; className?: string; autoFocus?: boolean; invalid?: boolean; required?: boolean }) {
  const full = value ? toIntl(value) : "";
  const [iso, setIso] = useState(() => countryOf(full) ?? "AE");
  // The full list of names is only needed once the page runs, and the browser may name countries differently from the server.
  const [names, setNames] = useState<Map<string, string> | null>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const n = new Intl.DisplayNames(["en"], { type: "region" });
    setNames(new Map(COUNTRIES.map((c) => [c.iso, n.of(c.iso) ?? c.iso])));
  }, []);
  useEffect(() => {
    if (full.length > 1 && !full.startsWith(`+${dialOf(iso)}`)) setIso(countryOf(full, iso) ?? iso);
  }, [full, iso]);

  const dial = dialOf(iso);
  const national = full.startsWith(`+${dial}`) ? full.slice(dial.length + 1) : "";
  const [typing, setTyping] = useState("");
  const text = typing || (dial === "971" ? [national.slice(0, 2), national.slice(2, 5), national.slice(5)].filter(Boolean).join(" ") : national);

  const type = (raw: string) => {
    if (/^\s*(\+|00)/.test(raw)) {
      const d = raw.replace(/^\s*00/, "").replace(/\D/g, "").slice(0, 15);
      const hit = countryOf(d, iso);
      // Two digits can still be the start of a longer code, so the field waits until the code is clear.
      if (!hit || d.length <= dialOf(hit).length) {
        setTyping(`+${d}`);
        if (hit) setIso(hit);
        return onChange("");
      }
      setTyping("");
      setIso(hit);
      return onChange(`+${dialOf(hit)}${cleanNational(dialOf(hit), d.slice(dialOf(hit).length))}`);
    }
    setTyping("");
    let d = raw.replace(/\D/g, "");
    if (dial === "971") d = d.replace(/^971(?=5)/, "");
    d = cleanNational(dial, d);
    if (dial === "971") d = d.slice(0, 9);
    onChange(d ? `+${dial}${d}` : "");
  };
  const pick = (next: string) => {
    setTyping("");
    setIso(next);
    const n = cleanNational(dialOf(next), national);
    onChange(n ? `+${dialOf(next)}${n}` : "");
    input.current?.focus();
  };

  const sorted = names ? COUNTRIES.slice(COMMON).sort((a, b) => names.get(a.iso)!.localeCompare(names.get(b.iso)!)) : [];
  const row = (c: { iso: string; dial: string }) => <option key={c.iso} value={c.iso}>{`${flag(c.iso)} ${names!.get(c.iso)} (+${c.dial})`}</option>;
  return (
    <div className={bare ? "flex h-[26px] items-center" : `flex h-12 items-center rounded-[12px] border transition focus-within:ring-4 ${dark ? "border-white/15 bg-white/[0.06] text-white focus-within:border-lime focus-within:ring-lime/10" : "bg-white text-ink focus-within:border-brand focus-within:ring-brand/10"} ${invalid ? "border-warn" : dark ? "" : "border-line"} ${className}`}>
      <span className={`relative flex shrink-0 items-center gap-1.5 rounded-l-[12px] text-[16px] focus-within:ring-2 focus-within:ring-lime ${bare ? "h-11 pl-4 pr-1" : `h-full border-r px-3 ${dark ? "border-white/15" : "border-line"}`}`}>
        <span className="text-[20px] leading-none" aria-hidden>{flag(iso)}</span>
        <svg className="size-3.5 opacity-70" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M6 9l6 6 6-6" /></svg>
        <span aria-hidden>+{dial}</span>
        <select aria-label="Country code" autoComplete="tel-country-code" value={iso} onChange={(e) => pick(e.target.value)} className="absolute inset-0 size-full cursor-pointer bg-white text-[16px] text-ink opacity-0">
          {names ? (
            <>
              <optgroup label="Often used">{COUNTRIES.slice(0, COMMON).map(row)}</optgroup>
              <optgroup label="All countries">{sorted.map(row)}</optgroup>
            </>
          ) : (
            <option value={iso}>+{dial}</option>
          )}
        </select>
      </span>
      <input
        ref={input}
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        autoFocus={autoFocus}
        required={required}
        aria-label={label}
        aria-invalid={invalid || undefined}
        placeholder={dial === "971" ? "50 123 4567" : "Phone number"}
        value={text}
        onChange={(e) => type(e.target.value)}
        className={`h-full min-w-0 flex-1 bg-transparent text-[16px] outline-none ${dark ? "placeholder:text-white/45" : "placeholder:text-[#5d6d65]"} ${bare ? "px-2" : "px-3"}`}
      />
      {phoneOk(full) && <span className="mr-3 grid size-6 shrink-0 place-items-center rounded-full bg-verified-bg text-[13px] text-verified" aria-label="Looks good">✓</span>}
    </div>
  );
}
