"use client";

import { useEffect, useRef } from "react";
import { stayshayWhatsapp, type WaRoute } from "@/lib/contact";
import { pingWa } from "./wa-button";
import { Icon } from "./ui";

/**
 * What every form shows once the request is saved, and only then: a tick that draws itself, the reference, what
 * happens next, and WhatsApp for people who don't want to wait. Rides also show the trip, drawn from A to B.
 */
export function FormSuccess({ id, title, refId, children, trip, extra, rows = [], wa, cta = "Message us now", kind, label, line, className = "rounded-[24px] bg-white p-6 shadow-[0_24px_60px_-30px_rgb(18_61_46/0.45)] ring-1 ring-line" }: {
  id?: string;
  title: string;
  refId?: string;
  /** What happens next, in a sentence. */
  children: React.ReactNode;
  trip?: { from: string; to: string };
  /** Shown under the trip: live booking status for rides. */
  extra?: React.ReactNode;
  rows?: [string, string][];
  /** The WhatsApp message, already typed out. */
  wa: string;
  cta?: string;
  kind: string;
  label: string;
  line?: WaRoute;
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  // The form it replaces is often much taller, so the card can land off screen: bring it back and let screen readers start here.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    el.focus({ preventScroll: true });
    const r = el.getBoundingClientRect();
    if (r.top < 80 || r.bottom > innerHeight) el.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, []);
  return (
    <div ref={box} id={id} tabIndex={-1} role="status" style={{ outline: "none" }} className={`not-prose scroll-mt-24 text-center text-ink outline-none ${className}`}>
      <svg viewBox="0 0 64 64" className="ok-mark mx-auto size-16" fill="none" aria-hidden>
        <circle cx="32" cy="32" r="30" className="ok-disc" />
        <circle cx="32" cy="32" r="30" pathLength={1} className="ok-ring" />
        <path d="M20 33.5l8.5 8.5L45 25" pathLength={1} className="ok-tick" />
      </svg>
      <p className="font-display mt-4 text-[26px] leading-tight">{title}</p>
      <p className="mx-auto mt-2 max-w-[420px] text-[16px] leading-snug text-ink-2">{children}</p>
      {trip && (
        <div className="mt-5 text-left">
          <div className="flex items-center gap-1.5" aria-hidden>
            <span className="size-3 shrink-0 rounded-full border-[3px] border-brand" />
            <span className="h-0.5 flex-1 overflow-hidden rounded-full bg-line"><span className="ok-route block h-full bg-brand" /></span>
            <span className="ok-end size-3 shrink-0 rounded-[3px] bg-brand" />
          </div>
          <div className="mt-2 flex justify-between gap-6 text-[14px] font-semibold leading-snug">
            <span className="min-w-0">{trip.from}</span>
            <span className="min-w-0 text-right">{trip.to}</span>
          </div>
        </div>
      )}
      {extra}
      {(refId || rows.length > 0) && (
        <dl className="mt-4 divide-y divide-line border-y border-line text-left text-[14px]">
          {[...(refId ? [["Reference", refId]] : []), ...rows].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 py-2.5">
              <dt className="shrink-0 text-ink-2">{k}</dt>
              <dd className="min-w-0 text-right font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
      )}
      <a href={stayshayWhatsapp(wa, line ? { line } : undefined)} target="_blank" rel="noopener noreferrer" onClick={() => pingWa(kind, label.slice(0, 80))} className="mt-5 flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-whatsapp px-5 text-[16px] font-bold text-white">
        <Icon name="whatsapp" size={19} /> {cta}
      </a>
    </div>
  );
}

/** Under a form's button, for people who would rather not fill it in. Carries whatever they already answered. */
export function WaInstead({ text, kind, label, line }: { text: string; kind: string; label: string; line?: WaRoute }) {
  return (
    <a href={stayshayWhatsapp(text, line ? { line } : undefined)} target="_blank" rel="noopener noreferrer" onClick={() => pingWa(kind, label.slice(0, 80))} className="mt-2 flex min-h-11 w-full items-center justify-center gap-2 text-[14px] font-semibold text-ink underline-offset-4 hover:underline">
      <Icon name="whatsapp" size={17} /> Skip the form, ask on WhatsApp
    </a>
  );
}
