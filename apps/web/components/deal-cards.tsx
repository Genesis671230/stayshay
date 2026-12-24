"use client";

import Image from "next/image";
import Link from "next/link";
import { openRide } from "@/lib/shay-bus";
import { trackClick } from "./track";
import { Icon } from "./ui";

export interface RowCard {
  key: string;
  title: string;
  line: string;
  photo: string;
  /** Short coral label, only for a real offer. */
  tag?: string;
  price?: string;
  href?: string;
  /** Opens the ride planner instead of a page. */
  ride?: { to?: { name: string; lat: number; lng: number }; car?: string };
}

/** The same calm card for rides, trips and care: photo, name, one line, price. */
export function DealTile({ c, slot }: { c: RowCard; slot: string }) {
  const cls = "group block w-[74vw] max-w-[286px] self-start text-left";
  const inner = (
    <>
      <span className="relative block aspect-[4/3] overflow-hidden rounded-[20px] bg-surface">
        <Image src={c.photo} alt="" fill sizes="(min-width: 768px) 286px, 74vw" className="no-reveal object-cover transition duration-700 group-hover:scale-[1.06]" />
        {c.tag && <span className="absolute left-3 top-3 rounded-full bg-[#e0431f] px-3 py-1 text-[13px] font-bold text-white">{c.tag}</span>}
      </span>
      <span className="mt-3 block text-[16.5px] font-bold leading-snug text-ink">{c.title}</span>
      <span className="mt-0.5 line-clamp-2 block text-[14.5px] leading-snug text-ink-2">{c.line}</span>
      <span className="mt-1.5 inline-flex items-center gap-1 text-[15px] font-bold text-brand">
        {c.price ?? "See more"} <Icon name="arrow-right" size={14} className="transition-transform group-hover:translate-x-1" />
      </span>
    </>
  );
  const tap = () => trackClick(slot, c.key);
  return c.ride ? (
    <button type="button" className={cls} onClick={() => (tap(), openRide({ ...c.ride, src: slot }))}>{inner}</button>
  ) : (
    <Link href={c.href ?? "/"} className={cls} onClick={tap}>{inner}</Link>
  );
}
