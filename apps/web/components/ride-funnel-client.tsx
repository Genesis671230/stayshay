"use client";

import { useEffect, useState } from "react";
import { ridesWhatsapp as stayshayWhatsapp } from "@/lib/contact";
import { pingWa } from "./wa-button";
import { trackClick } from "./track";
import { Icon } from "./ui";

/** Scroll to the booking card and pre-select a car there (RideBooking listens for "ride:pick"). */
export function PickCar({ vehicle, className, children }: { vehicle?: string; className?: string; children: React.ReactNode }) {
  return (
    <a
      href="#book"
      className={className}
      onClick={() => {
        trackClick("ride_pick", vehicle ?? "book");
        if (vehicle) window.dispatchEvent(new CustomEvent("ride:pick", { detail: vehicle }));
      }}
    >
      {children}
    </a>
  );
}

/** Phone-only bar that appears once the booking card has scrolled away: price + Book + WhatsApp. */
export function StickyRideBar({ label, price, wa, href = "#book", cta = "Book now" }: { label: string; price?: string; wa: string; href?: string; cta?: string }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => {
      const form = document.getElementById("book");
      const past = form ? form.getBoundingClientRect().bottom < 80 : window.scrollY > 900;
      setShow(past && window.innerHeight + window.scrollY < document.body.scrollHeight - 500);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <div className={`fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-3 py-2.5 backdrop-blur transition-transform duration-300 md:hidden ${show ? "translate-y-0" : "translate-y-full"}`} style={{ paddingBottom: "max(10px, env(safe-area-inset-bottom))" }}>
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[12px] text-muted">{label}</p>
          {price && <p className="font-figure text-[16px] font-bold leading-tight text-ink">{price}</p>}
        </div>
        <a
          href={stayshayWhatsapp(wa)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp"
          onClick={() => pingWa("ride", `sticky ${label}`.slice(0, 80))}
          className="grid size-11 shrink-0 place-items-center rounded-full bg-[#25D366] text-white"
        >
          <Icon name="whatsapp" size={20} />
        </a>
        <a href={href} onClick={() => trackClick("ride_sticky", label)} className="flex h-11 shrink-0 items-center rounded-full bg-[#ff5a36] px-5 text-[14.5px] font-bold text-white">
          {cta}
        </a>
      </div>
    </div>
  );
}

/** Commute savings calculator: the visitor types their own taxi fare, so every number is theirs. */
export function CommuteCalculator({ seatFrom }: { seatFrom: number }) {
  const [fare, setFare] = useState(45);
  const [days, setDays] = useState(22);
  const taxi = fare * 2 * days;
  // Savings use a mid-range seat (starting price + 250), never the starting price, so they don't overpromise.
  const seat = seatFrom + 250;
  const save = Math.max(0, taxi - seat);
  return (
    <div className="grid gap-5 rounded-[24px] bg-white p-5 ring-1 ring-line md:grid-cols-[1fr_1fr] md:p-7">
      <div>
        <p className="font-display text-[24px] leading-tight md:text-[28px]">What does your commute cost now?</p>
        <label className="mt-5 block">
          <span className="mb-1.5 flex justify-between text-[13px] font-semibold text-ink-2">
            One-way taxi or ride-app fare <span className="font-figure text-ink">AED {fare}</span>
          </span>
          <input type="range" min={15} max={250} step={5} value={fare} onChange={(e) => setFare(Number(e.target.value))} className="w-full accent-[#ff5a36]" />
        </label>
        <label className="mt-4 block">
          <span className="mb-1.5 flex justify-between text-[13px] font-semibold text-ink-2">
            Working days a month <span className="font-figure text-ink">{days}</span>
          </span>
          <input type="range" min={10} max={30} value={days} onChange={(e) => setDays(Number(e.target.value))} className="w-full accent-[#ff5a36]" />
        </label>
      </div>
      <div className="rounded-[18px] bg-[#06190f] p-5 text-white">
        <p className="text-[13px] text-white/70">Taxi, twice a day</p>
        <p className="font-figure text-[26px] font-bold">AED {taxi.toLocaleString("en-US")} / month</p>
        <p className="mt-3 text-[13px] text-white/70">Shared monthly seat</p>
        <p className="font-figure text-[26px] font-bold text-[#6ee7b7]">
          Starting from AED {seatFrom.toLocaleString("en-US")}
        </p>
        <p className="mt-4 rounded-[12px] bg-white/10 px-3 py-2.5 text-[14px]">
          {save > 0 ? (
            <>
              You could keep about <b className="font-figure">AED {save.toLocaleString("en-US")}</b> a month, <b className="font-figure">AED {(save * 12).toLocaleString("en-US")}</b> a year.
            </>
          ) : (
            "At this fare a taxi is about the same. A car lift still saves the waiting."
          )}
        </p>
        <a href="#book" onClick={() => trackClick("ride_calc", `save ${save}`)} className="mt-4 flex h-11 items-center justify-center rounded-full bg-[#ff5a36] text-[14.5px] font-bold">
          Get my fixed monthly price
        </a>
      </div>
    </div>
  );
}
