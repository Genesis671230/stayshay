"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AREA_BY_SLUG, TYPE_LABEL, type Listing } from "@stayshay/core/src/client.ts";
import { Mark, aed } from "./ui";
import { Shay } from "./shay";
import { openShay } from "./shay-chat";
import { useMarketplace } from "./marketplace";

/**
 * "Film" cards: someone types what they need, Stayshay brings it up instantly, the team shows up, done.
 * Four stories (room, moving in, owners, home services). Every photo, area and rent comes from live listings;
 * services show "Quote on WhatsApp" because jobs are priced per job. It shows the flow, not a specific person.
 */
export type StoryKey = "room" | "moving" | "owner" | "services";

type Card = { id: string; title: string; meta: string; tag: string; photo: string };
type Arrive =
  | { kind: "booked"; photo: string; title: string; meta: string; note: string; sub: string }
  | { kind: "crew"; title: string; crew: string[]; job: string }
  | { kind: "inquiries"; photo: string; title: string; meta: string; bubbles: string[] };
type Story = {
  key: StoryKey;
  tab: string;
  query: string;
  chips: string[];
  steps: [string, string, string, string];
  lines: [string, string, string, string];
  caption: string;
  cards: Card[];
  arrive: Arrive;
  done: { photo: string; icon: "key" | "check" | "box" | "spark"; headline: string; sub: string };
};

const DUR = [3400, 2800, 3000, 2800];
const FALLBACK = ["/photos/furnished-studio.jpg", "/photos/executive.jpg", "/photos/furnished-living.jpg"];

function useStories(all: Listing[], keys: StoryKey[]): Story[] {
  const sig = keys.join(",");
  return useMemo(() => {
    const keys = sig.split(",") as StoryKey[];
    const live = all.filter((l) => l.photos?.[0] && (l.status ?? "live") === "live");
    const area = (l: Listing) => AREA_BY_SLUG.get(l.areaSlug)?.name ?? l.areaSlug;
    const card = (l: Listing): Card => ({ id: l.id, title: l.title, meta: `${TYPE_LABEL[l.type]} · ${area(l)}`, tag: aed(l.priceAed), photo: l.photos[0] });
    const rooms = live.filter((l) => l.type === "room");
    const pool = rooms.length >= 3 ? rooms : live;
    const sorted = [...pool].sort((a, b) => a.priceAed - b.priceAed);
    const lead = sorted[Math.min(2, Math.max(0, sorted.length - 1))];
    const same = lead ? sorted.filter((x) => x.areaSlug === lead.areaSlug) : [];
    const picks = lead ? [lead, ...(same.length >= 3 ? same : sorted).filter((x) => x.id !== lead.id)].slice(0, 3) : [];
    const cards: Card[] = picks.length
      ? picks.map(card)
      : FALLBACK.map((photo, i) => ({ id: `f${i}`, title: "Furnished room", meta: "Room · Dubai", tag: aed(1800 + i * 300), photo }));
    const best = cards[0];
    const bestArea = lead ? area(lead) : "Dubai";
    const cap = Math.ceil((Math.max(...(picks.length ? picks.map((p) => p.priceAed) : [2500])) + 1) / 250) * 250;
    const studio = live.find((l) => l.type === "studio") ?? lead;
    const ownerPhoto = studio?.photos[0] ?? FALLBACK[0];
    const ownerArea = studio ? area(studio) : "Al Barsha";
    const ownerRent = studio?.priceAed ?? 3200;
    const quote = "Quote on WhatsApp";

    const all4: Record<StoryKey, Story> = {
      room: {
        key: "room",
        tab: "Find a room",
        query: `${lead ? TYPE_LABEL[lead.type] : "Room"} in ${bestArea}, under ${aed(cap)}`,
        chips: ["Bills included", "Near metro", "This week"],
        steps: ["Search", "Match", "Viewing", "Home"],
        lines: ["Tell Shay what you need", "Real places, instantly", "Free viewing, booked", "Keys in hand"],
        caption: `${cards.length} places match`,
        cards,
        arrive: { kind: "booked", photo: best.photo, title: best.title, meta: `${bestArea} · ${best.tag} / month`, note: "Viewing booked on WhatsApp", sub: "Never pay before you’ve seen it" },
        done: { photo: best.photo, icon: "key", headline: "Welcome home.", sub: `${bestArea} · zero commission` },
      },
      moving: {
        key: "moving",
        tab: "Move in",
        query: `Move me to ${bestArea} on Saturday`,
        chips: ["Movers", "Furnished", "Same day"],
        steps: ["Ask", "Plan", "Movers", "Moved"],
        lines: ["One message, whole move", "Room + movers, lined up", "The team is on the way", "Unpacked and settled"],
        caption: "Your move, sorted",
        cards: [
          { id: "mv", title: "Movers & packing", meta: "Van, crew, boxes", tag: quote, photo: "/photos/studio.jpg" },
          { ...best, meta: `Your room · ${bestArea}` },
        ],
        arrive: { kind: "crew", title: "Moving team arriving", crew: ["Team lead", "Mover", "Mover"], job: "Loading your boxes" },
        done: { photo: best.photo, icon: "box", headline: "Moved in.", sub: "Bed made, boxes gone" },
      },
      owner: {
        key: "owner",
        tab: "List a place",
        query: `Studio in ${ownerArea}, furnished, ${aed(ownerRent)}`,
        chips: ["Photos", "Bills incl.", "Free to list"],
        steps: ["Describe", "Live", "Renters", "Rented"],
        lines: ["Type it like a message", "Your listing, written for you", "Ready renters reach out", "Rented. Calls stop."],
        caption: "Listing live",
        cards: [{ id: "own", title: `Furnished studio · ${ownerArea}`, meta: "Reviewed and live", tag: aed(ownerRent), photo: ownerPhoto }],
        arrive: { kind: "inquiries", photo: ownerPhoto, title: `Studio · ${ownerArea}`, meta: `${aed(ownerRent)} / month`, bubbles: ["Is it still available?", "Can I view Thursday 6pm?", "Moving in on the 1st"] },
        done: { photo: ownerPhoto, icon: "check", headline: "Rented.", sub: "Zero commission, one tap" },
      },
      services: {
        key: "services",
        tab: "Home services",
        query: "Deep clean my apartment tomorrow",
        chips: ["Photo of the job", "Morning slot", "Any area"],
        steps: ["Ask", "Quote", "Team", "Done"],
        lines: ["Say what needs doing", "The right service, instantly", "Professionals at your door", "Job done, spotless"],
        caption: "Services for this job",
        cards: [
          { id: "dc", title: "Deep cleaning", meta: "Kitchen, bathroom, floors", tag: quote, photo: "/photos/living.jpg" },
          { id: "ac", title: "AC service", meta: "Clean, gas, not cooling", tag: quote, photo: "/photos/room.jpg" },
          { id: "hm", title: "Handyman", meta: "Fix, mount, assemble", tag: quote, photo: "/photos/svc-handyman.jpg" },
        ],
        arrive: { kind: "crew", title: "Cleaning team arriving", crew: ["Supervisor", "Cleaner", "Cleaner"], job: "Deep clean in progress" },
        done: { photo: "/photos/living.jpg", icon: "spark", headline: "Spotless.", sub: "Checked by the supervisor" },
      },
    };
    return keys.map((k) => all4[k]);
  }, [all, sig]);
}

/** A friendly illustrated pro (no real faces or names), with a role tag. */
function Pro({ role, i }: { role: string; i: number }) {
  const tones = ["#6EE7B7", "#A7F3CF", "#8FE3BD"];
  return (
    <span className="hs-crew flex flex-col items-center gap-1" style={{ animationDelay: `${0.9 + i * 0.22}s` }}>
      <svg viewBox="0 0 48 48" className="size-11 drop-shadow-[0_6px_12px_rgb(0_0_0/0.35)]">
        <circle cx="24" cy="24" r="24" fill="#123D2E" />
        <path d="M8 44c2-9 8-13 16-13s14 4 16 13" fill={tones[i % 3]} />
        <circle cx="24" cy="19" r="8" fill="#F4E3D0" />
        <path d="M15.5 17.5a8.5 8.5 0 0 1 17 0Z" fill="#0F3427" />
        <rect x="14" y="16" width="20" height="3" rx="1.5" fill={tones[i % 3]} />
      </svg>
      <span className="rounded-full bg-white/12 px-2 py-0.5 text-[10px] font-semibold text-white/90">{role}</span>
    </span>
  );
}

function DoneIcon({ icon }: { icon: Story["done"]["icon"] }) {
  const p = {
    key: <><circle cx="7.5" cy="15.5" r="4.5" /><path d="m10.7 12.3 9.8-9.8M17 6l3 3M15 8l2 2" /></>,
    check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
    box: <><path d="M21 8 12 3 3 8v8l9 5 9-5Z" /><path d="m3 8 9 5 9-5M12 13v8" /></>,
    spark: <><path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2Z" /><path d="M19 3v4M17 5h4" /></>,
  }[icon];
  return (
    <svg viewBox="0 0 24 24" className="size-8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {p}
    </svg>
  );
}

export function StoryFilm({ stories: keys = ["room", "moving", "owner", "services"], compact = false, className = "" }: { stories?: StoryKey[]; compact?: boolean; className?: string }) {
  const { all } = useMarketplace();
  const stories = useStories(all, keys);
  const [s, setS] = useState(0);
  const [step, setStep] = useState(0);
  const [typed, setTyped] = useState(0);
  const [still, setStill] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [clock, setClock] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const story = stories[s % stories.length];
  const halt = still || paused || hidden;

  // Pause while off screen (saves battery) and while someone hovers to read.
  useEffect(() => {
    const el = root.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => setHidden(!e.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (halt) return;
    const t = setInterval(() => setClock((c) => c + 1), 1000);
    return () => clearInterval(t);
  }, [halt]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStill(true);
      setStep(1);
      setTyped(999);
    }
  }, []);

  // Time left in the current scene, so a pause (hover / off screen) resumes where it stopped, in step with the bar.
  const left = useRef(DUR[0]);
  const scene = useRef("");
  useEffect(() => {
    const id = `${s}-${step}`;
    if (scene.current !== id) {
      scene.current = id;
      left.current = DUR[step];
    }
    if (halt) return;
    const t0 = Date.now();
    const t = setTimeout(() => {
      if (step === 3) {
        setStep(0);
        setTyped(0);
        setS((x) => x + 1);
      } else setStep(step + 1);
    }, left.current);
    return () => {
      clearTimeout(t);
      left.current -= Date.now() - t0;
    };
  }, [s, step, halt]);

  useEffect(() => {
    if (halt || step !== 0 || typed >= story.query.length) return;
    const t = setTimeout(() => setTyped((n) => n + 1), typed === 0 ? 380 : 36);
    return () => clearTimeout(t);
  }, [typed, step, story.query, halt]);

  const jump = (i: number) => {
    setS(i);
    setStep(0);
    setTyped(0);
    setClock(0);
  };
  const tabs = stories.length > 1;
  const h = compact ? "h-[380px]" : "h-[420px]";
  const top = tabs ? 104 : 64;
  const a = story.arrive;
  const tc = `00:${String(clock % 60).padStart(2, "0")}`;
  const doneTyping = typed >= story.query.length;

  return (
    <div
      ref={root}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className={`hs-frame relative w-full rounded-[30px] p-px shadow-[0_40px_100px_-30px_rgb(5_25_18/0.85),0_0_0_1px_rgb(255_255_255/0.04)] ${halt && !still ? "hs-paused" : ""} ${className}`}
    >
    <div className={`hs relative w-full overflow-hidden rounded-[29px] bg-[#0a241b] text-white ${h}`}>
      <div className="hs-aurora pointer-events-none absolute inset-0" aria-hidden>
        <span className="hs-blob hs-blob-a" />
        <span className="hs-blob hs-blob-b" />
      </div>
      <div className="hs-grain pointer-events-none absolute inset-0 z-[5]" aria-hidden />
      <div className="pointer-events-none absolute inset-0 z-[5] bg-[radial-gradient(120%_90%_at_50%_40%,transparent_55%,rgb(0_0_0/0.45)_100%)]" aria-hidden />
      {tabs && (
        <div className="no-scrollbar absolute inset-x-3 top-3 z-20 flex gap-1 overflow-x-auto rounded-full border border-white/10 bg-white/[0.06] p-1 backdrop-blur-md" role="tablist" aria-label="Stories">
          {stories.map((x, i) => (
            <button
              key={x.key}
              role="tab"
              aria-selected={i === s % stories.length}
              onClick={() => jump(i)}
              className={`h-7 shrink-0 rounded-full px-3 text-[11.5px] font-bold transition-all duration-300 ${i === s % stories.length ? "bg-[linear-gradient(135deg,#a7f3cf,#6ee7b7)] text-brand-deep shadow-[0_0_18px_rgb(110_231_183/0.45)]" : "text-white/65 hover:bg-white/10 hover:text-white"}`}
            >
              {x.tab}
            </button>
          ))}
        </div>
      )}
      <div className="absolute inset-x-0 z-10 flex items-center gap-3 px-4" style={{ top: tabs ? 52 : 16 }}>
        <Shay size={32} mood={step === 0 ? (typed >= story.query.length ? "thinking" : "talking") : step === 1 ? "thinking" : "happy"} />
        <div key={`${s}-${step}`} className="hs-fade min-w-0 flex-1 leading-tight">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#6ee7b7]/80">
            {String(step + 1).padStart(2, "0")} · {story.steps[step]}
          </p>
          <p className="truncate text-[14px] font-semibold">{story.lines[step]}</p>
        </div>
        <span className="font-figure flex shrink-0 items-center gap-1.5 rounded-full border border-white/10 bg-black/20 px-2 py-1 text-[10.5px] font-semibold text-white/80 backdrop-blur">
          <span className={`size-1.5 rounded-full ${halt && !still ? "bg-white/50" : "hs-rec bg-[#ff6b5e]"}`} /> {halt && !still ? "Paused" : tc}
        </span>
      </div>

      <div className="absolute inset-x-4 bottom-[52px]" style={{ top }}>
        {/* 0 · typing */}
        <div className={`hs-scene ${step === 0 ? "hs-on" : ""}`}>
          <div className="rounded-[18px] bg-white p-1.5 text-ink shadow-[0_18px_40px_-16px_rgb(0_0_0/0.6)]">
            <div className="flex items-center gap-2 rounded-[14px] px-3 py-2.5">
              <svg viewBox="0 0 24 24" className="size-4 shrink-0 text-fresh" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                <path d="M11 19a8 8 0 1 1 0-16 8 8 0 0 1 0 16Zm10 2-4.35-4.35" />
              </svg>
              <span className="min-w-0 flex-1 text-[13.5px] font-medium leading-snug">
                {story.query.slice(0, typed)}
                <span className="hs-caret ml-px inline-block h-[15px] w-[2px] translate-y-[2px] bg-fresh" />
              </span>
              <span className={`relative grid size-7 shrink-0 place-items-center rounded-full bg-brand text-white transition-transform ${doneTyping ? "hs-press" : ""}`}>
                {doneTyping && <span className="hs-ripple absolute inset-0 rounded-full" />}
                <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </span>
            </div>
          </div>
          {doneTyping && !still && (
            <svg viewBox="0 0 24 24" className="hs-cursor pointer-events-none absolute right-1 top-5 z-10 size-6 drop-shadow-[0_4px_8px_rgb(0_0_0/0.5)]" aria-hidden>
              <path d="M5 3l14 8-6 1.6L10 19Z" fill="#fff" stroke="#0b2a1f" strokeWidth="1.4" strokeLinejoin="round" />
            </svg>
          )}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {story.chips.map((c, i) => (
              <span key={c} className="hs-chip rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[11.5px] font-medium text-white/85" style={{ animationDelay: `${1.4 + i * 0.22}s` }}>
                {c}
              </span>
            ))}
          </div>
          <div className="hs-pulse mx-auto mt-5 grid size-20 place-items-center rounded-full">
            <Shay size={50} mood="thinking" glow={false} />
          </div>
        </div>

        {/* 1 · results */}
        <div className={`hs-scene ${step === 1 ? "hs-on" : ""}`}>
          <p className="flex items-center gap-1.5 text-[12px] font-semibold text-[#bfeed6]">
            <span className="hs-rec size-1.5 rounded-full bg-[#6ee7b7]" /> {story.caption} · in seconds
          </p>
          <div className="mt-2 space-y-2">
            {story.cards.map((r, i) => (
              <div key={r.id} className="hs-card relative flex items-center gap-3 overflow-hidden rounded-[16px] bg-white p-2 text-ink shadow-[0_14px_30px_-18px_rgb(0_0_0/0.7)]" style={{ animationDelay: `${0.12 + i * 0.26}s` }}>
                <span className="hs-shine pointer-events-none absolute inset-0" style={{ animationDelay: `${0.5 + i * 0.26}s` }} />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={r.photo} alt="" className="h-12 w-16 shrink-0 rounded-[10px] object-cover" loading="lazy" />
                <div className="min-w-0 flex-1 leading-tight">
                  <p className="truncate text-[13px] font-bold">{r.title}</p>
                  <p className="truncate text-[11.5px] text-muted">{r.meta}</p>
                </div>
                <span className="flex shrink-0 flex-col items-end gap-0.5">
                  <span className="rounded-full bg-[linear-gradient(135deg,#e1efe4,#d3f0b9)] px-2 py-1 text-[11px] font-bold text-brand">{r.tag}</span>
                  {i === 0 && story.key === "room" && <span className="text-[9.5px] font-bold uppercase tracking-wide text-fresh">Best match</span>}
                </span>
              </div>
            ))}
            {story.key === "owner" && (
              <div className="hs-card flex gap-1.5" style={{ animationDelay: ".7s" }}>
                {["Photos ✓", "Rent ✓", "Rules ✓", "Live ✓"].map((c) => (
                  <span key={c} className="rounded-full bg-[#6ee7b7]/20 px-2.5 py-1 text-[11px] font-bold text-[#bfeed6]">
                    {c}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 2 · the team / viewing / renters */}
        <div className={`hs-scene ${step === 2 ? "hs-on" : ""}`}>
          {a.kind === "booked" && (
            <div className="relative h-full overflow-hidden rounded-[20px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={a.photo} alt="" className="hs-kb absolute inset-0 h-full w-full object-cover" />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_30%,rgb(9_44_34/0.92)_100%)]" />
              <div className="absolute inset-x-3 bottom-3">
                <p className="truncate text-[15px] font-bold">{a.title}</p>
                <p className="text-[12px] text-white/75">{a.meta}</p>
                <div className="hs-pop mt-2.5 flex items-center gap-2 rounded-[14px] bg-white px-3 py-2 text-ink" style={{ animationDelay: ".6s" }}>
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-whatsapp text-white">
                    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <path className="hs-tick" d="m5 12.5 4.5 4.5L19 7.5" />
                    </svg>
                  </span>
                  <div className="leading-tight">
                    <p className="text-[12.5px] font-bold">{a.note}</p>
                    <p className="text-[11px] text-muted">{a.sub}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
          {a.kind === "crew" && (
            <div className="relative flex h-full flex-col overflow-hidden rounded-[20px] bg-[linear-gradient(180deg,#174d3a,#0b2a1f)] p-4">
              <p className="text-[13px] font-bold">{a.title}</p>
              <p className="text-[11.5px] text-white/60">Stayshay team · on time</p>
              {/* road + van */}
              <div className="relative mt-4 h-16">
                <div className="absolute inset-x-0 bottom-2 h-[3px] rounded-full bg-[repeating-linear-gradient(90deg,rgb(255_255_255/0.35)_0_14px,transparent_14px_26px)] hs-road" />
                <svg viewBox="0 0 96 48" className="hs-van absolute bottom-2 left-1/2 -ml-14 h-14 w-28">
                  <rect x="2" y="8" width="58" height="28" rx="6" fill="#F6F3EC" />
                  <path d="M60 16h18l14 12v8H60Z" fill="#6EE7B7" />
                  <path d="M66 20h10l8 8H66Z" fill="#0F3427" opacity=".6" />
                  <rect x="10" y="16" width="22" height="12" rx="3" fill="#123D2E" />
                  <path d="M14 26V20a3 3 0 0 1 6 0v6" fill="#6EE7B7" />
                  <circle cx="20" cy="38" r="6" fill="#0F3427" />
                  <circle cx="74" cy="38" r="6" fill="#0F3427" />
                  <circle cx="20" cy="38" r="2.4" fill="#F6F3EC" />
                  <circle cx="74" cy="38" r="2.4" fill="#F6F3EC" />
                </svg>
              </div>
              <div className="mt-2 flex justify-center gap-4">
                {a.crew.map((r, i) => (
                  <Pro key={i} role={r} i={i} />
                ))}
              </div>
              <div className="mt-auto">
                <div className="flex justify-between text-[11px] font-semibold text-white/70">
                  <span>{a.job}</span>
                  <span className="text-[#6ee7b7]">On it</span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/12">
                  <div className="hs-job h-full rounded-full bg-[linear-gradient(90deg,#2b9a6a,#6ee7b7)]" />
                </div>
              </div>
            </div>
          )}
          {a.kind === "inquiries" && (
            <div className="relative h-full overflow-hidden rounded-[20px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={a.photo} alt="" className="hs-kb absolute inset-0 h-full w-full object-cover opacity-60" />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(9_44_34/0.35),rgb(9_44_34/0.92))]" />
              <div className="absolute inset-x-3 top-3 flex items-center justify-between">
                <span className="rounded-full bg-[#6ee7b7] px-2.5 py-1 text-[11px] font-bold text-brand-deep">Live</span>
                <span className="text-[12px] font-semibold">{a.meta}</span>
              </div>
              <div className="absolute inset-x-3 bottom-3 space-y-2">
                {a.bubbles.map((b, i) => (
                  <div key={b} className={`hs-bubble flex items-end gap-2 ${i % 2 ? "justify-end" : ""}`} style={{ animationDelay: `${0.3 + i * 0.6}s` }}>
                    <span className={`max-w-[80%] rounded-[16px] px-3 py-2 text-[12.5px] font-medium ${i % 2 ? "rounded-br-[4px] bg-[#dcf8c6] text-ink" : "rounded-bl-[4px] bg-white text-ink"}`}>{b}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 3 · done */}
        <div className={`hs-scene ${step === 3 ? "hs-on" : ""}`}>
          <div className="relative h-full overflow-hidden rounded-[20px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={story.done.photo} alt="" className="hs-kb2 absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgb(9_44_34/0.3)_0%,rgb(9_44_34/0.88)_75%)]" />
            <div className="hs-rays pointer-events-none absolute left-1/2 top-[44%] size-[520px] -translate-x-1/2 -translate-y-1/2" aria-hidden />
            {[...Array(18)].map((_, i) => (
              <span
                key={i}
                className={`hs-spark absolute ${i % 3 === 0 ? "h-2.5 w-1 rounded-[1px]" : "size-1.5 rounded-full"}`}
                style={{ left: `${6 + ((i * 37) % 88)}%`, top: `${14 + ((i * 53) % 60)}%`, animationDelay: `${(i % 6) * 0.14}s`, background: ["#6ee7b7", "#d3f0b9", "#ffffff"][i % 3], rotate: `${(i * 47) % 180}deg` }}
              />
            ))}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="hs-key relative grid size-16 place-items-center rounded-full bg-white text-brand shadow-[0_0_0_10px_rgb(110_231_183/0.18),0_0_60px_rgb(110_231_183/0.55)]">
                <DoneIcon icon={story.done.icon} />
              </span>
              <p className="hs-pop font-display mt-4 text-[30px] leading-none" style={{ animationDelay: ".35s" }}>
                {story.done.headline}
              </p>
              <p className="hs-pop mt-2 text-[12.5px] text-white/80" style={{ animationDelay: ".55s" }}>
                {story.done.sub}
              </p>
              <span className="hs-pop mt-4 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold text-white/85 backdrop-blur" style={{ animationDelay: ".8s" }}>
                <Mark size={14} light /> Stayshay
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute inset-x-4 bottom-4 z-10 flex items-center gap-2">
        {story.steps.map((label, i) => (
          <div key={label} className="flex-1">
            <div className="h-[3px] overflow-hidden rounded-full bg-white/15">
              <div
                key={`${s}-${i}-${step}`}
                className={`h-full rounded-full bg-[linear-gradient(90deg,#2b9a6a,#6ee7b7)] ${i < step || still ? "w-full" : i === step ? "hs-bar shadow-[0_0_10px_rgb(110_231_183/0.8)]" : "w-0"}`}
                style={i === step && !still ? { animationDuration: `${DUR[i]}ms` } : undefined}
              />
            </div>
            <p className={`mt-1 text-[10px] font-semibold ${i === step ? "text-white" : "text-white/45"}`}>{label}</p>
          </div>
        ))}
        <button onClick={() => openShay()} className="ml-1 h-8 shrink-0 rounded-full bg-[linear-gradient(135deg,#a7f3cf,#6ee7b7)] px-3.5 text-[12px] font-bold text-brand-deep shadow-[0_0_20px_rgb(110_231_183/0.35)] transition-transform hover:scale-105">
          Ask Shay
        </button>
      </div>
    </div>
    </div>
  );
}
