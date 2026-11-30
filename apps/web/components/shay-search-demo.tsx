"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AREA_BY_SLUG, TYPE_LABEL, type Listing } from "@stayshay/core/src/client.ts";
import { ArrowUp, MapPin, Sparkles } from "lucide-react";
import { aed } from "./ui";
import { Shay } from "./shay";
import { openShay } from "./shay-chat";
import { useMarketplace } from "./marketplace";
import { listingHref } from "./listing-card";

/**
 * "Ask Shay" search, played as a short loop: a request types itself, Shay checks the live listings and the
 * real matches (photo, area, price) slide in. Every query and result is built from live listings, so nothing
 * shown is invented. It is also a working input: tap it, type your own request, and Shay opens with it.
 */

type Scene = { query: string; results: Listing[]; total: number };

const PHASE_MS = { typing: 45, think: 1100, results: 4200 } as const;

function useScenes(all: Listing[]): Scene[] {
  return useMemo(() => {
    const live = all.filter((l) => (l.status ?? "live") === "live" && l.photos?.[0]);
    const groups = new Map<string, Listing[]>();
    for (const l of live) {
      const k = `${l.areaSlug}|${l.type}`;
      groups.set(k, [...(groups.get(k) ?? []), l]);
    }
    const scenes: Scene[] = [];
    const usedAreas = new Set<string>();
    const usedTypes = new Map<string, number>();
    // Busiest area + type pairs first, one per area, so each loop shows a different part of the city.
    for (const ls of [...groups.values()].sort((a, b) => b.length - a.length)) {
      const { areaSlug, type } = ls[0];
      if (ls.length < 2 || usedAreas.has(areaSlug) || (usedTypes.get(type) ?? 0) >= 2) continue;
      const top = [...ls].sort((a, b) => a.priceAed - b.priceAed).slice(0, 3);
      const cap = Math.ceil((top[top.length - 1].priceAed + 1) / 250) * 250;
      const area = AREA_BY_SLUG.get(areaSlug)?.name ?? areaSlug;
      const total = ls.filter((l) => l.priceAed <= cap).length;
      scenes.push({ query: `${TYPE_LABEL[type]} in ${area} under ${aed(cap)}`, results: top, total });
      usedAreas.add(areaSlug);
      usedTypes.set(type, (usedTypes.get(type) ?? 0) + 1);
      if (scenes.length === 4) break;
    }
    return scenes;
  }, [all]);
}

export function ShaySearchDemo({ className = "" }: { className?: string }) {
  const { all } = useMarketplace();
  const scenes = useScenes(all);
  const liveCount = useMemo(() => all.filter((l) => (l.status ?? "live") === "live").length, [all]);
  const [i, setI] = useState(0);
  const [chars, setChars] = useState(0);
  const [phase, setPhase] = useState<"typing" | "think" | "results">("typing");
  const [own, setOwn] = useState<string | null>(null); // visitor typing their own request
  const [still, setStill] = useState(false);
  const [visible, setVisible] = useState(true);
  const root = useRef<HTMLDivElement>(null);
  const scene = scenes.length ? scenes[i % scenes.length] : null;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setStill(mq.matches);
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.2 });
    if (root.current) io.observe(root.current);
    return () => io.disconnect();
  }, []);

  // The loop: type → think → results → next scene. Pauses off screen and while the visitor types.
  useEffect(() => {
    if (!scene || own !== null || !visible) return;
    if (still) {
      setChars(scene.query.length);
      setPhase("results");
      return;
    }
    let t: ReturnType<typeof setTimeout>;
    if (phase === "typing") {
      t = chars < scene.query.length ? setTimeout(() => setChars((c) => c + 1), PHASE_MS.typing) : setTimeout(() => setPhase("think"), 350);
    } else if (phase === "think") {
      t = setTimeout(() => setPhase("results"), PHASE_MS.think);
    } else {
      t = setTimeout(() => {
        setI((x) => x + 1);
        setChars(0);
        setPhase("typing");
      }, PHASE_MS.results);
    }
    return () => clearTimeout(t);
  }, [scene, phase, chars, own, visible, still]);

  if (!scene) return null;

  const shown = own ?? scene.query.slice(0, chars);
  const submit = () => openShay((own ?? "").trim() || scene.query);

  return (
    <div ref={root} className={`overflow-hidden rounded-[26px] bg-white text-ink shadow-[0_30px_70px_-20px_rgb(0_0_0/0.45)] ring-1 ring-black/5 ${className}`}>
      {/* Header */}
      <div className="flex items-center gap-2.5 border-b border-line px-4 py-3">
        <Shay size={30} mood={phase === "think" ? "thinking" : phase === "results" ? "happy" : "talking"} glow={false} />
        <div className="min-w-0 flex-1 leading-tight">
          <p className="text-[14px] font-bold">Ask Shay</p>
          <p className="text-[11.5px] text-muted">AI search across {liveCount || "all"} live places</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-mint px-2.5 py-1 text-[11px] font-bold text-brand">
          <span className="size-1.5 animate-pulse rounded-full bg-fresh" /> Live
        </span>
      </div>

      {/* Request */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="p-3"
      >
        <label className="flex items-center gap-2 rounded-[16px] bg-surface py-1.5 pl-3.5 pr-1.5 ring-1 ring-line focus-within:ring-2 focus-within:ring-brand">
          <Sparkles className="size-4 shrink-0 text-fresh" aria-hidden />
          <span className="relative min-w-0 flex-1">
            <input
              value={own ?? ""}
              onFocus={() => setOwn((v) => v ?? "")}
              onBlur={() => own === "" && setOwn(null)}
              onChange={(e) => setOwn(e.target.value)}
              placeholder={own === null ? "" : "Describe the place you want"}
              aria-label="Ask Shay for a place"
              className="w-full bg-transparent py-1.5 text-[14.5px] font-medium text-ink placeholder:text-muted focus:outline-none"
            />
            {own === null && (
              <span className="pointer-events-none absolute inset-0 flex items-center overflow-hidden whitespace-nowrap text-[14.5px] font-medium text-ink" aria-hidden>
                <span className="truncate">{shown}</span>
                {phase === "typing" && <span className="ssd-caret ml-px inline-block h-[18px] w-[2px] shrink-0 bg-brand" />}
              </span>
            )}
          </span>
          <button type="submit" aria-label="Ask Shay" className={`grid size-9 shrink-0 place-items-center rounded-[12px] text-white transition-colors ${own || phase !== "typing" ? "bg-brand" : "bg-brand/40"}`}>
            <ArrowUp className="size-4" />
          </button>
        </label>
      </form>

      {/* Answer */}
      <div className="relative min-h-[300px] px-3 pb-3" aria-live="polite">
        {(own !== null || phase === "typing") && (
          <div>
            <p className="px-1 text-[12.5px] text-muted">
              {own !== null ? "Press enter and Shay finds matching places, then sets up a free viewing on WhatsApp." : "Type it the way you’d say it. Area, budget, move-in, any language."}
            </p>
            <div className="mt-2.5 space-y-2 opacity-60" aria-hidden>
              {[0, 1, 2].map((k) => (
                <div key={k} className="flex items-center gap-3 rounded-[16px] p-1.5 ring-1 ring-line">
                  <span className="size-14 shrink-0 rounded-[12px] bg-surface" />
                  <span className="flex-1 space-y-2">
                    <span className="block h-3 w-3/4 rounded-full bg-surface" />
                    <span className="block h-3 w-1/2 rounded-full bg-surface" />
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {own === null && phase === "think" && (
          <div>
            <p className="ssd-in px-1 text-[12.5px] font-semibold text-ink-2">Checking {liveCount} live places…</p>
            <div className="mt-2.5 space-y-2">
              {[0, 1, 2].map((k) => (
                <div key={k} className="flex items-center gap-3 rounded-[16px] p-1.5 ring-1 ring-line">
                  <span className="ssd-shimmer size-14 shrink-0 rounded-[12px]" />
                  <span className="flex-1 space-y-2">
                    <span className="ssd-shimmer block h-3 w-3/4 rounded-full" />
                    <span className="ssd-shimmer block h-3 w-1/2 rounded-full" />
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {own === null && phase === "results" && (
          <div key={i}>
            <p className="ssd-in px-1 text-[12.5px] text-ink-2">
              <span className="font-bold text-brand">{scene.total} {scene.total === 1 ? "match" : "matches"}</span> · cheapest first
            </p>
            <ul className="mt-2.5 space-y-2">
              {scene.results.map((l, k) => (
                <li key={l.id} className="ssd-row" style={{ animationDelay: `${k * 120}ms` }}>
                  <Link href={listingHref(l)} className="group flex items-center gap-3 rounded-[16px] p-1.5 pr-3 ring-1 ring-line transition-colors hover:bg-surface">
                    <span className="relative size-14 shrink-0 overflow-hidden rounded-[12px] bg-surface">
                      <Image src={l.photos[0]} alt="" fill sizes="56px" className="object-cover" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13.5px] font-semibold leading-snug">{l.title}</span>
                      <span className="mt-0.5 flex items-center gap-1 truncate text-[12px] text-muted">
                        <MapPin className="size-3 shrink-0" /> {AREA_BY_SLUG.get(l.areaSlug)?.name ?? l.areaSlug} · {TYPE_LABEL[l.type]}
                      </span>
                    </span>
                    <span className="shrink-0 text-right leading-tight">
                      <span className="block text-[14px] font-extrabold">{aed(l.priceAed)}</span>
                      <span className="text-[11px] text-muted">/month</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <button onClick={() => openShay(scene.query)} className="ssd-row mt-2.5 flex h-10 w-full items-center justify-center rounded-[14px] bg-brand text-[13.5px] font-bold text-white" style={{ animationDelay: "420ms" }}>
              Book a free viewing with Shay
            </button>
          </div>
        )}
      </div>

      {/* Scene dots */}
      <div className="flex justify-center gap-1.5 pb-3" aria-hidden>
        {scenes.map((_, k) => (
          <span key={k} className={`h-1.5 rounded-full transition-all duration-500 ${k === i % scenes.length ? "w-5 bg-brand" : "w-1.5 bg-line-strong"}`} />
        ))}
      </div>
    </div>
  );
}
