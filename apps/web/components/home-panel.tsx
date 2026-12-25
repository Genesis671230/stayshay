"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { ArrowLeftRight, Building2, Car, Heart, House, Plane, type LucideIcon } from "lucide-react";
import { AREAS, searchAreas } from "@stayshay/core/src/client.ts";
import { DayField, PickField, TextField, fieldBox, fieldName, fieldValue, mainButton, onDark, uaeDate, useToday } from "./fields";
import { trackClick } from "./track";

// The ride form brings the route map with it, so it loads when its tab is opened. The space it needs is held.
const RideBooking = dynamic(() => import("./ride-booking").then((m) => m.RideBooking), { loading: () => <div className="h-[280px]" /> });

type Tab = "homes" | "rides" | "lift" | "flights" | "care" | "buy";
const TABS: { key: Tab; name: string; icon: LucideIcon; title: string }[] = [
  { key: "homes", name: "Homes", icon: House, title: "Rent by the month, anywhere in the UAE" },
  { key: "rides", name: "Rides", icon: Car, title: "Door to door, across every emirate" },
  { key: "lift", name: "Car lift", icon: ArrowLeftRight, title: "To work and back, every working day" },
  { key: "flights", name: "Flights", icon: Plane, title: "Follow a flight, then book the pick-up" },
  { key: "care", name: "Care", icon: Heart, title: "Care that comes to your door" },
  { key: "buy", name: "Buy", icon: Building2, title: "Own a home, one payment at a time" },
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
        <ul id={`${id}-list`} role="listbox" aria-label="Areas" onMouseDown={(e) => e.preventDefault()} className="absolute inset-x-0 top-[calc(100%+6px)] z-30 overflow-hidden rounded-[16px] bg-white shadow-[0_8px_24px_rgb(11_42_31/0.25)]">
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
      <form className="grid gap-2" onSubmit={go(`/search${query({ area: where.slug, q: where.slug ? "" : where.text.trim(), movein: v.movein, max: v.rent })}`)}>
        <AreaField value={where} onChange={setWhere} />
        <div className="grid grid-cols-2 gap-2">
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
      <form className="grid gap-2" onSubmit={(e) => go(`/flights${query({ flight: v.flight.replace(/\s/g, "").toUpperCase(), date: v.flyOn || uaeDate() })}`)(e)}>
        <TextField label="Flight number" placeholder="EK 203" value={v.flight} onChange={on("flight")} autoCapitalize="characters" autoComplete="off" spellCheck={false} maxLength={9} required />
        <DayField label="Date" value={v.flyOn} onChange={set("flyOn")} />
        <Go>Track this flight</Go>
      </form>
    ),
    care: (
      <form className="grid gap-2" onSubmit={go(`/services/${v.job || care[0].slug}${query({ area: v.careAt.trim(), date: v.careOn })}#order`)}>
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
      <form className="grid gap-2" onSubmit={go(`/buy${query({ area: v.buyAt, max: v.price, handover: v.ready })}`)}>
        <PickField label="Where" value={v.buyAt} onChange={on("buyAt")}>
          <option value="">Any area</option>
          {buyAreas.map((a) => <option key={a}>{a}</option>)}
        </PickField>
        <div className="grid grid-cols-2 gap-2">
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
  return (
    <section className="bg-brand-deep text-white" data-track-section="home_panel">
      <div className="mx-auto max-w-[1240px] pb-7 pt-1.5 lg:grid lg:grid-cols-[1fr_440px] lg:gap-14 lg:px-8 lg:py-14">
        <div className="min-w-0">
          <div role="group" aria-label="What do you need?" className="no-scrollbar flex overflow-x-auto px-3 lg:gap-1 lg:px-0">
            {TABS.map((t) => (
              <button key={t.key} type="button" aria-pressed={tab === t.key} onClick={() => (setTab(t.key), trackClick("home_tab", t.key))} className={`flex h-[64px] min-w-[56px] flex-1 shrink-0 flex-col items-center justify-center gap-1.5 whitespace-nowrap rounded-[12px] px-1 text-[12px] font-semibold transition lg:min-w-[84px] lg:flex-none ${tab === t.key ? "bg-white text-ink" : "text-white hover:bg-white/10"}`}>
                <t.icon size={22} strokeWidth={1.8} aria-hidden /> {t.name}
              </button>
            ))}
          </div>
          <h1 className="mt-5 min-h-[70px] px-5 text-[32px] font-bold leading-[1.1] tracking-[-0.03em] text-balance lg:mt-14 lg:px-0 lg:text-[56px]">{TABS.find((t) => t.key === tab)!.title}</h1>
        </div>
        <div className="mt-4 px-5 lg:mt-0 lg:min-h-[300px] lg:px-0">{forms[tab]}</div>
      </div>
    </section>
  );
}
