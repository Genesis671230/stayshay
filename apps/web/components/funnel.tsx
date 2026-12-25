"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Check, Loader2, X } from "lucide-react";
import { Logo } from "./ui";
import { Icon } from "./ui";
import { cn } from "@/lib/utils";

/** Focused, distraction-free step layout shared by the tenant and owner funnels (shadcn/ui, Stayshay palette). */
export function FunnelShell({
  step,
  total,
  title,
  subtitle,
  aside,
  image,
  children,
  onBack,
  onNext,
  nextLabel = "Continue",
  nextDisabled,
  busy,
  busyLabel = "Sending…",
  footerNote,
  eyebrow,
}: {
  step: number;
  total: number;
  title: string;
  subtitle?: string;
  aside?: React.ReactNode;
  image: string;
  children: React.ReactNode;
  onBack?: () => void;
  onNext?: () => void;
  nextLabel?: string;
  nextDisabled?: boolean;
  busy?: boolean;
  busyLabel?: string;
  footerNote?: React.ReactNode;
  eyebrow?: string;
}) {
  return (
    <div className="grid min-h-screen grid-cols-1 bg-white lg:grid-cols-[minmax(0,1fr)_minmax(0,0.72fr)]">
      <div className="flex min-h-screen flex-col">
        <header className="flex h-16 items-center justify-between gap-3 px-5 md:px-10">
          <Link href="/" aria-label="Stayshay home"><Logo /></Link>
          <Link href="/" className="inline-flex h-11 items-center gap-1.5 text-[16px] font-semibold text-ink"><X className="size-[18px]" /> Exit</Link>
        </header>
        <div className="flex gap-1.5 px-5 md:px-10" role="progressbar" aria-label="Progress" aria-valuemin={1} aria-valuemax={total} aria-valuenow={Math.min(step, total)}>
          {Array.from({ length: total }, (_, i) => <span key={i} className={cn("h-1 flex-1 rounded-full transition-colors duration-300", i < step ? "bg-brand" : "bg-line")} />)}
        </div>
        <main className="flex flex-1 flex-col px-5 pb-32 pt-7 md:px-10 lg:pb-8 lg:pt-12">
          <div key={step} className="funnel-step mx-auto w-full max-w-[640px]">
            {eyebrow && <p className="mb-2 text-[14px] font-semibold text-ink-2">{eyebrow}</p>}
            <h1 className="text-[28px] font-bold leading-[1.12] tracking-[-0.025em] text-ink md:text-[40px]">{title}</h1>
            {subtitle && <p className="mt-2 text-[16px] leading-snug text-ink-2">{subtitle}</p>}
            <div className="mt-6">{children}</div>
          </div>
        </main>
        {(onNext || onBack) && (
          <footer className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white px-5 py-3 pb-[max(12px,env(safe-area-inset-bottom))] md:px-10 lg:sticky">
            <div className="mx-auto flex max-w-[640px] items-center gap-3">
              {onBack && (
                <button type="button" onClick={onBack} className="flex h-[52px] shrink-0 items-center gap-2 rounded-[12px] px-3 text-[16px] font-semibold text-ink hover:bg-surface">
                  <ArrowLeft className="size-[18px]" /> Back
                </button>
              )}
              {footerNote && <span className="hidden text-[14px] text-ink-2 sm:inline">{footerNote}</span>}
              {onNext && (
                <button type="button" onClick={onNext} disabled={nextDisabled || busy} className="ml-auto flex h-[52px] flex-1 items-center justify-center gap-2 rounded-[12px] bg-brand px-8 text-[16px] font-bold text-white transition hover:bg-brand-deep disabled:bg-surface disabled:text-[#5d6d65] sm:flex-none sm:min-w-[200px]">
                  {busy ? <><Loader2 className="size-[18px] animate-spin" /> {busyLabel}</> : nextLabel}
                </button>
              )}
            </div>
          </footer>
        )}
      </div>
      <aside className="relative hidden overflow-hidden bg-brand-deep lg:block">
        <div className="sticky top-0 h-screen">
          <Image key={image} src={image} alt="" fill priority sizes="42vw" className="no-reveal object-cover" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,rgb(11_42_31/0.85)_100%)]" />
          {aside && <div key={step} className="funnel-step absolute inset-x-8 bottom-8">{aside}</div>}
        </div>
      </aside>
    </div>
  );
}

export function OptionCard({
  selected,
  onClick,
  title,
  hint,
  image,
  icon,
}: {
  selected: boolean;
  onClick: () => void;
  title: string;
  hint?: string;
  image?: string;
  icon?: Parameters<typeof Icon>[0]["name"];
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        "group flex w-full items-center min-h-16 gap-4 rounded-[12px] border bg-white p-3 pl-4 text-left outline-none transition-all duration-300 focus-visible:ring-[3px] focus-visible:ring-ring/30",
        selected ? "border-brand bg-[#f3faf0] shadow-[inset_0_0_0_1px_var(--brand)]" : "border-line hover:border-brand",
      )}
    >
      {image ? (
        <span className="relative h-16 w-20 shrink-0 overflow-hidden rounded-[14px] bg-surface">
          <Image src={image} alt="" fill sizes="80px" className="no-reveal object-cover transition-transform duration-500 group-hover:scale-110" />
        </span>
      ) : icon ? (
        <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-[14px] transition-colors", selected ? "bg-brand text-white" : "bg-mint text-brand")}>
          <Icon name={icon} size={20} />
        </span>
      ) : null}
      <span className="min-w-0 flex-1">
        <span className="block text-[15.5px] font-semibold">{title}</span>
        {hint && <span className="mt-0.5 block text-[13px] text-muted">{hint}</span>}
      </span>
      <span className={cn("flex size-6 shrink-0 items-center justify-center rounded-full border transition-all", selected ? "scale-110 border-fresh bg-fresh text-white" : "border-line-strong")}>
        {selected && <Check className="size-3.5" strokeWidth={3} />}
      </span>
    </button>
  );
}

/** Proof panel on the photo: a big number and a line, on frosted glass. */
export function AsideStat({ value, label, note }: { value: string; label: string; note?: string }) {
  return (
    <div className="rounded-[22px] border border-white/40 bg-white/85 p-6 shadow-[0_24px_60px_-20px_rgb(0_0_0/0.45)] backdrop-blur-xl">
      <p className="font-figure text-[44px] font-semibold leading-none text-brand">{value}</p>
      <p className="mt-2 text-[15px] font-semibold">{label}</p>
      {note && <p className="mt-1 text-[13px] leading-relaxed text-muted">{note}</p>}
    </div>
  );
}

export const fieldCls =
  "w-full rounded-[14px] border border-border bg-white px-4 py-3.5 text-[16px] text-ink outline-none transition-[box-shadow,border-color] placeholder:text-muted-foreground focus-visible:border-fresh focus-visible:ring-[3px] focus-visible:ring-ring/25";
