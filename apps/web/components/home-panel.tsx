"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { ArrowLeftRight, Building2, Car, Heart, House, Plane, type LucideIcon } from "lucide-react";
import { AREAS, searchAreas } from "@stayshay/core/src/client.ts";
import { DayField, PickField, TextField, fieldBox, fieldName, fieldValue, mainButton, onDark, uaeDate, useToday } from "./fields";
import { HomeFilm } from "./home-film";
import { useMarketplace } from "./marketplace";
import { trackClick } from "./track";

// The ride form brings the route map with it, so it loads when its tab is opened. The space it needs is held.
const RideBooking = dynamic(() => import("./ride-booking").then((m) => m.RideBooking), { loading: () => <div className="h-[280px]" /> });

type Tab = "homes" | "rides" | "lift" | "flights" | "care" | "buy";
/** `quick` are one-tap ways in, shown under the form on a computer. */
const TABS: { key: Tab; name: string; icon: LucideIcon; title: string; sub: string; quick: [string, string][] }[] = [
  { key: "homes", name: "Homes", icon: House, title: "Your next home, by the month", sub: "", quick: [["Studios", "/rent/studios"], ["Private rooms", "/rent/rooms"], ["Bed spaces", "/rent/bed-space"], ["Family homes", "/family"], ["Near the metro", "/metro"]] },
  { key: "rides", name: "Rides", icon: Car, title: "Door to door, at your time", sub: "Book in a minute. Your quote follows on this page and on WhatsApp.", quick: [["Airport pick-up", "/airport-pickup"], ["City to city", "/transfers"], ["Car with driver", "/car-service"], ["Rent a car", "/car-rental"]] },
  { key: "lift", name: "Car lift", icon: ArrowLeftRight, title: "To work and back, every working day", sub: "Give us home, work and your hours. We plan the route and send a monthly quote.", quick: [["How car lift works", "/car-lift"], ["School transport", "/rides/student-transport"], ["For a whole team", "/rides/corporate-fleet"]] },
  { key: "flights", name: "Flights", icon: Plane, title: "Follow any flight, anywhere", sub: "Landing time, terminal and baggage belt. Then book the pick-up.", quick: [["Dubai DXB", "/flights/dxb"], ["Abu Dhabi AUH", "/flights/auh"], ["Sharjah SHJ", "/flights/shj"], ["All airports", "/flights"]] },
  { key: "care", name: "Care", icon: Heart, title: "Care that comes to your door", sub: "Choose what you need and a time. We bring everything.", quick: [["Hair", "/services/hair-salon-at-home"], ["Massage", "/services/massage-at-home"], ["Nails", "/services/manicure-at-home"], ["Physiotherapy", "/services/physiotherapy-at-home"], ["Home repairs", "/services"]] },
  { key: "buy", name: "Buy", icon: Building2, title: "Own a home, one payment at a time", sub: "New projects and ready homes, with their payment plans.", quick: [["Ready now", "/buy?handover=ready"], ["All projects", "/buy"], ["Sell a home", "/sell"]] },
];
const RENTS = [1000, 1500, 2500, 4000, 6000, 10000];
const PRICES = [500_000, 750_000, 1_000_000, 1_500_000, 2_000_000, 3_000_000, 5_000_000];
const query = (q: Record<string, string>) => {
  const p = new URLSearchParams(Object.entries(q).filter(([, v]) => v));
  return p.size ? `?${p}` : "";
};

/** City, area or landmark. A tapped area is exact; anything else goes to the search as typed. */
function AreaField({ value, onChange }: { value: { text: string; slug: string }; onChange: (v: { text: string; slug: string }) => void }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(-1);
  const list = value.slug ? [] : searchAreas(AREAS, value.text, 5).map((m) => m.area);
  const show = open && list.length > 0;
  const pick = (a: { name: string; slug: string }) => (onChange({ text: a.name, slug: a.slug }), setOpen(false));
  return (
    <div className={fieldBox} onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}>
      <label htmlFor={id} className={fieldName}>Where</label>
      <input
        id={id}
        role="combobox"
        aria-expanded={show}
        aria-controls={`${id}-list`}
        aria-activedescendant={show && at >= 0 ? `${id}-${at}` : undefined}
        aria-autocomplete="list"
        autoComplete="off"
        className={fieldValue}
        placeholder="City, area or landmark"
        value={value.text}
        maxLength={80}
        onFocus={() => setOpen(true)}
        onChange={(e) => (onChange({ text: e.target.value, slug: "" }), setOpen(true), setAt(-1))}
        onKeyDown={(e) => {
          if (e.key === "Escape") return setOpen(false);
          if (!show) return;
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            setAt((x) => (x + (e.key === "ArrowDown" ? 1 : list.length - (x < 0 ? 0 : 1))) % list.length);
          } else if (e.key === "Enter" && at >= 0) {
            e.preventDefault();
            pick(list[at]);
          }
        }}
      />
      {show && (
        <ul id={`${id}-list`} role="listbox" aria-label="Areas" onMouseDown={(e) => e.preventDefault()} className="absolute inset-x-0 top-[calc(100%+6px)] z-30 min-w-[300px] overflow-hidden lg:top-[calc(100%+14px)] rounded-[16px] bg-white shadow-[0_8px_24px_rgb(11_42_31/0.25)]">
          {list.map((a, i) => (
            <li key={a.slug} id={`${id}-${i}`} role="option" aria-selected={i === at} onClick={() => pick(a)} className={`flex min-h-[48px] cursor-pointer items-center justify-between gap-3 border-b border-line px-4 text-[16px] last:border-0 hover:bg-surface ${i === at ? "bg-surface" : ""}`}>
              {a.name} <span className="text-[14px] text-ink-2">{a.emirate}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Go({ children }: { children: string }) {
  return <button type="submit" className={`${mainButton} ${onDark}`}>{children}</button>;
}

/** The top of the homepage: pick what you need, and the headline and the form follow. */
export function HomePanel({ care, buyAreas, handovers }: { care: { slug: string; name: string }[]; buyAreas: string[]; handovers: string[] }) {
  const router = useRouter();
  const homes = useMarketplace().all.length;
  const today = useToday();
  const [tab, setTab] = useState<Tab>("homes");
  const [where, setWhere] = useState({ text: "", slug: "" });
  const [v, setV] = useState({ movein: "", rent: "", flight: "", flyOn: "", job: "", careAt: "", careOn: "", buyAt: "", price: "", ready: "" });
  const set = (k: keyof typeof v) => (x: string) => setV((o) => ({ ...o, [k]: x }));
  const on = (k: keyof typeof v) => (e: { target: { value: string } }) => set(k)(e.target.value);
  const go = (href: string) => (e: React.FormEvent) => {
    e.preventDefault();
    trackClick("home_panel", tab);
    router.push(href);
  };
  const forms: Record<Tab, React.ReactNode> = {
    homes: (
      <form className="bar grid gap-2" onSubmit={go(`/search${query({ area: where.slug, q: where.slug ? "" : where.text.trim(), movein: v.movein, max: v.rent })}`)}>
        <AreaField value={where} onChange={setWhere} />
        <div className="grid grid-cols-2 gap-2 lg:contents">
          <DayField label="Move in" value={v.movein} min={today} onChange={set("movein")} empty="Any date" />
          <PickField label="Budget" value={v.rent} onChange={on("rent")}>
            <option value="">Any</option>
            {RENTS.map((n) => <option key={n} value={n}>Up to {n.toLocaleString("en-US")}</option>)}
          </PickField>
        </div>
        <Go>See homes</Go>
      </form>
    ),
    rides: <RideBooking key="rides" mode="transfer" bare dark />,
    lift: <RideBooking key="lift" mode="monthly" what="Monthly car lift" city="UAE" bare dark />,
    flights: (
      <form className="bar grid gap-2" onSubmit={(e) => go(`/flights${query({ flight: v.flight.replace(/\s/g, "").toUpperCase(), date: v.flyOn || uaeDate() })}`)(e)}>
        <TextField label="Flight number" placeholder="EK 203" value={v.flight} onChange={on("flight")} autoCapitalize="characters" autoComplete="off" spellCheck={false} maxLength={9} required />
        <DayField label="Date" value={v.flyOn} onChange={set("flyOn")} />
        <Go>Track this flight</Go>
      </form>
    ),
    care: (
      <form className="bar grid gap-2" onSubmit={go(`/services/${v.job || care[0].slug}${query({ area: v.careAt.trim(), date: v.careOn })}#order`)}>
        <PickField label="What you need" value={v.job} onChange={on("job")} required>
          <option value="" disabled>Choose one</option>
          {care.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
        </PickField>
        <TextField label="Where" placeholder="Your area" value={v.careAt} onChange={on("careAt")} maxLength={60} autoComplete="address-level2" />
        <DayField label="When" value={v.careOn} min={today} onChange={set("careOn")} />
        <Go>Choose a time</Go>
      </form>
    ),
    buy: (
      <form className="bar grid gap-2" onSubmit={go(`/buy${query({ area: v.buyAt, max: v.price, handover: v.ready })}`)}>
        <PickField label="Where" value={v.buyAt} onChange={on("buyAt")}>
          <option value="">Any area</option>
          {buyAreas.map((a) => <option key={a}>{a}</option>)}
        </PickField>
        <div className="grid grid-cols-2 gap-2 lg:contents">
          <PickField label="Budget" value={v.price} onChange={on("price")}>
            <option value="">Any</option>
            {PRICES.map((n) => <option key={n} value={n}>Up to {n < 1e6 ? `${n / 1e3}K` : `${n / 1e6}M`}</option>)}
          </PickField>
          <PickField label="Handover" value={v.ready} onChange={on("ready")}>
            <option value="">Any time</option>
            <option value="ready">Ready now</option>
            {handovers.map((y) => <option key={y} value={y}>By end of {y}</option>)}
          </PickField>
        </div>
        <Go>See projects</Go>
      </form>
    ),
  };
  const now = TABS.find((t) => t.key === tab)!;
  const sub = tab === "homes" ? (homes ? `${homes.toLocaleString("en-US")} homes to rent across the UAE today.` : "") : now.sub;
  return (
    <section className="relative z-[1] bg-brand-deep text-white" data-track-section="home_panel">
      <HomeFilm scene={tab} />
      <div className="relative mx-auto max-w-[1240px] pb-7 pt-1.5 lg:flex lg:min-h-[max(620px,min(86vh,780px))] lg:flex-col lg:justify-end lg:px-8 lg:pb-12 lg:pt-28">
        <div role="group" aria-label="What do you need?" className="no-scrollbar flex overflow-x-auto px-3 lg:order-2 lg:mt-8 lg:w-fit lg:gap-1 lg:rounded-full lg:bg-[rgb(11_42_31/.62)] lg:p-1.5 lg:backdrop-blur-md">
          {TABS.map((t) => (
            <button key={t.key} type="button" aria-pressed={tab === t.key} onClick={() => (setTab(t.key), trackClick("home_tab", t.key))} className={`flex h-[64px] min-w-[56px] flex-1 shrink-0 flex-col items-center justify-center gap-1.5 whitespace-nowrap rounded-[12px] px-1 text-[12px] font-semibold transition duration-300 lg:h-12 lg:flex-none lg:flex-row lg:gap-2.5 lg:rounded-full lg:px-5 lg:text-[16px] ${tab === t.key ? "bg-white text-ink" : "text-white hover:bg-white/15"}`}>
              <t.icon size={22} strokeWidth={1.8} aria-hidden className="lg:size-5" /> {t.name}
            </button>
          ))}
        </div>
        <div key={tab} className="hero-in lg:order-1">
          <h1 className="mt-5 min-h-[70px] px-5 text-[32px] font-bold leading-[1.1] tracking-[-0.03em] text-balance lg:mt-0 lg:min-h-0 lg:max-w-[820px] lg:px-0 lg:text-[68px] lg:leading-[1.02] lg:tracking-[-0.04em]">{now.title}</h1>
          {sub && <p className="mt-4 hidden text-[20px] leading-snug lg:block">{sub}</p>}
        </div>
        <div className="mt-4 px-5 lg:order-3 lg:px-0">{forms[tab]}</div>
        <ul key={`${tab}-quick`} className="hero-in mt-5 hidden flex-wrap items-center gap-x-6 text-[16px] font-semibold lg:order-4 lg:flex">
          {now.quick.map(([name, href]) => (
            <li key={href}>
              <Link href={href} onClick={() => trackClick("home_quick", href)} className="inline-flex h-11 items-center underline decoration-white/40 underline-offset-[6px] transition hover:decoration-lime">{name}</Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
