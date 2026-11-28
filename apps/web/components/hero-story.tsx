"use client";

import { useEffect, useMemo, useState } from "react";
import { AREA_BY_SLUG, TYPE_LABEL, type Listing } from "@stayshay/core/src/client.ts";
import { aed } from "./ui";
import { Shay } from "./shay";
import { openShay } from "./shay-chat";
import { useMarketplace } from "./marketplace";

/**
 * Hero "film": a renter types what they want, Shay finds real places, a viewing is booked, keys in hand.
 * Every frame uses live listings (photo, area, price). It's a demo of the flow, not a claim about a specific person.
 */
const STEPS = ["Search", "Match", "Viewing", "Home"] as const;
const DUR = [3600, 3000, 2600, 3000]; // ms per scene
const FALLBACK = ["/photos/furnished-studio.jpg", "/photos/executive.jpg", "/photos/furnished-living.jpg"];

type Pick = { id: string; title: string; area: string; price: number; photo: string; type: string };

function useStory(all: Listing[]) {
  return useMemo(() => {
    const withPhoto = all.filter((l) => l.photos?.[0] && (l.status ?? "live") === "live");
    const byType = new Map<string, Listing[]>();
    for (const l of withPhoto) byType.set(l.type, [...(byType.get(l.type) ?? []), l]);
    const pickOf = (l: Listing): Pick => ({ id: l.id, title: l.title, area: AREA_BY_SLUG.get(l.areaSlug)?.name ?? l.areaSlug, price: l.priceAed, photo: l.photos[0], type: TYPE_LABEL[l.type] });
    // One "story" per type we have, each with its three best-priced matches in the same area or type.
    const stories: { query: string; results: Pick[] }[] = [];
    for (const [, ls] of byType) {
      const top = [...ls].sort((a, b) => a.priceAed - b.priceAed);
      const lead = top[Math.min(2, top.length - 1)];
      const sameArea = top.filter((x) => x.areaSlug === lead.areaSlug);
      const results = [lead, ...(sameArea.length >= 3 ? sameArea : top).filter((x) => x.id !== lead.id)].slice(0, 3).map(pickOf);
      const cap = Math.ceil((Math.max(...results.map((r) => r.price)) + 1) / 250) * 250;
      stories.push({ query: `${TYPE_LABEL[lead.type]} in ${results[0].area}, under ${aed(cap)}`, results });
    }
    if (!stories.length)
      stories.push({
        query: "Private room near the metro, under AED 2,500",
        results: FALLBACK.map((photo, i) => ({ id: `f${i}`, title: "Furnished room", area: "Dubai", price: 1800 + i * 300, photo, type: "Room" })),
      });
    return stories.slice(0, 4);
  }, [all]);
}

export function HeroStory({ compact = false }: { compact?: boolean }) {
  const { all } = useMarketplace();
  const stories = useStory(all);
  const [s, setS] = useState(0); // story index
  const [step, setStep] = useState(0);
  const [typed, setTyped] = useState(0);
  const [still, setStill] = useState(false);
  const story = stories[s % stories.length];
  const best = story.results[0];

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setStill(mq.matches);
    if (mq.matches) {
      setStep(1);
      setTyped(999);
    }
  }, []);

  // Scene clock
  useEffect(() => {
    if (still) return;
    const t = setTimeout(() => {
      if (step === STEPS.length - 1) {
        setStep(0);
        setTyped(0);
        setS((x) => x + 1);
      } else setStep(step + 1);
    }, DUR[step]);
    return () => clearTimeout(t);
  }, [step, still]);

  // Typewriter in scene 0
  useEffect(() => {
    if (still || step !== 0 || typed >= story.query.length) return;
    const t = setTimeout(() => setTyped((n) => n + 1), typed === 0 ? 420 : 38);
    return () => clearTimeout(t);
  }, [typed, step, story.query, still]);

  const h = compact ? "h-[356px]" : "h-[372px]";

  return (
    <button
      onClick={() => openShay()}
      className={`hs group relative w-full overflow-hidden rounded-[28px] border border-white/15 bg-[#0b2a1f]/55 text-left text-white shadow-[0_30px_80px_-30px_rgb(0_0_0/0.7)] backdrop-blur-md ${h}`}
      aria-label="Watch how Stayshay works, then ask Shay to find your place"
    >
      {/* Top bar: Shay + live step label */}
      <div className="absolute inset-x-0 top-0 z-10 flex items-center gap-3 px-4 pt-4">
        <Shay size={34} mood={step === 0 ? (typed >= story.query.length ? "thinking" : "talking") : step === 1 ? "thinking" : "happy"} />
        <div className="min-w-0 flex-1 leading-tight">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#8fe3bd]">How it works</p>
          <p key={step} className="hs-fade truncate text-[14px] font-semibold">
            {["Tell Shay what you need", "Shay finds real places", "Book a free viewing", "Keys in hand"][step]}
          </p>
        </div>
        <span className="flex items-center gap-1.5 rounded-full bg-white/10 px-2 py-1 text-[10.5px] font-semibold text-white/80">
          <span className="hs-rec size-1.5 rounded-full bg-[#6ee7b7]" /> Live listings
        </span>
      </div>

      {/* Stage */}
      <div className="absolute inset-x-4 bottom-[46px] top-[64px]">
        {/* Scene 0: search */}
        <div className={`hs-scene ${step === 0 ? "hs-on" : ""}`}>
          <div className="mt-4 rounded-[18px] bg-white p-1.5 text-ink shadow-[0_18px_40px_-16px_rgb(0_0_0/0.6)]">
            <div className="flex items-center gap-2 rounded-[14px] px-3 py-2.5">
              <svg viewBox="0 0 24 24" className="size-4 shrink-0 text-fresh" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                <path d="M11 19a8 8 0 1 1 0-16 8 8 0 0 1 0 16Zm10 2-4.35-4.35" />
              </svg>
              <span className="min-w-0 flex-1 text-[13.5px] font-medium leading-snug">
                {story.query.slice(0, typed)}
                <span className="hs-caret ml-px inline-block h-[15px] w-[2px] translate-y-[2px] bg-fresh" />
              </span>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {["Bills included", "Near metro", "Move in this week"].map((c, i) => (
              <span key={c} className="hs-chip rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[11.5px] font-medium text-white/85" style={{ animationDelay: `${1.6 + i * 0.25}s` }}>
                {c}
              </span>
            ))}
          </div>
          <div className="hs-pulse mx-auto mt-6 grid size-20 place-items-center rounded-full">
            <Shay size={52} mood="thinking" glow={false} />
          </div>
        </div>

        {/* Scene 1: matches stream in */}
        <div className={`hs-scene ${step === 1 ? "hs-on" : ""}`}>
          <p className="mt-2 text-[12px] font-semibold text-[#bfeed6]">
            {story.results.length} places match · in under 3 seconds
          </p>
          <div className="mt-2 space-y-2">
            {story.results.map((r, i) => (
              <div key={r.id} className="hs-card flex items-center gap-3 rounded-[16px] bg-white p-2 text-ink" style={{ animationDelay: `${0.15 + i * 0.28}s` }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={r.photo} alt="" className="h-12 w-16 shrink-0 rounded-[10px] object-cover" loading="lazy" />
                <div className="min-w-0 flex-1 leading-tight">
                  <p className="truncate text-[13px] font-bold">{r.title}</p>
                  <p className="truncate text-[11.5px] text-muted">
                    {r.type} · {r.area}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-mint px-2 py-1 text-[11px] font-bold text-brand">{aed(r.price)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Scene 2: best match, viewing booked */}
        <div className={`hs-scene ${step === 2 ? "hs-on" : ""}`}>
          <div className="relative mt-2 h-[calc(100%-8px)] overflow-hidden rounded-[20px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={best.photo} alt="" className="hs-kb absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_30%,rgb(9_44_34/0.92)_100%)]" />
            <div className="absolute inset-x-3 bottom-3">
              <p className="truncate text-[15px] font-bold">{best.title}</p>
              <p className="text-[12px] text-white/75">
                {best.area} · {aed(best.price)} / month
              </p>
              <div className="hs-pop mt-2.5 flex items-center gap-2 rounded-[14px] bg-white px-3 py-2 text-ink" style={{ animationDelay: ".6s" }}>
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-whatsapp text-white">
                  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <path className="hs-tick" d="m5 12.5 4.5 4.5L19 7.5" />
                  </svg>
                </span>
                <div className="leading-tight">
                  <p className="text-[12.5px] font-bold">Viewing booked on WhatsApp</p>
                  <p className="text-[11px] text-muted">Never pay before you’ve seen it</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Scene 3: home */}
        <div className={`hs-scene ${step === 3 ? "hs-on" : ""}`}>
          <div className="relative mt-2 h-[calc(100%-8px)] overflow-hidden rounded-[20px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={best.photo} alt="" className="hs-kb2 absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgb(9_44_34/0.35)_0%,rgb(9_44_34/0.88)_75%)]" />
            {[...Array(10)].map((_, i) => (
              <span key={i} className="hs-spark absolute size-1.5 rounded-full bg-[#6ee7b7]" style={{ left: `${10 + ((i * 37) % 80)}%`, top: `${20 + ((i * 53) % 50)}%`, animationDelay: `${(i % 5) * 0.18}s` }} />
            ))}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="hs-key grid size-16 place-items-center rounded-full bg-white text-brand shadow-[0_0_0_10px_rgb(110_231_183/0.18)]">
                <svg viewBox="0 0 24 24" className="size-8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="7.5" cy="15.5" r="4.5" />
                  <path d="m10.7 12.3 9.8-9.8M17 6l3 3M15 8l2 2" />
                </svg>
              </span>
              <p className="hs-pop font-display mt-4 text-[26px] leading-none" style={{ animationDelay: ".35s" }}>
                Welcome home.
              </p>
              <p className="hs-pop mt-2 text-[12.5px] text-white/80" style={{ animationDelay: ".55s" }}>
                {best.area} · zero commission
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Progress: four segments like a story reel */}
      <div className="absolute inset-x-4 bottom-4 z-10 flex items-center gap-2">
        {STEPS.map((label, i) => (
          <div key={label} className="flex-1">
            <div className="h-[3px] overflow-hidden rounded-full bg-white/15">
              <div
                key={`${s}-${i}-${step}`}
                className={`h-full rounded-full bg-[#6ee7b7] ${i < step || still ? "w-full" : i === step ? "hs-bar" : "w-0"}`}
                style={i === step && !still ? { animationDuration: `${DUR[i]}ms` } : undefined}
              />
            </div>
            <p className={`mt-1 text-[10px] font-semibold ${i === step ? "text-white" : "text-white/45"}`}>{label}</p>
          </div>
        ))}
        <span className="ml-1 hidden h-8 shrink-0 items-center rounded-full bg-[#6ee7b7] px-3 text-[12px] font-bold text-brand-deep transition-transform group-hover:scale-105 sm:inline-flex">Ask Shay</span>
      </div>
    </button>
  );
}
