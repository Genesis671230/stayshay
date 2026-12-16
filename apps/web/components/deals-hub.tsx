"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, Building2, CarFront, HandHeart, type LucideIcon } from "lucide-react";
import type { Deal, DealKind } from "@/lib/deals-config";
import { CareOrder } from "./care-order";
import { RideRequest, type RideCar } from "./ride-request";
import { trackClick } from "./track";

/**
 * /deals: three doors at the top (Studio, Ride, Care), the chosen one opens below with its deals and, for ride
 * and care, the booking form right there. Every deal shows its real end date and a live countdown.
 */

const TABS: { kind: DealKind; title: string; line: string; icon: LucideIcon; photo: string }[] = [
  { kind: "studio", title: "Studio", line: "Furnished studios, no commission", icon: Building2, photo: "/visuals/gen/studio-marina.webp" },
  { kind: "ride", title: "Ride", line: "Airport, safari, weekends, events", icon: CarFront, photo: "/visuals/rides/fleet-vclass.webp" },
  { kind: "care", title: "Care", line: "Nails, massage, physio at home", icon: HandHeart, photo: "/photos/salon-at-home.jpg" },
];

function useNow() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  return now;
}

export function Countdown({ until, light = false }: { until: string; light?: boolean }) {
  const now = useNow();
  const end = new Date(until);
  const label = `Ends ${end.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Dubai" })}`;
  if (now == null) return <span className={light ? "text-white/80" : "text-muted"}>{label}</span>;
  const s = Math.max(0, Math.floor((end.getTime() - now) / 1000));
  const d = Math.floor(s / 86400);
  const parts = [d ? `${d}d` : null, `${String(Math.floor((s % 86400) / 3600)).padStart(2, "0")}h`, `${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}m`, d ? null : `${String(s % 60).padStart(2, "0")}s`].filter(Boolean);
  return (
    <span className={`font-figure tabular-nums ${light ? "text-white" : "text-ink"}`}>
      {label} · <b>{parts.join(" ")}</b> left
    </span>
  );
}

function DealCard({ d }: { d: Deal }) {
  return (
    <Link href={d.href} onClick={() => trackClick("deals_card", d.key)} className="group relative flex min-h-[260px] flex-col justify-end overflow-hidden rounded-[22px] bg-brand-deep text-white">
      <Image src={d.photo} alt="" fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover transition duration-700 group-hover:scale-105" />
      <span className="absolute inset-0 bg-[linear-gradient(180deg,rgb(6_25_15/0.05)_20%,rgb(6_25_15/0.94)_100%)]" />
      <span className="absolute left-4 top-4 rounded-full bg-[#ff5a36] px-2.5 py-1 text-[11px] font-extrabold tracking-wide">{d.tag}</span>
      <span className="absolute right-4 top-4 grid size-9 place-items-center rounded-full bg-white text-brand transition group-hover:rotate-45">
        <ArrowUpRight className="size-4" />
      </span>
      <span className="relative p-5">
        <span className="font-display block text-[22px] leading-tight">{d.title}</span>
        <span className="mt-1 block text-[13.5px] text-white/80">{d.line}</span>
        <span className="mt-3 block border-t border-white/15 pt-3 text-[12.5px]">
          <Countdown until={d.until} light />
        </span>
      </span>
    </Link>
  );
}

export function DealsHub({ deals, studio, cars, careJobs }: { deals: Deal[]; studio: React.ReactNode; cars: RideCar[]; careJobs: string[] }) {
  const [tab, setTab] = useState<DealKind>("studio");
  const soonest = deals.reduce((a, d) => (Date.parse(d.until) < Date.parse(a) ? d.until : a), deals[0]?.until ?? "");
  const mine = deals.filter((d) => d.kind === tab);
  return (
    <>
      <section className="px-2 pt-2 md:px-4 md:pt-3" data-track-section="deals_hero">
        <div className="relative overflow-hidden rounded-[32px] bg-brand-deep px-5 pb-6 pt-10 text-white md:px-10 md:pb-10 md:pt-14">
          <div className="mx-auto max-w-[1180px]">
            <p className="inline-flex items-center gap-2 rounded-full bg-[#ff5a36] px-3 py-1 text-[11.5px] font-extrabold uppercase tracking-[0.12em]">Time-limited deals</p>
            <h1 className="font-display mt-4 max-w-[760px] text-[38px] leading-[1.03] md:text-[62px]">This month’s deals on your home, your ride and your care.</h1>
            {soonest && (
              <p className="mt-4 text-[15px] text-white/85">
                <Countdown until={soonest} light />
              </p>
            )}
            <div className="mt-8 grid grid-cols-1 gap-3 md:grid-cols-3" role="tablist" aria-label="Deals for">
              {TABS.map((t) => {
                const on = tab === t.kind;
                const n = deals.filter((d) => d.kind === t.kind).length;
                return (
                  <button
                    key={t.kind}
                    role="tab"
                    aria-selected={on}
                    onClick={() => {
                      setTab(t.kind);
                      trackClick("deals_tab", t.kind);
                      document.getElementById("deal-panel")?.scrollIntoView({ behavior: "smooth", block: "start" });
                    }}
                    className={`group relative flex h-[150px] items-end overflow-hidden rounded-[22px] p-4 text-left transition md:h-[190px] ${on ? "ring-4 ring-white" : "ring-1 ring-white/20 hover:ring-white/50"}`}
                  >
                    <Image src={t.photo} alt="" fill sizes="(min-width: 768px) 33vw, 100vw" className={`object-cover transition duration-700 ${on ? "scale-105" : "opacity-80 group-hover:scale-105"}`} />
                    <span className="absolute inset-0 bg-[linear-gradient(180deg,rgb(6_25_15/0.05)_10%,rgb(6_25_15/0.9)_100%)]" />
                    <span className="relative flex w-full items-end justify-between gap-3">
                      <span>
                        <span className="flex items-center gap-2">
                          <t.icon className="size-5" strokeWidth={1.8} />
                          <span className="font-display text-[26px] leading-none">{t.title}</span>
                        </span>
                        <span className="mt-1 block text-[13px] text-white/80">{t.line}</span>
                      </span>
                      <span className={`shrink-0 rounded-full px-2.5 py-1 text-[12px] font-bold ${on ? "bg-white text-brand" : "bg-white/15"}`}>{n} deals</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section id="deal-panel" className="mx-auto max-w-[1240px] scroll-mt-24 px-4 pt-10 md:px-8" data-track-section={`deals_${tab}`}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {mine.map((d) => (
            <DealCard key={d.key} d={d} />
          ))}
        </div>
        <div className="mt-8">
          {tab === "studio" && studio}
          {tab === "ride" && cars.length > 0 && <RideRequest service="deals-ride" serviceName="Ride (deal)" unit="transfer" unitLabel="per transfer" area="Dubai" cars={cars} destinations={["Airport pick-up", "Desert safari", "Weekend trip", "City tour", "Event or wedding"]} wa="Hi Stayshay, I saw the ride deal. " />}
          {tab === "care" && (
            <div className="mx-auto max-w-[640px]">
              <CareOrder service="wellness-at-home" name="Wellness at home" jobs={careJobs} />
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-[1240px] px-4 pt-14 md:px-8">
        <h2 className="font-display text-[28px] md:text-[36px]">Every deal, all in one place</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {deals.map((d) => (
            <DealCard key={d.key} d={d} />
          ))}
        </div>
      </section>
    </>
  );
}
