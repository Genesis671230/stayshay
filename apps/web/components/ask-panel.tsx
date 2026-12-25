"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { AREAS, AREA_BY_SLUG, TYPE_LABEL, parseSearchQuery, type ListingType } from "@stayshay/core/src/client.ts";
import { discover, type Discover, type DiscoverHome } from "@/lib/discover";
import { TRIPS } from "@/lib/trips";
import { openRide, openShay } from "@/lib/shay-bus";
import { searchHref } from "./marketplace";
import { track } from "./analytics";
import { trackClick } from "./track";
import { Icon, aed, type IconName } from "./ui";

/**
 * One search for everything. Before you type: neighbourhoods, best-value homes and offers, all live. While you type:
 * what we understood, how many homes match and the best of them. Anything else goes to Shay, the AI, as a question.
 */
type Mode = "rent" | "ride" | "buy" | "care";
const MODES: { id: Mode; label: string; icon: IconName; examples: string[] }[] = [
  { id: "rent", label: "Rent", icon: "key", examples: ["Studio in JVC under 4,000", "Furnished studio in Marina, bills included", "Room for a couple in Al Barsha", "Ladies partition near BurJuman under 1,500"] },
  { id: "ride", label: "Ride", icon: "car", examples: ["DXB Terminal 3 to Dubai Marina", "Downtown to Yas Island", "Sharjah to JLT"] },
  { id: "buy", label: "Buy", icon: "home", examples: ["1 bedroom off-plan under 900k", "Ready studio under 700k"] },
  { id: "care", label: "Care", icon: "heart", examples: ["Massage at home tonight", "Nails and blow-dry in JLT", "Physiotherapy at home"] },
];
const RIDE = /\b(ride|taxi|cab|driver|chauffeur|car ?lift|transfers?|pick[\s-]?up|drop[\s-]?off|airport|terminal|dxb|dwc|auh|shj)\b/i;
const CARE = /\b(massage|spa|nails?|manicure|pedicure|facial|wax(ing)?|hair ?cut|blow[\s-]?dry|keratin|makeup|make-up|physio\w*|caregiver|nurse|beard|barber|salon)\b/i;
const HOME = /\b(studio|room|bed ?space|partition|apartment|flat|bhk|rent|\d ?br)\b/i;
const PAIR = /^(?:(?:i need |a |ride |taxi |car |transfer |pick[\s-]?up )*from |(?:a )?(?:ride|taxi|transfer) )?(.{2,60}?)\s+to\s+(.{2,60})$/i;

const kind = (t: string) => TYPE_LABEL[t as ListingType] ?? "Home";

function HomeTile({ h, onGo }: { h: DiscoverHome; onGo: () => void }) {
  return (
    <Link href={`/listing/${h.id.toLowerCase()}`} prefetch={false} onClick={onGo} className="group w-[168px] shrink-0">
      <span className="relative block aspect-[4/3] overflow-hidden rounded-[16px] bg-surface">
        <Image src={h.photo} alt="" fill sizes="168px" className="no-reveal object-cover transition duration-500 group-hover:scale-105" />
        {h.below >= 50 && <span className="absolute bottom-2 left-2 rounded-[8px] bg-lime px-2 py-0.5 text-[13px] font-bold text-brand">{aed(h.below)} less</span>}
      </span>
      <span className="mt-2 block text-[15px] font-bold leading-tight text-ink">
        <span className="font-figure">{aed(h.price)}</span> <span className="text-[13px] font-normal text-muted">a month</span>
      </span>
      <span className="block truncate text-[13.5px] text-ink-2">{kind(h.type)}, {h.area}</span>
    </Link>
  );
}

const Title = ({ children }: { children: React.ReactNode }) => <p className="mb-2.5 text-[15px] font-bold text-ink">{children}</p>;
const row = "no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-1";

export function AskPanel({ sheet = false, autoFocus = false, onDone, onAsk = openShay }: { sheet?: boolean; autoFocus?: boolean; onDone?: () => void; onAsk?: (text: string) => void }) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("rent");
  const [text, setText] = useState("");
  const [open, setOpen] = useState(sheet || autoFocus);
  const [ex, setEx] = useState(0);
  const [data, setData] = useState<Discover | null>(null);
  const [hits, setHits] = useState<{ key: string; count: number; homes: DiscoverHome[] } | null>(null);
  const box = useRef<HTMLFormElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const examples = MODES.find((m) => m.id === mode)!.examples;

  // Two rounds of examples, then it rests. Stops as soon as someone types.
  useEffect(() => {
    if (text || ex >= examples.length * 2) return;
    const t = setTimeout(() => setEx((i) => i + 1), 3600);
    return () => clearTimeout(t);
  }, [ex, text, examples]);
  useEffect(() => {
    if (open) void discover().then(setData);
  }, [open]);
  useEffect(() => {
    if (sheet) return;
    const off = (e: Event) => (e instanceof KeyboardEvent ? e.key === "Escape" : !box.current?.contains(e.target as Node)) && setOpen(false);
    document.addEventListener("mousedown", off);
    document.addEventListener("keydown", off);
    return () => {
      document.removeEventListener("mousedown", off);
      document.removeEventListener("keydown", off);
    };
  }, [sheet]);

  const t = text.trim();
  const read = useMemo(() => {
    if (t.length < 3) return null;
    const pair = t.match(PAIR);
    const m: Mode = CARE.test(t) ? "care" : !HOME.test(t) && (RIDE.test(t) || (mode === "ride" && pair)) ? "ride" : "rent";
    const q = parseSearchQuery(t, AREAS);
    return { mode: m === "rent" && (q.intent === "buy" || mode === "buy") ? ("buy" as const) : m, pair, q };
  }, [t, mode]);
  const q = read?.q;
  const chips =
    read && q && (read.mode === "rent" || read.mode === "buy")
      ? ([q.type && read.mode === "rent" ? TYPE_LABEL[q.type] : null, q.beds != null && read.mode === "buy" ? (q.beds ? `${q.beds} bed` : "Studio") : null, q.areaSlug ? AREA_BY_SLUG.get(q.areaSlug)?.name : null, q.maxPrice ? `Up to ${aed(q.maxPrice)}` : null, q.gender ? (q.gender === "female" ? "Ladies" : "Gents") : null, q.billsIncluded ? "Bills included" : null].filter(Boolean) as string[])
      : [];

  // Live matches for what was understood so far.
  const key = read?.mode === "rent" && q?.understood ? new URLSearchParams(Object.entries({ area: q.areaSlug, type: q.type, max: q.maxPrice, gender: q.gender, bills: q.billsIncluded ? 1 : undefined }).flatMap(([k, v]) => (v ? [[k, String(v)]] : []))).toString() : "";
  useEffect(() => {
    if (!key) return;
    const stop = new AbortController();
    const w = setTimeout(() => {
      fetch(`/api/discover?${key}`, { signal: stop.signal })
        .then((r) => r.json())
        .then((j) => setHits({ key, count: j.count, homes: j.homes }))
        .catch(() => {});
    }, 250);
    return () => (clearTimeout(w), stop.abort());
  }, [key]);
  const found = hits && hits.key === key ? hits : null;

  const done = () => {
    if (!sheet) setOpen(false);
    onDone?.();
  };
  const go = (href: string) => (done(), router.push(href));
  const ask = () => (done(), onAsk(t));
  const ride = (d: Parameters<typeof openRide>[0] = {}) => (done(), openRide({ ...d, src: "ask" }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!t) return mode === "ride" ? ride() : input.current?.focus();
    track("ask_search", { intent: read?.mode ?? "", understood: !!q?.understood });
    if (read?.mode === "ride") return ride(read.pair ? { from: { name: read.pair[1].trim() }, to: { name: read.pair[2].trim() } } : {});
    if (read?.mode === "care") {
      const w = t.toLowerCase();
      const hit = data?.care.find((c) => c.name.toLowerCase().split(/\W+/).some((x) => x.length > 3 && w.includes(x.replace(/s$/, ""))));
      return go(hit ? `/services/${hit.slug}` : "/care");
    }
    if (!q?.understood) return ask();
    if (read?.mode === "buy") {
      const u = new URLSearchParams();
      if (/off[\s-]?plan/i.test(t)) u.set("status", "offplan");
      else if (/\bready\b/i.test(t)) u.set("status", "ready");
      if (q.beds != null) u.set("beds", String(q.beds));
      if (q.maxPrice) u.set("max", String(q.maxPrice));
      return go(`/buy${u.size ? `?${u}` : ""}`);
    }
    go(searchHref({ areaSlugs: q.areaSlug ? [q.areaSlug] : undefined, types: q.type ? [q.type] : undefined, maxPrice: q.maxPrice, gender: q.gender }));
  };

  const link = "flex min-h-12 w-full items-center justify-between gap-3 rounded-[14px] px-3 text-left text-[15px] font-semibold text-ink transition hover:bg-surface";
  const typing = (
    <div className="space-y-4" aria-live="polite">
      {chips.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {chips.map((c) => (
            <span key={c} className="ask-in rounded-full bg-mint px-3 py-1.5 text-[14px] font-semibold text-brand">{c}</span>
          ))}
        </div>
      )}
      {read?.mode === "rent" && found && (
        <>
          <button type="submit" className="flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-brand text-[16px] font-bold text-white">
            {found.count ? `See ${found.count} ${found.count === 1 ? "home" : "homes"}` : "See the closest homes"} <Icon name="arrow-right" size={16} />
          </button>
          {found.homes.length > 0 && <div className={row}>{found.homes.map((h) => <HomeTile key={h.id} h={h} onGo={done} />)}</div>}
        </>
      )}
      {read?.mode === "ride" && (
        <button type="submit" className="flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-brand text-[16px] font-bold text-white">
          <Icon name="car" size={18} /> {read.pair ? "Book this ride" : "Add your two places"}
        </button>
      )}
      {(read?.mode === "care" || (read?.mode === "buy" && q?.understood)) && (
        <button type="submit" className="flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-brand text-[16px] font-bold text-white">
          {read.mode === "care" ? "See treatments" : "See homes for sale"} <Icon name="arrow-right" size={16} />
        </button>
      )}
      <button type="button" onClick={ask} className={`${link} bg-surface`}>
        <span className="min-w-0 truncate"><Icon name="sparkle" size={16} className="mr-2 inline text-brand" />Ask our AI: “{t}”</span>
        <Icon name="arrow-right" size={15} className="shrink-0 text-muted" />
      </button>
    </div>
  );

  const idle = (
    <div className="space-y-5">
      {mode === "rent" && (
        <>
          <div>
            <Title>Top neighbourhoods</Title>
            <div className={row}>
              {(data?.areas ?? Array.from({ length: 5 }, () => null)).map((a, i) =>
                a ? (
                  <Link key={a.slug} href={a.count ? `/search?area=${a.slug}` : "/find"} prefetch={false} onClick={() => (trackClick("ask_area", a.slug), done())} style={{ animationDelay: `${i * 50}ms` }} className="ask-in group relative h-[132px] w-[126px] shrink-0 overflow-hidden rounded-[18px] bg-brand-deep text-white">
                    <Image src={a.photo} alt="" fill sizes="126px" className="no-reveal object-cover transition duration-500 group-hover:scale-110" />
                    <span className="absolute inset-0 bg-[linear-gradient(180deg,rgb(6_25_15/0)_30%,rgb(6_25_15/.9))]" />
                    <span className="absolute inset-x-3 bottom-2.5 leading-tight">
                      <span className="block text-[15.5px] font-bold">{a.name}</span>
                      <span className="block text-[13px] text-white/90">{a.count ? `from ${aed(a.from)}` : "Find me one"}</span>
                    </span>
                  </Link>
                ) : (
                  <span key={i} className="h-[132px] w-[126px] shrink-0 rounded-[18px] bg-surface" />
                ),
              )}
            </div>
          </div>
          {!!data?.homes.length && (
            <div>
              <Title>Best value right now</Title>
              <div className={row}>{data.homes.map((h) => <HomeTile key={h.id} h={h} onGo={done} />)}</div>
            </div>
          )}
        </>
      )}
      {mode === "ride" && (
        <div>
          <button type="button" onClick={() => ride()} className="mb-4 flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-brand text-[16px] font-bold text-white">
            <Icon name="pin" size={18} /> Add pick-up and drop-off
          </button>
          <Title>Popular from Dubai Airport</Title>
          <div className={row}>
            {TRIPS.map((x) => (
              <button key={x.label} type="button" onClick={() => ride({ from: x.from, to: x.to })} className="ask-in group relative h-[132px] w-[126px] shrink-0 overflow-hidden rounded-[18px] bg-brand-deep text-left text-white">
                <Image src={x.photo} alt="" fill sizes="126px" className="no-reveal object-cover transition duration-500 group-hover:scale-110" />
                <span className="absolute inset-0 bg-[linear-gradient(180deg,rgb(6_25_15/0)_30%,rgb(6_25_15/.9))]" />
                <span className="absolute inset-x-3 bottom-2.5 leading-tight">
                  <span className="block text-[15.5px] font-bold">{x.label}</span>
                  <span className="block text-[13px] text-white/90">Book this trip</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
      {mode === "care" && (
        <div>
          <Title>At your home</Title>
          <div className={row}>
            {data?.care.map((c) => (
              <Link key={c.slug} href={`/services/${c.slug}`} prefetch={false} onClick={done} className="ask-in group relative h-[132px] w-[126px] shrink-0 overflow-hidden rounded-[18px] bg-brand-deep text-white">
                <Image src={c.photo} alt="" fill sizes="126px" className="no-reveal object-cover transition duration-500 group-hover:scale-110" />
                <span className="absolute inset-0 bg-[linear-gradient(180deg,rgb(6_25_15/0)_30%,rgb(6_25_15/.9))]" />
                <span className="absolute inset-x-3 bottom-2.5 text-[15px] font-bold leading-tight">{c.name}</span>
              </Link>
            ))}
          </div>
        </div>
      )}
      {mode === "buy" && (
        <div>
          <Title>Homes for sale</Title>
          {[["Off-plan, pay in stages", "/buy?status=offplan"], ["Ready to move in", "/buy?status=ready"], ["Under AED 900,000", "/buy?max=900000"], ["Own for about the cost of rent", "/own-a-studio"]].map(([l, h]) => (
            <Link key={h} href={h} onClick={done} className={link}>{l} <Icon name="arrow-right" size={15} className="text-muted" /></Link>
          ))}
        </div>
      )}
      {!!data?.offers.length && (mode === "rent" || mode === "ride") && (
        <div>
          <Title>Offers</Title>
          {data.offers.filter((o) => o.key.startsWith(mode === "rent" ? "studio" : "ride")).slice(0, 3).map((o) => (
            <Link key={o.key} href={o.href} prefetch={false} onClick={() => (trackClick("ask_offer", o.key), done())} className={`${link} -mx-1`}>
              <span className="flex min-w-0 items-center gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#fff0eb] text-[#d63a17]"><Icon name="tag" size={16} /></span>
                <span className="truncate">{o.title}</span>
              </span>
              <Icon name="arrow-right" size={15} className="shrink-0 text-muted" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );

  const body = (
    <>
      <div className="mb-4 grid grid-cols-4 gap-1.5" role="group" aria-label="What for">
        {MODES.map((m) => {
          const on = (read?.mode ?? mode) === m.id;
          return (
            <button key={m.id} type="button" aria-pressed={on} onClick={() => (setMode(m.id), setText(""), setEx(0), trackClick("ask_mode", m.id))} className={`flex h-11 items-center justify-center gap-1.5 rounded-full text-[14.5px] font-bold transition active:scale-95 ${on ? "bg-ink text-white" : "bg-surface text-ink-2 hover:bg-mint"}`}>
              <Icon name={m.icon} size={16} /> {m.label}
            </button>
          );
        })}
      </div>
      {t.length > 2 ? typing : idle}
    </>
  );

  return (
    <form ref={box} onSubmit={submit} role="search" className={sheet ? "" : "relative z-50 mx-auto w-full max-w-[760px]"}>
      <div className={`flex h-[60px] items-center gap-3 rounded-full border bg-white pl-5 pr-2 transition ${open ? "ask-glow border-transparent" : "border-line-strong shadow-[0_6px_24px_rgb(9_44_34/0.10)] hover:border-brand"}`}>
        <Icon name="sparkle" size={21} className="ask-spark shrink-0 text-brand" />
        <span className="relative min-w-0 flex-1">
          <input
            ref={input}
            value={text}
            autoFocus={autoFocus}
            onFocus={() => setOpen(true)}
            onChange={(e) => (setText(e.target.value), setOpen(true))}
            aria-label="Say what you need: a home, a ride, or care at home"
            autoComplete="off"
            enterKeyHint="search"
            maxLength={200}
            className="nav-field h-11 w-full bg-transparent text-[16.5px] text-ink outline-none focus:outline-none"
          />
          {!text && (
            <span key={mode + ex} aria-hidden className="ask-hint pointer-events-none absolute inset-0 flex items-center truncate text-[16px] text-muted">
              {examples[ex % examples.length]}
            </span>
          )}
        </span>
        {text && (
          <button type="button" aria-label="Clear" onClick={() => (setText(""), input.current?.focus())} className="grid size-10 shrink-0 place-items-center rounded-full text-muted hover:bg-surface">
            <Icon name="close" size={15} />
          </button>
        )}
        <button type="submit" aria-label="Search" className="grid size-11 shrink-0 place-items-center rounded-full bg-brand text-white">
          <Icon name="search" size={18} />
        </button>
      </div>
      {sheet ? (
        <div className="mt-4">{body}</div>
      ) : (
        open && <div className="ask-in absolute inset-x-0 top-[calc(100%+12px)] max-h-[min(620px,calc(100dvh-220px))] overflow-y-auto rounded-[26px] bg-white p-4 shadow-[0_30px_80px_-20px_rgb(9_44_34/0.4)] ring-1 ring-line">{body}</div>
      )}
    </form>
  );
}
