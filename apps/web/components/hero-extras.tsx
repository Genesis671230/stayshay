"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { WaButton } from "./wa-button";
import { track } from "./analytics";

const ic = (k: string) => `/visuals/icons/${k}.webp`;

/** Four clear paths inside the hero: a home, a ride, care at home, or a real person. One tap each. */
const PATHS = [
  { icon: "key", title: "Homes", line: "Studios, rooms, beds", href: "/rent/studios" },
  { icon: "airport", title: "Rides", line: "Airport & monthly", href: "/transfers" },
  { icon: "care", title: "Care", line: "Mani-pedi, massage", href: "/services/wellness-at-home" },
];

export function HeroQuickRow() {
  const tile =
    "group flex items-center gap-3 rounded-[20px] border border-white/15 bg-white/10 p-2.5 pr-4 text-left backdrop-blur-md transition hover:-translate-y-0.5 hover:border-white/35 hover:bg-white/18";
  const img = "size-12 shrink-0 rounded-[14px] bg-white object-contain p-1 transition duration-500 group-hover:scale-105 md:size-14";
  return (
    <nav aria-label="What do you need?" className="mt-7 grid grid-cols-2 gap-2 md:mt-9 md:grid-cols-4 md:gap-3">
      {PATHS.map((q) => (
        <Link key={q.href} href={q.href} className={tile} onClick={() => track("hero_quick", { label: q.title })}>
          <Image src={ic(q.icon)} alt="" width={112} height={112} className={img} />
          <span className="min-w-0 leading-tight">
            <span className="block text-[15px] font-bold text-white">{q.title}</span>
            <span className="block truncate text-[12px] text-white/70">{q.line}</span>
          </span>
        </Link>
      ))}
      <WaButton text="Hi Patricia, I'm moving to Dubai and need help with " kind="help" label="hero_quick" className={tile}>
        <Image src={ic("chat")} alt="" width={112} height={112} className={img} />
        <span className="min-w-0 leading-tight">
          <span className="block text-[15px] font-bold text-white">Ask Patricia</span>
          <span className="block truncate text-[12px] text-white/70">A real person</span>
        </span>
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
    full.current?.play().catch(() => {});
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

      {open && (
        <div className="fixed inset-0 z-[100] grid place-items-center bg-black/85 p-3 backdrop-blur-sm md:p-8" role="dialog" aria-modal="true" aria-label="Stayshay film" onClick={() => setOpen(false)}>
          <div className="relative w-full max-w-[1100px]" onClick={(e) => e.stopPropagation()}>
            <video ref={full} className="aspect-video w-full rounded-[20px] bg-black shadow-2xl" src={src} poster={poster} controls autoPlay playsInline />
            <button type="button" onClick={() => setOpen(false)} className="absolute -top-11 right-0 rounded-full bg-white/15 px-4 py-1.5 text-[13px] font-semibold text-white hover:bg-white/25">
              Close ✕
            </button>
          </div>
        </div>
      )}
    </>
  );
}
