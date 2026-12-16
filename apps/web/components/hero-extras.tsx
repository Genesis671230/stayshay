"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowUpRight, CarFront, HandHeart, KeyRound, MessageCircle, type LucideIcon } from "lucide-react";
import { WaButton } from "./wa-button";
import { track } from "./analytics";

/**
 * Four clear paths inside the hero, as one solid branded bar (no glassy round tiles): numbered cells, a line
 * icon in the brand colour, hairline dividers, an arrow that moves on hover. One tap each, each one tracked.
 */
const PATHS: {
  n: string;
  icon: LucideIcon;
  title: string;
  line: string;
  href: string;
}[] = [
  {
    n: "01",
    icon: KeyRound,
    title: "Homes",
    line: "Studios, rooms, beds",
    href: "/rent/studios",
  },
  {
    n: "02",
    icon: CarFront,
    title: "Rides",
    line: "Airport & monthly",
    href: "/transfers",
  },
  {
    n: "03",
    icon: HandHeart,
    title: "Care at home",
    line: "Mani-pedi, massage",
    href: "/services/wellness-at-home",
  },
];

function Cell({ n, icon: I, title, line }: { n: string; icon: LucideIcon; title: string; line: string }) {
  return (
    <>
      <span className="flex items-center justify-between">
        <span className="grid size-10 place-items-center rounded-[12px] bg-[#eef6f1] text-brand transition-colors duration-300 group-hover:bg-brand group-hover:text-white">
          <I className="size-[19px]" strokeWidth={1.7} aria-hidden />
        </span>
        <span className="font-figure text-[11px] font-semibold tabular-nums tracking-[0.12em] text-muted">{n}</span>
      </span>
      <span className="mt-3 flex items-end justify-between gap-2">
        <span className="min-w-0 leading-tight">
          <span className="block text-[15px] font-bold text-ink">{title}</span>
          <span className="block truncate text-[12.5px] text-muted">{line}</span>
        </span>
        <ArrowUpRight className="size-4 shrink-0 text-muted transition duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand" aria-hidden />
      </span>
    </>
  );
}

export function HeroQuickRow() {
  const cell = "group relative block bg-white p-4 text-left transition-colors hover:bg-[#f7faf8] md:p-5";
  return (
    <nav
      aria-label="What do you need?"
      data-track-section="hero_paths"
      className="mt-7 grid grid-cols-2 gap-px overflow-hidden rounded-[22px] bg-line shadow-[0_24px_60px_-30px_rgb(0_0_0/0.6)] ring-1 ring-black/5 md:mt-9 md:grid-cols-4"
    >
      {PATHS.map((q) => (
        <Link key={q.href} href={q.href} className={cell} onClick={() => track("hero_quick", { label: q.title })}>
          <Cell {...q} />
        </Link>
      ))}
      <WaButton text="Hi Patricia, I'm moving to Dubai and need help with " kind="help" label="hero_quick" className={cell}>
        <Cell n="04" icon={MessageCircle} title="Ask Patricia" line="A real person, on WhatsApp" />
      </WaButton>
    </nav>
  );
}

/** A small muted preview of the Stayshay film; tap it to watch full screen with sound. */
export function HeroFilm({ src, poster, length }: { src: string; poster: string; length?: string }) {
  const [open, setOpen] = useState(false);
  const full = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    const v = full.current;
    if (v) {
      v.muted = false;
      // A browser may refuse sound; then play muted rather than sit on a black frame.
      v.play().catch(() => {
        v.muted = true;
        void v.play().catch(() => {});
      });
    }
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          track("hero_film_play", {});
        }}
        className="group mt-4 inline-flex items-center gap-3 rounded-full border border-white/20 bg-white/10 py-1.5 pl-1.5 pr-4 text-left backdrop-blur-md transition hover:bg-white/18"
        aria-label="Watch the Stayshay film with sound"
      >
        <span className="relative block h-11 w-[76px] overflow-hidden rounded-full bg-black/30">
          <video className="absolute inset-0 h-full w-full object-cover" src={src} poster={poster} autoPlay muted loop playsInline preload="metadata" aria-hidden />
          <span className="absolute inset-0 grid place-items-center bg-black/25 transition group-hover:bg-black/10">
            <span className="grid size-6 place-items-center rounded-full bg-white text-brand shadow">
              <svg viewBox="0 0 24 24" className="ml-0.5 size-3.5" fill="currentColor" aria-hidden>
                <path d="M8 5.5v13l11-6.5z" />
              </svg>
            </span>
          </span>
        </span>
        <span className="leading-tight">
          <span className="block text-[14px] font-semibold text-white">Watch how it works</span>
          <span className="block text-[12px] text-white/70">{length ? `${length} · with sound` : "With sound"}</span>
        </span>
      </button>

      {open &&
        createPortal(
          <div className="fixed inset-0 z-[100] grid place-items-center bg-black/85 p-3 backdrop-blur-sm md:p-8" role="dialog" aria-modal="true" aria-label="Stayshay film" onClick={() => setOpen(false)}>
            <div className="relative w-full max-w-[1100px]" onClick={(e) => e.stopPropagation()}>
              <video ref={full} className="aspect-video w-full rounded-[20px] bg-black shadow-2xl" src={src} poster={poster} controls autoPlay playsInline />
              <button type="button" onClick={() => setOpen(false)} className="absolute -top-11 right-0 rounded-full bg-white/15 px-4 py-1.5 text-[13px] font-semibold text-white hover:bg-white/25">
                Close ✕
              </button>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
