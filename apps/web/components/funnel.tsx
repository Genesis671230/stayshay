"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Loader2, X } from "lucide-react";
import { Logo, Mark } from "./ui";
import { Icon } from "./ui";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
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
  aside: React.ReactNode;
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
  const pct = Math.round((Math.min(step, total) / total) * 100);
  return (
    <div className="grid min-h-screen grid-cols-1 bg-[radial-gradient(120%_60%_at_0%_0%,#f1f7f2_0%,#fff_55%)] lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)]">
      <div className="flex min-h-screen flex-col">
        <header className="flex h-[72px] items-center justify-between gap-3 px-5 md:px-10">
          <Link href="/" aria-label="Stayshay home">
            <Logo />
          </Link>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="font-figure hidden h-7 px-3 text-[12px] sm:inline-flex">
              Step {Math.min(step, total)} of {total}
            </Badge>
            <Button asChild variant="ghost" size="sm">
              <Link href="/">
                <X /> Exit
              </Link>
            </Button>
          </div>
        </header>
        <div className="px-5 md:px-10" aria-hidden>
          <div className="mx-auto flex max-w-[620px] items-center gap-3 lg:mx-0 lg:max-w-none">
            <Progress value={pct} className="h-2 flex-1" />
            <span className="font-figure w-10 text-right text-[12px] font-semibold text-muted">{pct}%</span>
          </div>
        </div>

        <main className="flex flex-1 flex-col px-5 pb-32 pt-8 md:px-10 lg:pb-12 lg:pt-12">
          <div key={step} className="funnel-step mx-auto w-full max-w-[620px]">
            <p className="eyebrow">{eyebrow ?? `Step ${Math.min(step, total)}`}</p>
            <h1 className="font-display mt-2 text-[32px] leading-[1.06] tracking-[-0.01em] md:text-[44px]">{title}</h1>
            {subtitle && <p className="mt-3 max-w-[560px] text-[15.5px] leading-relaxed text-ink-2">{subtitle}</p>}
            <div className="mt-8">{children}</div>
          </div>
        </main>

        {(onNext || onBack) && (
          <footer className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-white/90 px-5 py-3 backdrop-blur-md md:px-10 lg:static lg:bg-transparent lg:py-5 lg:backdrop-blur-none">
            <div className="mx-auto flex max-w-[620px] items-center justify-between gap-3">
              {onBack ? (
                <Button variant="outline" size="lg" onClick={onBack} className="h-12 px-5">
                  <ArrowLeft /> Back
                </Button>
              ) : (
                <span />
              )}
              <div className="flex items-center gap-4">
                {footerNote && <span className="hidden text-[13px] text-muted sm:inline">{footerNote}</span>}
                {onNext && (
                  <Button size="lg" onClick={onNext} disabled={nextDisabled || busy} className="btn-glow h-12 px-7 text-[15px]">
                    {busy ? (
                      <>
                        <Loader2 className="animate-spin" /> {busyLabel}
                      </>
                    ) : (
                      <>
                        {nextLabel} <ArrowRight />
                      </>
                    )}
                  </Button>
                )}
              </div>
            </div>
          </footer>
        )}
      </div>

      <aside className="relative hidden overflow-hidden bg-brand-deep lg:block">
        <div className="sticky top-0 h-screen">
          <Image key={image} src={image} alt="" fill priority sizes="45vw" className="funnel-kb no-reveal object-cover" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(11_42_31/0.15)_0%,transparent_35%,rgb(11_42_31/0.75)_100%)]" />
          <div className="absolute left-8 top-8 flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-[12px] font-semibold text-white backdrop-blur-md">
            <Mark size={18} light /> Reviewed by the Stayshay team
          </div>
          <div key={step} className="funnel-step absolute inset-x-8 bottom-8">
            {aside}
          </div>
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
        "group flex w-full items-center gap-4 rounded-[20px] border bg-white p-3 text-left outline-none transition-all duration-300 focus-visible:ring-[3px] focus-visible:ring-ring/30",
        selected ? "border-fresh shadow-[0_0_0_1px_var(--fresh),0_14px_34px_-18px_rgb(43_154_106/0.65)]" : "border-border hover:-translate-y-0.5 hover:border-line-strong hover:shadow-[0_12px_30px_-20px_rgb(18_61_46/0.4)]",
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
