"use client";

/**
 * WhatsApp number with a fixed +971 in front (most visitors are in the UAE) and spacing as you type:
 * "0501234567" → "50 123 4567". Anyone abroad can type + and their country code instead.
 * `value` is what the API gets: "+971501234567" or the full international number as typed.
 */
export function toIntl(raw: string): string {
  const t = raw.trim();
  if (/^(\+|00)/.test(t)) return `+${t.replace(/^00/, "").replace(/\D/g, "")}`;
  const d = t.replace(/\D/g, "").replace(/^971/, "").replace(/^0/, "");
  return d ? `+971${d}` : "";
}

function display(intl: string): { local: boolean; text: string } {
  if (!intl) return { local: true, text: "" };
  if (!intl.startsWith("+971")) return { local: false, text: intl };
  const d = intl.slice(4);
  return { local: true, text: [d.slice(0, 2), d.slice(2, 5), d.slice(5, 9)].filter(Boolean).join(" ") };
}

export function PhoneField({ value, onChange, className = "", autoFocus = false, invalid = false, required = false, bare = false }: { bare?: boolean; value: string; onChange: (intl: string) => void; className?: string; autoFocus?: boolean; invalid?: boolean; required?: boolean }) {
  const { local, text } = display(value);
  const ok = /^\+9715\d{8}$/.test(value) || (!value.startsWith("+971") && /^\+\d{8,15}$/.test(value));
  return (
    <div className={bare ? "flex h-[26px] items-center pl-4" : `flex h-12 items-center overflow-hidden rounded-[12px] border bg-white transition focus-within:border-brand focus-within:ring-4 focus-within:ring-brand/10 ${invalid ? "border-warn" : "border-line"} ${className}`}>
      {local && (
        <span className={bare ? "shrink-0 text-[16px] text-ink-2" : "flex h-full shrink-0 items-center gap-1.5 border-r border-line bg-surface px-3 text-[14.5px] font-semibold text-ink-2"} aria-hidden>
          {!bare && <span className="text-[16px]">🇦🇪</span>} +971
        </span>
      )}
      <input
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        autoFocus={autoFocus}
        required={required}
        aria-label="WhatsApp number"
        placeholder={local ? "50 123 4567" : "+44 7700 900123"}
        value={text}
        onChange={(e) => {
          const raw = e.target.value;
          if (!local || /^(\+|00)/.test(raw)) return onChange(toIntl(raw));
          const d = raw.replace(/\D/g, "").replace(/^971/, "").replace(/^0/, "").slice(0, 9);
          onChange(d ? `+971${d}` : "");
        }}
        className={`h-full min-w-0 flex-1 bg-transparent text-[16px] text-ink outline-none ${bare ? "px-2" : "px-3 tracking-wide"}`}
      />
      {ok && <span className="mr-3 grid size-6 shrink-0 place-items-center rounded-full bg-verified-bg text-[13px] text-verified" aria-label="Looks good">✓</span>}
    </div>
  );
}
