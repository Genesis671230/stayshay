import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CarFront, HandHeart, Plane } from "lucide-react";
import type { ListingType } from "@stayshay/core";
import { WaButton } from "./wa-button";
import { Icon } from "./ui";
import { commuteRows, nearestAirport, placeForSlug, ridePath } from "@/lib/area-rides";
import { routeFare } from "@/lib/rides";

/**
 * On every bed space, partition, room and studio page: "Living here" — the commute from this exact area
 * (airport pick-up fare, monthly pick & drop to the nearest work hubs) and care at home, side by side.
 * Rides book instantly on WhatsApp; care opens the order form. Real fares from the ride tables, nothing invented.
 */
export function ListingLife({ areaSlug, areaName, type }: { areaSlug: string; areaName: string; type: ListingType }) {
  const p = placeForSlug(areaSlug);
  const air = p ? nearestAirport(p) : undefined;
  const hubs = p ? commuteRows(p).sort((a, b) => a.km - b.km).slice(0, 3) : [];
  const where = type === "bed_space" ? "this bed space" : type === "partition" ? "this partition" : type === "room" ? "this room" : "this studio";
  const rideMsg = `Hi Stayshay, I'm looking at ${where} in ${areaName}. I need a ride: `;

  return (
    <section className="border-b border-line py-8" data-track-section="listing_life" aria-label="Living here: commute and care">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-muted">Living in {areaName}</p>
          <h2 className="font-display mt-1 text-[24px] leading-tight">Your commute and your care, sorted</h2>
        </div>
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-2">
        {/* Commute */}
        <div className="flex flex-col overflow-hidden rounded-[22px] bg-brand-deep text-white">
          <div className="relative h-[120px]">
            <Image src="/visuals/gen/office-commute.webp" alt="" fill sizes="(min-width: 768px) 360px, 100vw" className="object-cover opacity-80" />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(9_44_34/0)_0%,rgb(9_44_34/1)_100%)]" aria-hidden />
            <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[11.5px] font-bold text-ink">
              <CarFront className="size-3.5 text-brand" strokeWidth={2} /> Rides
            </span>
          </div>
          <div className="flex flex-1 flex-col p-5 pt-1">
            <ul className="divide-y divide-white/10 text-[13.5px]">
              {air && (
                <li>
                  <Link href={`/transfers/${air.slug}`} className="flex items-center justify-between gap-3 py-2.5 hover:text-[#bfeed6]">
                    <span className="flex items-center gap-2">
                      <Plane className="size-4 text-white/60" strokeWidth={1.8} /> {air.from.short} → here <span className="text-white/50">· {air.minutes} min</span>
                    </span>
                    <span className="font-figure shrink-0 font-semibold tabular-nums">AED {routeFare(air)}</span>
                  </Link>
                </li>
              )}
              {hubs.map((h) => (
                <li key={h.to.key}>
                  <Link href={p ? ridePath("car-lift", p) : "/car-rental/monthly-transport-dubai"} className="flex items-center justify-between gap-3 py-2.5 hover:text-[#bfeed6]">
                    <span className="truncate">
                      Daily to {h.to.short} <span className="text-white/50">· {h.minutes} min</span>
                    </span>
                    <span className="font-figure shrink-0 font-semibold tabular-nums">
                      AED {h.low}
                      <span className="font-normal text-white/50">/mo</span>
                    </span>
                  </Link>
                </li>
              ))}
              {!air && !hubs.length && (
                <li className="py-2.5 text-white/80">Airport pick-up at a fixed price and a monthly pick &amp; drop to work, from about AED 450 a month.</li>
              )}
            </ul>
            <div className="mt-auto flex gap-2 pt-4">
              <WaButton text={rideMsg} kind="ride" label={`listing_life ${areaName}`} className="flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-[#25D366] text-[14px] font-bold text-white hover:brightness-105">
                <Icon name="whatsapp" size={17} /> Book now
              </WaButton>
              <Link href={p ? ridePath("airport-pickup", p) : "/transfers"} className="flex h-11 items-center justify-center gap-1 rounded-full px-4 text-[13.5px] font-semibold text-white ring-1 ring-white/25 hover:bg-white/10">
                All rides <ArrowUpRight className="size-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* Care at home */}
        <div className="flex flex-col overflow-hidden rounded-[22px] bg-[#f6f2ec] ring-1 ring-line">
          <div className="relative h-[120px]">
            <Image src="/photos/salon-at-home.jpg" alt="" fill sizes="(min-width: 768px) 360px, 100vw" className="object-cover" />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(246_242_236/0)_0%,rgb(246_242_236/1)_100%)]" aria-hidden />
            <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[11.5px] font-bold text-ink">
              <HandHeart className="size-3.5 text-brand" strokeWidth={2} /> Care at home
            </span>
          </div>
          <div className="flex flex-1 flex-col p-5 pt-1">
            <ul className="divide-y divide-line text-[13.5px]">
              {(
                [
                  ["Manicure & pedicure", "Manicure & pedicure"],
                  ["Massage in your room", "Massage at home"],
                  ["Physio for back & neck", "Physiotherapy session"],
                ] as const
              ).map(([label, job]) => (
                <li key={label}>
                  <Link href={`/services/wellness-at-home?job=${encodeURIComponent(job)}#order`} className="flex items-center justify-between gap-3 py-2.5 hover:text-brand">
                    <span>{label}</span>
                    <span className="text-[12.5px] font-semibold text-brand">Order →</span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-[12.5px] text-muted">Women professionals on request. Flatmates can book on the same visit.</p>
            <div className="mt-auto pt-4">
              <Link href={`/services/wellness-at-home#order`} className="flex h-11 items-center justify-center gap-2 rounded-full bg-brand text-[14px] font-bold text-white hover:brightness-110">
                Order a visit to {areaName}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
