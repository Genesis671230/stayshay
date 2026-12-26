"use client";

import Image from "next/image";
import Link from "next/link";
import type { Offer } from "@/lib/offers";
import { Rail } from "./rail";
import { trackClick } from "./track";

const ends = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "Asia/Dubai" });

/** Branded offers. The words are real text over text-free art, so they stay sharp and can be translated. */
export function OfferCards({ offers, slot, className = "" }: { offers: Offer[]; slot: string; className?: string }) {
  if (!offers.length) return null;
  return (
    <Rail id={slot} title="Offers from Stayshay" className={className}>
      {offers.map((o) => (
        <Link key={o.key} href={o.href} onClick={() => trackClick(slot, o.key)} style={{ background: o.bg }} className={`group relative flex h-[470px] w-[78vw] max-w-[300px] flex-col overflow-hidden rounded-[20px] p-5 md:w-[277px] ${o.dark ? "text-white" : "text-ink"}`}>
          <span className="absolute inset-x-0 bottom-0 h-[215px] overflow-hidden [mask-image:linear-gradient(180deg,transparent,black_28%)]" aria-hidden>
            <Image src={o.art} alt="" fill sizes="400px" className="no-reveal object-cover object-right transition duration-700 group-hover:scale-[1.04]" />
          </span>
          <span className="relative text-[44px] font-extrabold leading-none tracking-[-0.04em]">{o.big}</span>
          <span className="relative mt-1.5 text-[19px] font-bold leading-tight">{o.title}</span>
          <span className="relative mt-2 text-[14px] leading-snug">{o.line}</span>
          {o.until && <span className="relative mt-1 text-[14px] font-semibold">Until {ends(o.until)}</span>}
          <span className={`relative mt-4 inline-flex h-11 w-fit items-center rounded-[12px] px-4 text-[14px] font-bold ${o.dark ? "bg-lime text-ink" : "bg-brand text-white"}`}>{o.cta}</span>
        </Link>
      ))}
    </Rail>
  );
}
