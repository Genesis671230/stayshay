"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { aed, rentTotal } from "@/lib/car-money";
import { Choice } from "./ride-form-parts";
import { trackClick } from "./track";

export interface CarCard { slug: string; name: string; brand: string; body: string; day: number; hp: number; photo: string }
const BUDGETS: [string, number][] = [["Under AED 2,000", 2000], ["Under AED 3,500", 3500]];

/** Photo cards to filter by budget, roof or make. Every car stays in the page's HTML for search engines and AI. */
export function CarFinder({ cars }: { cars: CarCard[] }) {
  const [max, setMax] = useState(0);
  const [open, setOpen] = useState(false);
  const [brand, setBrand] = useState("");
  const brands = [...new Set(cars.map((c) => c.brand))].filter((b) => b !== "Other" && cars.filter((c) => c.brand === b).length > 1);
  const fits = (c: CarCard) => (!max || c.day < max) && (!open || c.body === "Convertible") && (!brand || c.brand === brand);
  const n = cars.filter(fits).length;
  return (
    <>
      <div className="no-scrollbar -mx-5 mt-4 flex gap-1.5 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0" role="group" aria-label="Filter cars">
        <Choice on={!max && !open && !brand} onClick={() => (setMax(0), setOpen(false), setBrand(""))}>All</Choice>
        {BUDGETS.map(([t, x]) => <Choice key={t} on={max === x} onClick={() => (setMax(max === x ? 0 : x), trackClick("car_filter", t))}>{t}</Choice>)}
        <Choice on={open} onClick={() => (setOpen(!open), trackClick("car_filter", "Convertible"))}>Convertible</Choice>
        {brands.map((b) => <Choice key={b} on={brand === b} onClick={() => (setBrand(brand === b ? "" : b), trackClick("car_filter", b))}>{b}</Choice>)}
      </div>
      <p className="mt-4 text-[14px] text-ink-2" aria-live="polite">{n === 1 ? "1 car" : `${n} cars`}, {brand ? "lowest price first" : "supercars first, then by price"}</p>
      {n === 0 && <p className="mt-2 text-[16px]">No car matches all of that. Tap All to start again.</p>}
      <ul className="mt-3 grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-6 sm:gap-y-8 lg:grid-cols-3">
        {cars.map((c) => (
          <li key={c.slug} hidden={!fits(c)}>
            <CarTile car={c} />
          </li>
        ))}
      </ul>
    </>
  );
}

export function CarTile({ car: c }: { car: CarCard }) {
  return (
    <Link href={`/supercars/${c.slug}`} data-track="car_card" className="group block">
      <span className="relative block aspect-[16/10] overflow-hidden rounded-[16px] bg-surface">
        <Image src={c.photo} alt={`${c.name}`} fill sizes="(min-width: 1024px) 380px, 50vw" className="object-cover transition duration-300 group-hover:scale-[1.03] motion-reduce:transition-none" />
      </span>
      <span className="mt-2.5 block sm:flex sm:items-baseline sm:justify-between sm:gap-3">
        <span className="block text-[15px] font-bold leading-snug text-ink sm:text-[18px]">{c.name}</span>
        <span className="block shrink-0 text-[15px] font-bold text-ink sm:text-[16px]">{aed(c.day)}<span className="font-normal text-ink-2"> a day</span></span>
      </span>
      <span className="flex justify-between gap-3 text-[14px] leading-snug text-ink-2"><span className="hidden sm:inline">{c.body}, {c.hp} hp</span><span>{aed(rentTotal(c, 1))} with VAT</span></span>
    </Link>
  );
}
