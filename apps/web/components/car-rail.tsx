"use client";

import Image from "next/image";
import { useState } from "react";
import type { LineCar } from "@/lib/car-line";
import { openRide } from "@/lib/shay-bus";
import { ridesWhatsapp } from "@/lib/contact";
import { pingWa } from "./wa-button";
import { Rail } from "./rail";
import { trackClick } from "./track";
import { Icon } from "./ui";

const KINDS = ["All", "Mercedes", "BMW", "SUV", "Sedan", "Van"] as const;

export function CarRail({ cars, rental }: { cars: LineCar[]; rental: boolean }) {
  const [kind, setKind] = useState<(typeof KINDS)[number]>("All");
  const list = cars.filter((c) => kind === "All" || c.kind === kind || (kind === "SUV" && /G 63|X5/.test(c.name)));
  const chips = (
    <div className="no-scrollbar flex gap-1.5 overflow-x-auto" role="group" aria-label="Show">
          {KINDS.map((k) => (
            <button key={k} type="button" aria-pressed={kind === k} onClick={() => (setKind(k), trackClick("car_kind", k))} className={`h-11 shrink-0 rounded-full border px-4 text-[14.5px] font-semibold transition active:scale-95 ${kind === k ? "border-ink bg-ink text-white" : "border-line-strong bg-white text-ink-2 hover:border-ink"}`}>
              {k}
            </button>
          ))}
        </div>
  );
  return (
    <div className="py-10 md:py-14">
      <Rail id="cars" title="Pick the car you like" sub={rental ? "Tell us your dates and we send today’s price." : "Tap a car, add your two places, and we take it from there."} filter={chips}>
        {list.map((c, i) => {
          const inner = (
            <>
              <span className="relative block aspect-[3/2] overflow-hidden rounded-[20px] bg-surface">
                <Image src={c.photo} alt={`${c.name}, similar car`} fill sizes="(min-width: 768px) 330px, 78vw" className="no-reveal object-cover transition duration-700 group-hover:scale-[1.05]" />
                <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-[13px] font-bold text-ink">{c.kind}</span>
              </span>
              <span className="mt-3 flex items-start justify-between gap-3">
                <span className="min-w-0">
                  <span className="block truncate text-[16.5px] font-bold text-ink">{c.name}</span>
                  <span className="mt-0.5 block text-[14px] text-ink-2">{c.seats} seats, {c.bags} bags</span>
                </span>
                <span className="shrink-0 text-right">
                  {c.from && !rental ? (
                    <>
                      <span className="block text-[13px] text-muted">a ride from</span>
                      <span className="font-figure block text-[17px] font-extrabold text-ink">AED {c.from}</span>
                    </>
                  ) : (
                    <span className="mt-0.5 inline-flex items-center gap-1 text-[14.5px] font-bold text-brand">Ask price <Icon name="arrow-right" size={14} className="transition-transform group-hover:translate-x-1" /></span>
                  )}
                </span>
              </span>
            </>
          );
          const cls = "car-in group block self-start w-[78vw] max-w-[330px] text-left";
          const style = { animationDelay: `${Math.min(i, 4) * 60}ms` };
          return rental ? (
            <a key={kind + c.name} href={ridesWhatsapp(`Hi Stayshay, I'd like to rent a ${c.name} (or similar).\nWhere: \nDates: `)} target="_blank" rel="noopener noreferrer" onClick={() => (pingWa("car", c.name), trackClick("car_line", c.name))} className={cls} style={style}>
              {inner}
            </a>
          ) : (
            <button key={kind + c.name} type="button" onClick={() => (trackClick("car_line", c.name), openRide({ car: c.name, src: "car_line" }))} className={cls} style={style}>
              {inner}
            </button>
          );
        })}
      </Rail>
      <div className="mx-auto max-w-[1240px] px-4 md:px-8">
        <p className="text-[13px] text-muted">Pictures show the model. Your car is this one or similar, from a licensed operator.</p>
      </div>
    </div>
  );
}
