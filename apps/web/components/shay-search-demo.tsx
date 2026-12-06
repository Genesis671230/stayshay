"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AREA_BY_SLUG, TYPE_LABEL, type Listing, type ListingType } from "@stayshay/core/src/client.ts";
import { ArrowUp, BadgePercent, BedDouble, Building2, Check, Crown, DoorOpen, Home, MapPin, Sparkles, Wrench, type LucideIcon } from "lucide-react";
import { aed } from "./ui";
import { openShay } from "./shay-chat";
import { Shay } from "./shay";
import { WaButton } from "./wa-button";
import { useMarketplace } from "./marketplace";
import { listingHref } from "./listing-card";
import { PerkIcon } from "./perk-icon";
import { SERVICES } from "@/lib/services";
import { NEIGHBOURHOOD_BY_SLUG, neighbourhoodAsk, type Neighbourhood } from "@/lib/neighbourhoods";

/**
 * Ask Shay, the hero's AI search. Each tab plays a request: it types itself, Shay works through visible steps
 * (understand → search → rank) over placeholder cards, and the real results take their place. Listing results
 * are live listings; 1–2 BHK and Luxury are neighbourhood recommendations from our guide; Home services are real
 * service pages. Nothing is invented. Visitors can pick a tab or type their own request (opens Shay).
 */

type Kind = "listings" | "places" | "services";
type Scene = { key: string; kind: Kind; query: string; chips: string[]; steps: string[]; listings: Listing[]; places: Neighbourhood[]; total: number; home?: string };
type Service = (typeof SERVICES)[number];

const TABS: { key: string; label: string; icon: LucideIcon }[] = [
  { key: "studio", label: "Studio", icon: Building2 },
  { key: "bhk", label: "1–2 BHK", icon: Home },
  { key: "luxury", label: "Luxury", icon: Crown },
  { key: "room", label: "Room", icon: DoorOpen },
  { key: "partition", label: "Partition", icon: BedDouble },
  { key: "cheap", label: "Cheapest in Dubai", icon: BadgePercent },
  { key: "services", label: "Home services", icon: Wrench },
];

const SERVICE_PICKS = ["ac-maintenance", "plumbing", "deep-cleaning"];
const MS = { type: 34, step: 620, show: 5600 };
const OTHER_EMIRATE = /sharjah|ajman|abu dhabi|ras al khaimah|umm al quwain|fujairah/i;
const inDubai = (l: Listing) => {
  const a = AREA_BY_SLUG.get(l.areaSlug);
  return a?.emirate === "Dubai" && !OTHER_EMIRATE.test(a.name);
};
const areaName = (l: Listing) => AREA_BY_SLUG.get(l.areaSlug)?.name ?? l.areaSlug;
const places = (...slugs: string[]) => slugs.map((s) => NEIGHBOURHOOD_BY_SLUG.get(s)).filter((n): n is Neighbourhood => !!n);

function useScenes(all: Listing[]) {
  return useMemo(() => {
    const live = all.filter((l) => (l.status ?? "live") === "live" && l.photos?.[0]);
    const dubai = live.filter(inDubai).sort((a, b) => a.priceAed - b.priceAed);
    const search = (n: number) => [`Understanding your request`, `Searching ${n} live places in Dubai`, `Ranking by price, area and photos`];
    const scenes: Scene[] = [];
    const ofType = (key: string, type: ListingType, label: string) => {
      const ls = dubai.filter((l) => l.type === type);
      if (ls.length < 3) return;
      const top = ls.slice(0, 3);
      const cap = Math.ceil((top[2].priceAed + 1) / 250) * 250;
      scenes.push({ key, kind: "listings", query: `${label} in Dubai under ${aed(cap)}`, chips: [TYPE_LABEL[type], "Dubai", `≤ ${aed(cap)}`], steps: search(live.length), listings: top, places: [], total: ls.filter((l) => l.priceAed <= cap).length });
    };
    ofType("studio", "studio", "Studio");
    scenes.push({ key: "bhk", kind: "places", query: "1BHK for a couple moving to Dubai, near the metro", chips: ["1BHK", "Couple", "Metro"], steps: ["Understanding your move", "Comparing Dubai’s top neighbourhoods", "Matching commute and lifestyle"], listings: [], places: places("dubai-marina", "downtown-dubai", "business-bay"), total: 0, home: "1BHK" });
    scenes.push({ key: "luxury", kind: "places", query: "High-end furnished 2BHK with beach or golf views", chips: ["2BHK", "Furnished", "High-end"], steps: ["Understanding your brief", "Shortlisting prime neighbourhoods", "Matching views and amenities"], listings: [], places: places("palm-jumeirah", "dubai-marina", "dubai-hills"), total: 0, home: "furnished 2BHK" });
    ofType("room", "room", "Private room");
    ofType("partition", "partition", "Partition");
    if (dubai.length >= 3) scenes.push({ key: "cheap", kind: "listings", query: "Cheapest place to stay in Dubai this month", chips: ["Any type", "Dubai", "Lowest price"], steps: search(live.length), listings: dubai.slice(0, 3), places: [], total: dubai.length });
    scenes.push({ key: "services", kind: "services", query: "AC service, a plumber and a deep clean this week", chips: ["AC", "Plumbing", "Cleaning"], steps: ["Understanding the jobs", "Finding teams near you", "Preparing quotes on WhatsApp"], listings: [], places: [], total: 0 });
    return { scenes, liveCount: live.length };
  }, [all]);
}

export function ShaySearchDemo({ className = "" }: { className?: string }) {
  const { all } = useMarketplace();
  const { scenes, liveCount } = useScenes(all);
  const tabs = TABS.filter((t) => scenes.some((s) => s.key === t.key));
  const [i, setI] = useState(0);
  const [chars, setChars] = useState(0);
  const [phase, setPhase] = useState<"typing" | "think" | "show">("typing");
  const [step, setStep] = useState(0); // steps completed while thinking
  const [own, setOwn] = useState<string | null>(null);
  const [still, setStill] = useState(false);
  const [visible, setVisible] = useState(true);
  const root = useRef<HTMLDivElement>(null);
  const scene = scenes[i % scenes.length];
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
    if (phase === "typing") t = chars < scene.query.length ? setTimeout(() => setChars((c) => c + 1), MS.type) : setTimeout(() => setPhase("think"), 280);
    else if (phase === "think") t = step < scene.steps.length ? setTimeout(() => setStep((s) => s + 1), MS.step) : setTimeout(() => setPhase("show"), 260);
    else
      t = setTimeout(() => {
        setI((x) => x + 1);
        setChars(0);
        setStep(0);
        setPhase("typing");
      }, MS.show);
    return () => clearTimeout(t);
  }, [scene, phase, chars, step, own, visible, still]);

  if (!scene) return null;

  const play = (key: string) => {
    const n = scenes.findIndex((s) => s.key === key);
    if (n < 0) return;
    setOwn(null);
    setI(n);
    setChars(0);
    setStep(0);
    setPhase(still ? "show" : "typing");
  };
  const typed = own ?? scene.query.slice(0, chars);
  const showing = phase === "show" && own === null;
  const lead = scene.places[0];

  return (
    <div ref={root} className={`ai-frame relative rounded-[30px] p-px shadow-[0_40px_90px_-30px_rgb(0_0_0/0.7)] ${className}`}>
      <div className="relative overflow-hidden rounded-[29px] bg-[#071a12]/92 text-white backdrop-blur-xl">
        <div className="ai-aurora pointer-events-none absolute inset-0" aria-hidden />

        {/* Header */}
        <div className="relative flex items-center gap-3 px-4 pb-2.5 pt-4">
          <AiOrb size={36} busy={phase === "think"} />
          <div className="min-w-0 flex-1 leading-tight">
            <p className="text-[15px] font-semibold tracking-[-0.01em]">Ask Shay</p>
            <p className="text-[11.5px] text-white/50">AI home search · {liveCount} live places</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.08] px-2.5 py-1 text-[11px] font-semibold text-white/80 ring-1 ring-white/10">
            <span className="size-1.5 rounded-full bg-[#6ee7b7] shadow-[0_0_8px_#6ee7b7]" /> Online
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
          <label className="ai-input flex items-center gap-2 rounded-[18px] py-1.5 pl-3.5 pr-1.5 transition">
            <Sparkles className="size-4 shrink-0 text-[#a7f3d0]" aria-hidden />
            <span className="relative min-w-0 flex-1">
              <input
                value={own ?? ""}
                onFocus={() => setOwn((v) => v ?? "")}
                onBlur={() => own === "" && setOwn(null)}
                onChange={(e) => setOwn(e.target.value)}
                placeholder={own === null ? "" : "Describe your home, any language"}
                aria-label="Ask Shay for a home or a service"
                className="w-full bg-transparent py-2 text-[14.5px] text-white placeholder:text-white/40 focus:outline-none"
              />
              {own === null && (
                <span className="pointer-events-none absolute inset-0 flex items-center overflow-hidden whitespace-nowrap text-[14.5px]" aria-hidden>
                  <span className="truncate">{typed}</span>
                  {phase === "typing" && <span className="ai-caret ml-0.5 inline-block h-[17px] w-[2px] shrink-0 rounded-full bg-[#a7f3d0]" />}
                </span>
              )}
            </span>
            <button type="submit" aria-label="Ask Shay" className="ai-send grid size-9 shrink-0 place-items-center rounded-full text-[#06190f]">
              <ArrowUp className="size-4" strokeWidth={2.6} />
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
                className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-[12.5px] font-semibold transition-all duration-300 ${on ? "bg-white text-[#06190f]" : "text-white/65 ring-1 ring-white/10 hover:bg-white/[0.08] hover:text-white"}`}
              >
                <I className="size-3.5" /> {label}
              </button>
            );
          })}
        </div>

        {/* Stage */}
        <div className="relative mt-3 h-[304px] px-3" aria-live="polite">
          {!showing && (
            <div className="flex h-full flex-col gap-2.5">
              <ol className="space-y-1.5 rounded-[18px] bg-white/[0.04] p-3 ring-1 ring-white/[0.07]">
                {scene.steps.map((s, k) => {
                  const done = phase === "think" && step > k;
                  const active = phase === "think" && step === k;
                  return (
                    <li key={s} className={`flex items-center gap-2.5 text-[12.5px] transition-opacity duration-500 ${done || active ? "opacity-100" : "opacity-35"}`}>
                      <span className={`grid size-[18px] shrink-0 place-items-center rounded-full transition-colors duration-300 ${done ? "bg-[#6ee7b7] text-[#06190f]" : "ring-1 ring-white/25"}`}>
                        {done ? <Check className="ai-pop size-3" strokeWidth={3} /> : active ? <span className="ai-spinner size-[18px] rounded-full" /> : null}
                      </span>
                      <span className={active ? "ai-shimmer-text font-semibold" : "text-white/85"}>{s}</span>
                      {k === 0 && done && (
                        <span className="ml-auto hidden gap-1 sm:flex">
                          {scene.chips.map((c) => (
                            <span key={c} className="ai-pop rounded-full bg-white/[0.08] px-2 py-0.5 text-[10.5px] font-semibold text-white/75">
                              {c}
                            </span>
                          ))}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ol>
              <div className="flex min-h-0 flex-1 flex-col gap-2" aria-hidden>
                <span className={`block flex-[1.3] rounded-[20px] ${phase === "think" ? "ai-skel" : "bg-white/[0.04]"}`} />
                <span className="grid flex-1 grid-cols-2 gap-2">
                  <span className={`rounded-[20px] ${phase === "think" ? "ai-skel" : "bg-white/[0.04]"}`} />
                  <span className={`rounded-[20px] ${phase === "think" ? "ai-skel" : "bg-white/[0.04]"}`} style={{ animationDelay: ".2s" }} />
                </span>
              </div>
            </div>
          )}

          {showing && (
            <div key={i} className="flex h-full flex-col gap-2">
              {scene.kind === "listings" && (
                <>
                  <ListingCard l={scene.listings[0]} big badge={scene.key === "cheap" ? "Cheapest in Dubai" : "Best match"} delay={0} />
                  <div className="grid min-h-0 flex-1 grid-cols-2 gap-2">
                    <ListingCard l={scene.listings[1]} delay={120} />
                    <ListingCard l={scene.listings[2]} delay={220} />
                  </div>
                </>
              )}
              {scene.kind === "places" && (
                <>
                  {lead && <PlaceCard n={lead} big delay={0} />}
                  <div className="grid min-h-0 flex-1 grid-cols-2 gap-2">
                    {scene.places.slice(1).map((n, k) => (
                      <PlaceCard key={n.slug} n={n} delay={120 + k * 100} />
                    ))}
                  </div>
                </>
              )}
              {scene.kind === "services" && (
                <>
                  {services[0] && <ServiceCard s={services[0]} big delay={0} />}
                  <div className="grid min-h-0 flex-1 grid-cols-2 gap-2">
                    {services.slice(1).map((s, k) => (
                      <ServiceCard key={s.slug} s={s} delay={120 + k * 100} />
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="relative flex items-center gap-3 p-3">
          <p className="min-w-0 flex-1 truncate pl-1 text-[12.5px] text-white/60">
            {!showing ? (
              "Zero commission"
            ) : scene.kind === "listings" ? (
              <>
                <span className="font-semibold text-[#a7f3d0]">{scene.total} matches</span>
                <span className="hidden sm:inline"> · cheapest first</span>
              </>
            ) : scene.kind === "places" ? (
              <span className="font-semibold text-[#a7f3d0]">Shay’s picks for you</span>
            ) : (
              "Quoted per job on WhatsApp"
            )}
          </p>
          {scene.kind === "places" && lead ? (
            <WaButton text={neighbourhoodAsk(lead, scene.home ?? "1BHK")} areaSlug={lead.area ?? lead.slug} kind="neighbourhood" label={`Ask Shay ${lead.name}`} className="ai-send inline-flex h-10 shrink-0 items-center rounded-full px-4 text-[13px] font-bold text-[#06190f]">
              Get options
            </WaButton>
          ) : scene.kind === "services" ? (
            <WaButton text="Hi Stayshay, I need AC service, a plumber and a deep clean. Area: … Time: …" kind="service" label="Ask Shay services" className="ai-send inline-flex h-10 shrink-0 items-center rounded-full px-4 text-[13px] font-bold text-[#06190f]">
              Get quotes
            </WaButton>
          ) : (
            <button onClick={() => openShay(scene.query)} className="ai-send inline-flex h-10 shrink-0 items-center rounded-full px-4 text-[13px] font-bold text-[#06190f]">
              Book a free viewing
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Shay's AI mark: Shay herself (glowing eyes that blink and look around) with a tilted orbit ring and a
 * light that circles her, passing behind and in front. Eyes look up and the light speeds up while thinking.
 */
export function AiOrb({ size = 36, busy = false }: { size?: number; busy?: boolean }) {
  const box = Math.round(size * 1.5);
  return (
    <span
      className={`ai-orbit relative grid shrink-0 place-items-center ${busy ? "ai-orbit-busy" : ""}`}
      style={{ width: box, height: box, margin: -(box - size) / 2, ["--R" as string]: `${box / 2}px` }}
      aria-hidden
    >
      <span className="ai-orbit-ring ai-orbit-back" />
      <Shay size={size} mood={busy ? "thinking" : "idle"} glow={false} className="relative z-[1]" />
      <span className="ai-orbit-ring ai-orbit-front" />
      <span className="ai-orbit-path">
        <span className="ai-orbit-x">
          <span className="ai-orbit-dot" />
        </span>
      </span>
    </span>
  );
}

const cardBase = "ai-card group relative block overflow-hidden rounded-[20px] ring-1 ring-white/10";
const shade = <span className="absolute inset-0 bg-[linear-gradient(180deg,rgb(0_0_0/0)_35%,rgb(4_20_13/0.92)_100%)]" />;
function Badge({ icon: I, children }: { icon: LucideIcon; children: React.ReactNode }) {
  return (
    <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold text-[#06190f] backdrop-blur">
      <I className="size-3" /> {children}
    </span>
  );
}

function ListingCard({ l, big = false, badge, delay }: { l?: Listing; big?: boolean; badge?: string; delay: number }) {
  if (!l) return <div />;
  return (
    <Link href={listingHref(l)} className={`${cardBase} ${big ? "h-[170px] shrink-0" : "h-full"}`} style={{ animationDelay: `${delay}ms` }}>
      <Image src={l.photos[0]} alt={l.title} fill sizes={big ? "440px" : "220px"} className="object-cover transition-transform duration-700 group-hover:scale-105" />
      {shade}
      {badge && <Badge icon={Sparkles}>{badge}</Badge>}
      <span className={`absolute right-2.5 top-2.5 rounded-full bg-[#071a12]/70 px-2.5 py-1 font-bold text-white ring-1 ring-white/15 backdrop-blur ${big ? "text-[13px]" : "text-[11.5px]"}`}>
        {aed(l.priceAed)}
        <span className="font-medium text-white/60">/mo</span>
      </span>
      <span className="absolute inset-x-3 bottom-2.5">
        {big && <span className="block truncate text-[14px] font-semibold leading-snug">{l.title}</span>}
        <span className={`flex items-center gap-1 truncate text-white/80 ${big ? "text-[12px]" : "text-[11.5px] font-semibold"}`}>
          <MapPin className="size-3 shrink-0" /> {areaName(l)}
          {big ? ` · ${TYPE_LABEL[l.type]}` : ""}
        </span>
      </span>
    </Link>
  );
}

function PlaceCard({ n, big = false, delay }: { n: Neighbourhood; big?: boolean; delay: number }) {
  return (
    <Link href={`/neighbourhoods/${n.slug}`} className={`${cardBase} ${big ? "h-[170px] shrink-0" : "h-full"}`} style={{ animationDelay: `${delay}ms` }}>
      <Image src={n.photo} alt={n.name} fill sizes={big ? "440px" : "220px"} className="object-cover transition-transform duration-700 group-hover:scale-105" />
      {shade}
      {big && <Badge icon={Crown}>Shay’s pick</Badge>}
      <span className="absolute inset-x-3 bottom-2.5">
        <span className={`block truncate font-semibold leading-snug ${big ? "text-[15px]" : "text-[12.5px]"}`}>{n.name}</span>
        {big ? (
          <span className="mt-1 flex flex-wrap gap-1">
            {n.perks.map((p) => (
              <span key={p.text} className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[10.5px] font-semibold ring-1 ring-white/15 backdrop-blur">
                <PerkIcon icon={p.icon} className="size-3" /> {p.text}
              </span>
            ))}
          </span>
        ) : (
          <span className="flex items-center gap-1 truncate text-[11px] text-white/75">
            <PerkIcon icon={n.perks[0].icon} className="size-3 shrink-0" /> {n.perks[0].text}
          </span>
        )}
      </span>
    </Link>
  );
}

function ServiceCard({ s, big = false, delay }: { s: Service; big?: boolean; delay: number }) {
  return (
    <Link href={`/services/${s.slug}`} className={`${cardBase} ${big ? "h-[170px] shrink-0" : "h-full"}`} style={{ animationDelay: `${delay}ms` }}>
      <Image src={s.photo} alt={s.name} fill sizes={big ? "440px" : "220px"} className="object-cover transition-transform duration-700 group-hover:scale-105" />
      {shade}
      {big && <Badge icon={Wrench}>Home services</Badge>}
      <span className="absolute inset-x-3 bottom-2.5">
        <span className={`block truncate font-semibold leading-snug ${big ? "text-[14px]" : "text-[12.5px]"}`}>{s.name}</span>
        {big && <span className="block truncate text-[12px] text-white/75">{s.hint}</span>}
      </span>
    </Link>
  );
}
