"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AREA_BY_SLUG, TYPE_LABEL, type Listing, type ListingType } from "@stayshay/core/src/client.ts";
import { ArrowUp, BadgePercent, BedDouble, Building2, DoorOpen, MapPin, Sparkles, Wrench, type LucideIcon } from "lucide-react";
import { aed } from "./ui";
import { Shay } from "./shay";
import { openShay } from "./shay-chat";
import { WaButton } from "./wa-button";
import { useMarketplace } from "./marketplace";
import { listingHref } from "./listing-card";
import { SERVICES } from "@/lib/services";

/**
 * Ask Shay, the hero's AI search. Tabs (studio, room, partition, cheapest in Dubai, home services) each play a
 * request: it types itself, Shay scans real listing photos in orbit, and the real matches land as photo cards.
 * Every query, count, photo and price comes from live listings. Visitors can pick a tab or type their own
 * request, which opens Shay with it.
 */

type Tab = { key: string; label: string; icon: LucideIcon };
const TABS: Tab[] = [
  { key: "studio", label: "Studio", icon: Building2 },
  { key: "room", label: "Room", icon: DoorOpen },
  { key: "partition", label: "Partition", icon: BedDouble },
  { key: "cheap", label: "Cheapest in Dubai", icon: BadgePercent },
  { key: "services", label: "Home services", icon: Wrench },
];

type Scene = { key: string; query: string; listings: Listing[]; total: number };
type Service = (typeof SERVICES)[number];
const SERVICE_PICKS = ["ac-maintenance", "plumbing", "deep-cleaning"];
const MS = { type: 38, think: 1700, show: 5200 };

// Imported areas default to "Dubai"; names like "Al Qasimia (Sharjah)" say otherwise.
const OTHER_EMIRATE = /sharjah|ajman|abu dhabi|ras al khaimah|umm al quwain|fujairah/i;
const inDubai = (l: Listing) => {
  const a = AREA_BY_SLUG.get(l.areaSlug);
  return a?.emirate === "Dubai" && !OTHER_EMIRATE.test(a.name);
};
const areaName = (l: Listing) => AREA_BY_SLUG.get(l.areaSlug)?.name ?? l.areaSlug;

function useScenes(all: Listing[]): { scenes: Scene[]; live: Listing[] } {
  return useMemo(() => {
    const live = all.filter((l) => (l.status ?? "live") === "live" && l.photos?.[0]);
    const dubai = live.filter(inDubai).sort((a, b) => a.priceAed - b.priceAed);
    const scenes: Scene[] = [];
    const ofType = (key: string, type: ListingType, label: string) => {
      const ls = dubai.filter((l) => l.type === type);
      if (ls.length < 3) return;
      const top = ls.slice(0, 3);
      const cap = Math.ceil((top[2].priceAed + 1) / 250) * 250;
      scenes.push({ key, query: `${label} in Dubai under ${aed(cap)}`, listings: top, total: ls.filter((l) => l.priceAed <= cap).length });
    };
    ofType("studio", "studio", "Studio");
    ofType("room", "room", "Private room");
    ofType("partition", "partition", "Partition");
    if (dubai.length >= 3) scenes.push({ key: "cheap", query: "Cheapest place to stay in Dubai this month", listings: dubai.slice(0, 3), total: dubai.length });
    scenes.push({ key: "services", query: "AC service, a plumber and a deep clean this week", listings: [], total: 0 });
    return { scenes, live };
  }, [all]);
}

export function ShaySearchDemo({ className = "" }: { className?: string }) {
  const { all } = useMarketplace();
  const { scenes, live } = useScenes(all);
  const tabs = TABS.filter((t) => scenes.some((s) => s.key === t.key));
  const [i, setI] = useState(0);
  const [chars, setChars] = useState(0);
  const [phase, setPhase] = useState<"typing" | "think" | "show">("typing");
  const [own, setOwn] = useState<string | null>(null);
  const [still, setStill] = useState(false);
  const [visible, setVisible] = useState(true);
  const root = useRef<HTMLDivElement>(null);
  const scene = scenes[i % scenes.length];
  const orbit = useMemo(() => live.slice(0, 8).map((l) => l.photos[0]), [live]);
  const services = useMemo(() => SERVICE_PICKS.map((s) => SERVICES.find((x) => x.slug === s)).filter((s): s is Service => !!s), []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setStill(mq.matches);
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.15 });
    if (root.current) io.observe(root.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!scene || own !== null || !visible) return;
    if (still) {
      setChars(scene.query.length);
      setPhase("show");
      return;
    }
    let t: ReturnType<typeof setTimeout>;
    if (phase === "typing") t = chars < scene.query.length ? setTimeout(() => setChars((c) => c + 1), MS.type) : setTimeout(() => setPhase("think"), 300);
    else if (phase === "think") t = setTimeout(() => setPhase("show"), MS.think);
    else
      t = setTimeout(() => {
        setI((x) => x + 1);
        setChars(0);
        setPhase("typing");
      }, MS.show);
    return () => clearTimeout(t);
  }, [scene, phase, chars, own, visible, still]);

  if (!scene) return null;

  const play = (key: string) => {
    const n = scenes.findIndex((s) => s.key === key);
    if (n < 0) return;
    setOwn(null);
    setI(n);
    setChars(0);
    setPhase(still ? "show" : "typing");
  };
  const typed = own ?? scene.query.slice(0, chars);
  const isServices = scene.key === "services";
  const showing = phase === "show" && own === null;

  return (
    <div ref={root} className={`ai-frame relative rounded-[30px] p-[1.5px] shadow-[0_40px_90px_-30px_rgb(0_0_0/0.7)] ${className}`}>
      <div className="relative overflow-hidden rounded-[29px] bg-[#06190f]/90 text-white backdrop-blur-xl">
        <div className="ai-aurora pointer-events-none absolute inset-0" aria-hidden />

        {/* Header */}
        <div className="relative flex items-center gap-3 px-4 pb-2.5 pt-4">
          <Shay size={38} mood={phase === "think" ? "thinking" : showing ? "happy" : "talking"} glow={false} />
          <div className="min-w-0 flex-1 leading-tight">
            <p className="text-[15px] font-bold tracking-[-0.01em]">Ask Shay</p>
            <p className="text-[11.5px] text-white/55">AI concierge · {live.length} live places</p>
          </div>
          <span className="ai-chip inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold text-[#06190f]">
            <Sparkles className="size-3" /> AI
          </span>
        </div>

        {/* Request */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            openShay((own ?? "").trim() || scene.query);
          }}
          className="relative px-3"
        >
          <label className="flex items-center gap-2 rounded-[18px] bg-white/[0.07] py-1.5 pl-3.5 pr-1.5 ring-1 ring-white/12 transition focus-within:bg-white/[0.1] focus-within:ring-[#6ee7b7]/60">
            <Sparkles className="size-4 shrink-0 text-[#6ee7b7]" aria-hidden />
            <span className="relative min-w-0 flex-1">
              <input
                value={own ?? ""}
                onFocus={() => setOwn((v) => v ?? "")}
                onBlur={() => own === "" && setOwn(null)}
                onChange={(e) => setOwn(e.target.value)}
                placeholder={own === null ? "" : "Describe your place, any language"}
                aria-label="Ask Shay for a place or a service"
                className="w-full bg-transparent py-2 text-[14.5px] font-medium text-white placeholder:text-white/40 focus:outline-none"
              />
              {own === null && (
                <span className="pointer-events-none absolute inset-0 flex items-center overflow-hidden whitespace-nowrap text-[14.5px] font-medium" aria-hidden>
                  <span className="truncate">{typed}</span>
                  {phase === "typing" && <span className="ai-caret ml-0.5 inline-block h-[18px] w-[2px] shrink-0 rounded-full bg-[#6ee7b7]" />}
                </span>
              )}
            </span>
            <button type="submit" aria-label="Ask Shay" className="ai-send grid size-10 shrink-0 place-items-center rounded-[14px] text-[#06190f]">
              <ArrowUp className="size-[18px]" strokeWidth={2.6} />
            </button>
          </label>
        </form>

        {/* Tabs */}
        <div className="roomie-scroll relative mt-3 flex gap-1.5 overflow-x-auto px-3" role="tablist" aria-label="Try a search">
          {tabs.map(({ key, label, icon: I }) => {
            const on = key === scene.key && own === null;
            return (
              <button
                key={key}
                role="tab"
                aria-selected={on}
                onClick={() => play(key)}
                className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-[12.5px] font-semibold transition-all ${on ? "bg-white text-[#06190f] shadow-[0_0_24px_rgb(110_231_183/0.45)]" : "bg-white/[0.06] text-white/70 ring-1 ring-white/10 hover:bg-white/[0.12] hover:text-white"}`}
              >
                <I className="size-3.5" /> {label}
              </button>
            );
          })}
        </div>

        {/* Stage */}
        <div className="relative mt-3 h-[300px] px-3" aria-live="polite">
          {!showing && (
            <div className="absolute inset-x-3 inset-y-0 grid place-items-center overflow-hidden rounded-[22px] bg-white/[0.03] ring-1 ring-white/[0.06]">
              <div className="relative size-[240px]" aria-hidden>
                <span className="ai-ring absolute inset-0 rounded-full" />
                <span className="ai-ring absolute inset-[40px] rounded-full" />
                <span className={`ai-scan absolute inset-0 rounded-full transition-opacity duration-500 ${phase === "think" ? "opacity-100" : "opacity-0"}`} />
                <div className={`ai-spin absolute inset-0 ${phase === "think" ? "ai-fast" : ""}`}>
                  {orbit.map((src, k) => {
                    const a = (k / orbit.length) * Math.PI * 2;
                    const r = k % 2 ? 80 : 120;
                    return (
                      <span key={k} className="absolute size-11" style={{ left: `calc(50% + ${(Math.cos(a) * r).toFixed(1)}px - 22px)`, top: `calc(50% + ${(Math.sin(a) * r).toFixed(1)}px - 22px)` }}>
                        <span className="ai-thumb relative block size-full overflow-hidden rounded-full ring-2 ring-white/70">
                          <Image src={src} alt="" fill sizes="44px" className="object-cover" />
                        </span>
                      </span>
                    );
                  })}
                </div>
                <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                  <Shay size={64} mood={phase === "think" ? "thinking" : "idle"} />
                </span>
              </div>
              <p className="absolute bottom-3 rounded-full bg-black/30 px-3 py-1 text-[12px] font-semibold text-white/80 backdrop-blur">
                {own !== null ? "Type it the way you’d say it, then press enter" : phase === "think" ? (isServices ? "Finding the right team near you…" : `Scanning ${live.length} live places…`) : "Listening…"}
              </p>
            </div>
          )}

          {showing && !isServices && (
            <div key={i} className="flex h-full flex-col gap-2">
              <ResultCard l={scene.listings[0]} big badge={scene.key === "cheap" ? "Cheapest in Dubai" : "Best match"} delay={0} />
              <div className="grid min-h-0 flex-1 grid-cols-2 gap-2">
                <ResultCard l={scene.listings[1]} delay={140} />
                <ResultCard l={scene.listings[2]} delay={260} />
              </div>
            </div>
          )}

          {showing && isServices && (
            <div key={i} className="flex h-full flex-col gap-2">
              {services[0] && <ServiceTile s={services[0]} big delay={0} />}
              <div className="grid min-h-0 flex-1 grid-cols-2 gap-2">
                {services.slice(1).map((s, k) => (
                  <ServiceTile key={s.slug} s={s} delay={140 + k * 120} />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="relative flex items-center gap-3 p-3">
          <p className="min-w-0 flex-1 truncate pl-1 text-[12.5px] text-white/65">
            {showing ? (
              isServices ? (
                <>
                  Quoted per job · <span className="font-semibold text-white">on WhatsApp</span>
                </>
              ) : (
                <>
                  <span className="font-bold text-[#6ee7b7]">{scene.total} matches</span>
                  <span className="hidden sm:inline"> · cheapest first</span>
                </>
              )
            ) : (
              "Zero commission"
            )}
          </p>
          {isServices ? (
            <WaButton text="Hi Stayshay, I need AC service, a plumber and a deep clean. Area: … Time: …" kind="service" label="Ask Shay services" className="ai-send inline-flex h-10 shrink-0 items-center rounded-[14px] px-4 text-[13px] font-bold text-[#06190f]">
              Get quotes
            </WaButton>
          ) : (
            <button onClick={() => openShay(scene.query)} className="ai-send inline-flex h-10 shrink-0 items-center rounded-[14px] px-4 text-[13px] font-bold text-[#06190f]">
              Book a free viewing
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function ResultCard({ l, big = false, badge, delay }: { l?: Listing; big?: boolean; badge?: string; delay: number }) {
  if (!l) return <div />;
  return (
    <Link href={listingHref(l)} className={`ai-card group relative block overflow-hidden rounded-[20px] ring-1 ring-white/10 ${big ? "h-[168px] shrink-0" : "h-full"}`} style={{ animationDelay: `${delay}ms` }}>
      <Image src={l.photos[0]} alt={l.title} fill sizes={big ? "440px" : "220px"} className="object-cover transition-transform duration-700 group-hover:scale-105" />
      <span className="absolute inset-0 bg-[linear-gradient(180deg,rgb(0_0_0/0)_35%,rgb(4_20_13/0.92)_100%)]" />
      {badge && (
        <span className="ai-chip absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold text-[#06190f]">
          <Sparkles className="size-3" /> {badge}
        </span>
      )}
      <span className={`absolute right-2.5 top-2.5 rounded-full bg-white/95 px-2.5 py-1 font-extrabold text-[#06190f] shadow ${big ? "text-[13px]" : "text-[11.5px]"}`}>
        {aed(l.priceAed)}
        <span className="font-semibold text-[#06190f]/55">/mo</span>
      </span>
      <span className="absolute inset-x-3 bottom-2.5">
        {big && <span className="block truncate text-[14px] font-bold leading-snug">{l.title}</span>}
        <span className={`flex items-center gap-1 truncate text-white/85 ${big ? "text-[12px]" : "text-[11.5px] font-semibold"}`}>
          <MapPin className="size-3 shrink-0" /> {areaName(l)}
          {big ? ` · ${TYPE_LABEL[l.type]}` : ""}
        </span>
      </span>
    </Link>
  );
}

function ServiceTile({ s, big = false, delay }: { s: Service; big?: boolean; delay: number }) {
  return (
    <Link href={`/services/${s.slug}`} className={`ai-card group relative block overflow-hidden rounded-[20px] ring-1 ring-white/10 ${big ? "h-[168px] shrink-0" : "h-full"}`} style={{ animationDelay: `${delay}ms` }}>
      <Image src={s.photo} alt={s.name} fill sizes={big ? "440px" : "220px"} className="object-cover transition-transform duration-700 group-hover:scale-105" />
      <span className="absolute inset-0 bg-[linear-gradient(180deg,rgb(0_0_0/0)_30%,rgb(4_20_13/0.92)_100%)]" />
      {big && (
        <span className="ai-chip absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold text-[#06190f]">
          <Wrench className="size-3" /> Home services
        </span>
      )}
      <span className="absolute inset-x-3 bottom-2.5">
        <span className={`block truncate font-bold leading-snug ${big ? "text-[14px]" : "text-[12.5px]"}`}>{s.name}</span>
        {big && <span className="block truncate text-[12px] text-white/75">{s.hint}</span>}
      </span>
    </Link>
  );
}
