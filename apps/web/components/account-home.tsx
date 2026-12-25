"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Bookmark, CalendarCheck, Car, Home, LayoutGrid, Plane, type LucideIcon } from "lucide-react";
import type { RideLive } from "@/lib/ride-format";
import { HomeCard } from "./categories";
import { DayField, TextField, mainButton, onWhite, uaeDate } from "./fields";
import { useMarketplace } from "./marketplace";
import { RideLiveCard } from "./ride-live";
import { trackClick } from "./track";

export type MyRide = { ride: RideLive; k: string };
export type MyRequest = { id: string; title: string; line: string; at: string; status: "new" | "contacted" | "matched" | "closed"; href?: string };
type Tab = "home" | "trips" | "saved" | "requests" | "places";

const TABS: { key: Tab; name: string; icon: LucideIcon }[] = [
  { key: "home", name: "Overview", icon: LayoutGrid },
  { key: "trips", name: "Trips", icon: Car },
  { key: "saved", name: "Saved homes", icon: Bookmark },
  { key: "requests", name: "Requests", icon: CalendarCheck },
  { key: "places", name: "My places", icon: Home },
];
/** Links from emails and older pages point at sections; each one now lives in a tab. */
const OLD: Record<string, Tab> = { listings: "places", apartments: "places", reservations: "requests" };
const DO: { title: string; href: string; photo: string }[] = [
  { title: "Find a home", href: "/search", photo: "/photos/furnished-living.jpg" },
  { title: "Book a ride", href: "/rides", photo: "/visuals/gen/door-pickup.webp" },
  { title: "Book care", href: "/care", photo: "/visuals/care/massage-at-home.webp" },
  { title: "List your place", href: "/list", photo: "/photos/furnished-studio.jpg" },
];
const STEP: Record<MyRequest["status"], string> = { new: "Received", contacted: "We replied", matched: "Agreed", closed: "Closed" };
const h2 = "text-[20px] font-bold leading-tight text-ink md:text-[28px] md:tracking-[-0.02em]";
const link = "-my-3 shrink-0 py-3 text-[14px] font-semibold text-ink underline underline-offset-4 md:text-[16px]";

function Empty({ title, line, cta, href }: { title: string; line: string; cta: string; href: string }) {
  return (
    <div className="mt-4 rounded-[16px] bg-surface p-6">
      <p className="text-[16px] font-bold">{title}</p>
      <p className="mt-1 text-[16px] leading-snug text-ink-2">{line}</p>
      <Link href={href} className="mt-4 inline-flex h-12 items-center rounded-[12px] bg-brand px-6 text-[16px] font-bold text-white transition hover:bg-brand-deep active:scale-[.98]">{cta}</Link>
    </div>
  );
}

const Rides = ({ rides }: { rides: MyRide[] }) => (
  <ul className="mt-4 grid items-start gap-4 lg:grid-cols-2">
    {rides.map(({ ride, k }) => (
      <li key={ride.id}>
        <RideLiveCard head ride={ride} k={k} />
        <Link href={`/ride-status/${ride.id}?k=${k}`} className="inline-flex h-11 items-center text-[14px] font-semibold underline underline-offset-4">Open booking {ride.id}</Link>
      </li>
    ))}
  </ul>
);

const Requests = ({ items }: { items: MyRequest[] }) => (
  <ul className="mt-4 border-b border-line">
    {items.map((r) => {
      const body = (
        <>
          <span className="min-w-0">
            <span className="block truncate text-[16px] font-bold">{r.title}</span>
            <span className="block text-[14px] text-ink-2">{[r.line, `sent ${r.at}`].filter(Boolean).join(", ")}</span>
          </span>
          <span className="shrink-0 rounded-[8px] bg-mint px-2.5 py-1 text-[14px] font-semibold text-brand">{STEP[r.status]}</span>
        </>
      );
      const row = "flex min-h-[72px] items-center justify-between gap-4 border-t border-line py-3";
      return <li key={r.id}>{r.href ? <Link href={r.href} className={`${row} hover:text-brand`}>{body}</Link> : <div className={row}>{body}</div>}</li>;
    })}
  </ul>
);

/** The signed-in home: what is happening now first, and one tap to everything else. Trips update by themselves. */
export function AccountHome({ name, profile, rides, requests, count, reservations, incoming, places, more }: { name: string; profile: React.ReactNode; rides: MyRide[]; requests: MyRequest[]; count: { reservations: number; incoming: number; places: number }; reservations: React.ReactNode; incoming: React.ReactNode; places: React.ReactNode; more: React.ReactNode }) {
  const router = useRouter();
  const { all, saved } = useMarketplace();
  const [tab, setTab] = useState<Tab>("home");
  const [hello, setHello] = useState("Hello");
  const [f, setF] = useState({ flight: "", date: "" });
  const top = useRef<HTMLDivElement>(null);
  const kept = all.filter((l) => saved.has(l.id));
  const live = rides.filter((r) => r.ride.status !== "done" && r.ride.status !== "cancelled");
  const n: Record<Tab, number> = { home: 0, trips: rides.length, saved: kept.length, requests: requests.length + count.reservations + count.incoming, places: count.places };

  useEffect(() => {
    const h = new Date().getHours();
    setHello(h < 5 ? "Good night" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening");
    const read = () => {
      const x = location.hash.slice(1);
      const t = OLD[x] ?? TABS.find((y) => y.key === x)?.key ?? (x ? null : "home");
      if (t) setTab(t);
    };
    read();
    addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, []);
  const open = (t: Tab) => {
    setTab(t);
    trackClick("account_tab", t);
    history.replaceState(null, "", t === "home" ? location.pathname : `#${t}`);
    const y = (top.current?.getBoundingClientRect().top ?? 0) + scrollY - 100;
    if (scrollY > y) scrollTo({ top: Math.max(0, y) });
  };

  return (
    <div className="mx-auto max-w-[1240px] px-5 pb-16 pt-6 md:px-8 lg:grid lg:grid-cols-[288px_1fr] lg:gap-12 lg:pt-10">
      <aside className="lg:sticky lg:top-28 lg:self-start">
        {profile}
        <div ref={top} />
        <nav aria-label="Your account" className="no-scrollbar -mx-5 mt-5 flex gap-2 overflow-x-auto px-5 lg:mx-0 lg:grid lg:gap-1 lg:px-0">
          {TABS.map((t) => (
            <button key={t.key} type="button" aria-pressed={tab === t.key} onClick={() => open(t.key)} className={`flex h-12 shrink-0 items-center gap-3 rounded-[12px] px-4 text-[16px] font-semibold transition active:scale-[.98] ${tab === t.key ? "bg-brand text-white" : "bg-surface text-ink hover:bg-mint lg:bg-transparent"}`}>
              <t.icon size={20} strokeWidth={1.8} aria-hidden /> {t.name}
              {n[t.key] > 0 && <span className={`text-[14px] lg:ml-auto ${tab === t.key ? "text-white" : "text-ink-2"}`}>{n[t.key]}</span>}
            </button>
          ))}
        </nav>
        <div className="mt-6 hidden lg:block">{more}</div>
      </aside>

      <div key={tab} className="hero-in mt-8 min-w-0 lg:mt-0">
        {tab === "home" && (
          <>
            <h1 className="text-[32px] font-bold leading-[1.1] tracking-[-0.03em] lg:text-[40px]">{hello}, {name}</h1>
            {live.length > 0 && (
              <section className="mt-8">
                <div className="flex items-baseline justify-between gap-4"><h2 className={h2}>Happening now</h2><button type="button" onClick={() => open("trips")} className={link}>All trips</button></div>
                <Rides rides={live.slice(0, 2)} />
              </section>
            )}
            <section className="mt-8 grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
              {DO.map((d) => (
                <Link key={d.href} href={d.href} onClick={() => trackClick("account_do", d.href)} className="group relative block aspect-[4/3] overflow-hidden rounded-[16px] bg-brand-deep text-white xl:aspect-square">
                  <Image src={d.photo} alt="" fill sizes="(min-width:1280px) 220px, 50vw" className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]" />
                  <span className="absolute inset-0 bg-[linear-gradient(180deg,transparent_35%,rgb(11_42_31/.88))]" aria-hidden />
                  <span className="absolute inset-x-4 bottom-4 text-[16px] font-bold leading-tight md:text-[20px]">{d.title}</span>
                </Link>
              ))}
            </section>
            <section className="mt-10 rounded-[16px] bg-surface p-5 lg:p-6">
              <h2 className="flex items-center gap-2.5 text-[20px] font-bold"><Plane size={22} aria-hidden /> Follow a flight</h2>
              <form
                className="mt-4 grid gap-2 md:grid-cols-[1fr_1fr_auto]"
                onSubmit={(e) => {
                  e.preventDefault();
                  router.push(`/flights?${new URLSearchParams({ flight: f.flight.replace(/\s/g, "").toUpperCase(), date: f.date || uaeDate() })}`);
                }}
              >
                <TextField label="Flight number" placeholder="EK 203" value={f.flight} onChange={(e) => setF({ ...f, flight: e.target.value })} autoCapitalize="characters" autoComplete="off" spellCheck={false} maxLength={9} required />
                <DayField label="Date" value={f.date} onChange={(date) => setF({ ...f, date })} />
                <button type="submit" className={`${mainButton} ${onWhite} !h-[56px] md:px-8`}>Track it</button>
              </form>
            </section>
            {kept.length > 0 && (
              <section className="mt-10">
                <div className="flex items-baseline justify-between gap-4"><h2 className={h2}>Homes you saved</h2><button type="button" onClick={() => open("saved")} className={link}>See all</button></div>
                <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-3 lg:gap-6">{kept.slice(0, 3).map((l) => <HomeCard key={l.id} l={l} />)}</div>
              </section>
            )}
            {requests.length > 0 && (
              <section className="mt-10">
                <div className="flex items-baseline justify-between gap-4"><h2 className={h2}>Latest requests</h2><button type="button" onClick={() => open("requests")} className={link}>See all</button></div>
                <Requests items={requests.slice(0, 3)} />
              </section>
            )}
          </>
        )}
        {tab === "trips" && (
          <section>
            <h1 className={h2}>Trips</h1>
            {rides.length ? <Rides rides={rides} /> : <Empty title="No trips yet" line="Rides and car lifts you book while signed in appear here, with the quote and the driver." cta="Book a ride" href="/rides" />}
          </section>
        )}
        {tab === "saved" && (
          <section>
            <h1 className={h2}>Saved homes</h1>
            {kept.length ? <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-3 lg:gap-x-6 lg:gap-y-9">{kept.map((l) => <HomeCard key={l.id} l={l} />)}</div> : <Empty title="Nothing saved yet" line="Tap the heart on a home and it stays here, on this device." cta="See homes" href="/search" />}
          </section>
        )}
        {tab === "requests" && (
          <div className="grid gap-10">
            <section>
              <h1 className={h2}>Your requests</h1>
              {requests.length ? <Requests items={requests} /> : <Empty title="No requests yet" line="Viewings and care visits you ask for while signed in appear here, with where they stand." cta="See homes" href="/search" />}
            </section>
            {reservations}
            {incoming}
          </div>
        )}
        {tab === "places" && <div className="grid gap-10">{places}</div>}
        <div className="mt-10 lg:hidden">{more}</div>
      </div>
    </div>
  );
}
