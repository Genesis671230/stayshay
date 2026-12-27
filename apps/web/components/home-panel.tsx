"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { Car, Gauge, Heart, House, Mountain, Plane, type LucideIcon } from "lucide-react";
import { AREAS, searchAreas } from "@stayshay/core/src/client.ts";
import { DayField, PickField, TextField, fieldBox, fieldName, fieldValue, mainButton, onDark, uaeDate, useToday } from "./fields";
import { HomeFilm } from "./home-film";
import { useMarketplace } from "./marketplace";
import { Choice } from "./ride-form-parts";
import type { FormCar } from "./supercar-form";
import { trackClick } from "./track";

// The ride form brings the route map with it, so it loads when its tab is opened. The space it needs is held.
const RideBooking = dynamic(() => import("./ride-booking").then((m) => m.RideBooking), { loading: () => <div className="h-[280px]" /> });
const SupercarForm = dynamic(() => import("./supercar-form").then((m) => m.SupercarForm), { loading: () => <div className="h-[280px]" /> });

type Tab = "homes" | "rides" | "supercars" | "tours" | "flights" | "care";
/** `quick` are one-tap ways in, shown under the form on a computer. */
const TABS: { key: Tab; name: string; icon: LucideIcon; title: string; sub: string; quick: [string, string][] }[] = [
  { key: "homes", name: "Homes", icon: House, title: "Your next home, by the month", sub: "", quick: [["Studios", "/rent/studios"], ["Private rooms", "/rent/rooms"], ["Bed spaces", "/rent/bed-space"], ["Family homes", "/family"], ["Near the metro", "/metro"], ["Homes for sale", "/buy"]] },
  { key: "rides", name: "Rides", icon: Car, title: "Door to door, at your time", sub: "Book in a minute. Your quote follows on this page and on WhatsApp.", quick: [["Airport pick-up", "/airport-pickup"], ["City to city", "/transfers"], ["Car with driver", "/car-service"], ["Rent a car", "/car-rental"], ["Car lift", "/car-lift"]] },
  { key: "supercars", name: "Supercars", icon: Gauge, title: "Your dream car, at your door", sub: "Pick from 72 cars and see your total at once. Drive it yourself or take a driver.", quick: [["All cars and prices", "/supercars"], ["Gift for him", "/supercars/gift-for-him"], ["Gift for her", "/supercars/gift-for-her"], ["Surprise ride", "/supercars/surprise-ride"], ["VIP chauffeur", "/supercars/vip-chauffeur-dubai"]] },
  { key: "tours", name: "Tours", icon: Mountain, title: "A day out, with your own chauffeur", sub: "Mountains, beaches and the desert. Collected from your door and brought home.", quick: [["All tours", "/trips"], ["Jebel Jais", "/trips/jebel-jais"], ["Hatta", "/trips/hatta"], ["Desert safari", "/rides/desert-safari"]] },
  { key: "flights", name: "Flights", icon: Plane, title: "Follow any flight, anywhere", sub: "Landing time, terminal and baggage belt. Then book the pick-up.", quick: [["Dubai DXB", "/flights/dxb"], ["Abu Dhabi AUH", "/flights/auh"], ["Sharjah SHJ", "/flights/shj"], ["All airports", "/flights"]] },
  { key: "care", name: "Care", icon: Heart, title: "Care that comes to your door", sub: "Choose what you need and a time. We bring everything.", quick: [["Hair", "/services/hair-salon-at-home"], ["Massage", "/services/massage-at-home"], ["Nails", "/services/manicure-at-home"], ["Physiotherapy", "/services/physiotherapy-at-home"], ["Home repairs", "/services"]] },
];
const RENTS = [1000, 1500, 2500, 4000, 6000, 10000];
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
const EVE = "new-year";
export function HomePanel({ care, cars, tours, eve }: { care: { slug: string; name: string }[]; cars: FormCar[]; tours: { slug: string; name: string }[]; /** New Year’s Eve can still be booked. */ eve: boolean }) {
  const router = useRouter();
  const homes = useMarketplace().all.length;
  const today = useToday();
  const [tab, setTab] = useState<Tab>("homes");
  const [where, setWhere] = useState({ text: "", slug: "" });
  const [v, setV] = useState({ movein: "", rent: "", flight: "", flyOn: "", job: "", careAt: "", careOn: "", tour: "", tourOn: "" });
  const [daily, setDaily] = useState(false);
  const [car, setCar] = useState(cars.find((c) => c.slug === "lamborghini-urus-s") ?? cars[0]);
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
    rides: (
      <>
        <div className="mb-3 grid grid-cols-2 gap-1.5 [&>button]:w-full lg:flex lg:[&>button]:w-auto" role="group" aria-label="How often">
          <Choice dark on={!daily} onClick={() => (setDaily(false), trackClick("home_ride_kind", "one ride"))}>One ride</Choice>
          <Choice dark on={daily} onClick={() => (setDaily(true), trackClick("home_ride_kind", "car lift"))}>Every working day</Choice>
        </div>
        {daily ? <RideBooking key="lift" mode="monthly" what="Monthly car lift" city="UAE" bare dark /> : <RideBooking key="rides" mode="transfer" bare dark />}
      </>
    ),
    supercars: <SupercarForm cars={cars} car={car.slug} look="dark" onCar={setCar} />,
    tours: (
      <form className="bar grid gap-2" onSubmit={go(`${v.tour === EVE ? "/new-year" : `/trips/${v.tour || tours[0].slug}`}${query({ date: v.tour === EVE ? "" : v.tourOn })}#book`)}>
        <PickField label="Where to" value={v.tour} onChange={on("tour")} required>
          <option value="" disabled>Choose a place</option>
          {eve && <option value={EVE}>New Year’s Eve, there and back</option>}
          {tours.map((t) => <option key={t.slug} value={t.slug}>{t.name}</option>)}
        </PickField>
        <DayField label="When" value={v.tourOn} min={today} onChange={set("tourOn")} empty="Any day" />
        <Go>Plan this tour</Go>
      </form>
    ),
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
  };
  const now = TABS.find((t) => t.key === tab)!;
  const sub = tab === "homes" ? (homes ? `${homes.toLocaleString("en-US")} homes to rent across the UAE today.` : "") : now.sub;
  return (
    <section className="relative z-[1] bg-brand-deep text-white" data-track-section="home_panel">
      <HomeFilm scene={tab === "rides" && daily ? "lift" : tab} photo={tab === "supercars" ? car.photo : undefined} />
      <div className="relative mx-auto max-w-[1240px] pb-7 pt-1.5 lg:flex lg:min-h-[max(620px,min(86vh,780px))] lg:flex-col lg:justify-end lg:px-8 lg:pb-12 lg:pt-28">
        <div role="group" aria-label="What do you need?" className="no-scrollbar flex overflow-x-auto px-3 lg:order-2 lg:mt-8 lg:w-fit lg:gap-1 lg:rounded-full lg:bg-[rgb(11_42_31/.62)] lg:p-1.5 lg:backdrop-blur-md">
          {TABS.map((t, i) => (
            <button key={t.key} type="button" aria-pressed={tab === t.key} onClick={() => (setTab(t.key), trackClick("home_tab", t.key))} className={`flex h-[64px] min-w-[52px] flex-auto shrink-0 flex-col items-center justify-center gap-1.5 whitespace-nowrap rounded-[12px] px-1 text-[12px] font-semibold transition duration-300 active:scale-95 lg:h-12 lg:flex-none lg:flex-row lg:gap-2.5 lg:rounded-full lg:px-5 lg:text-[16px] ${tab === t.key ? "bg-white text-ink" : "text-white hover:bg-white/15"}`}>
              <t.icon size={22} strokeWidth={1.8} aria-hidden className={`tab-icon tab-${t.key} lg:size-5`} style={{ animationDelay: tab === t.key ? "0s" : `${2 + i * 1.6}s` }} /> {t.name}
            </button>
          ))}
        </div>
        <div key={tab} className="hero-in lg:order-1">
          <h1 className="mt-5 flex min-h-[168px] items-end px-5 pb-1 text-[32px] font-bold leading-[1.1] tracking-[-0.03em] text-balance lg:mt-0 lg:block lg:min-h-0 lg:pb-0 lg:max-w-[820px] lg:px-0 lg:text-[68px] lg:leading-[1.02] lg:tracking-[-0.04em]">{now.title}</h1>
          {sub && <p className="mt-4 hidden text-[20px] leading-snug lg:block">{sub}</p>}
        </div>
        <div className="mt-4 px-5 lg:order-3 lg:px-0">{forms[tab]}</div>
        <ul key={`${tab}-quick`} className="hero-in no-scrollbar mt-4 flex items-center gap-2 overflow-x-auto px-5 text-[14px] font-semibold lg:order-4 lg:mt-5 lg:flex-wrap lg:gap-x-6 lg:gap-y-0 lg:px-0 lg:text-[16px]">
          {now.quick.map(([name, href]) => (
            <li key={href} className="shrink-0">
              <Link href={href} onClick={() => trackClick("home_quick", href)} className="inline-flex h-11 items-center rounded-full bg-white/12 px-4 transition active:scale-95 lg:rounded-none lg:bg-transparent lg:px-0 lg:underline lg:decoration-white/40 lg:underline-offset-[6px] lg:hover:decoration-lime">{name}</Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
