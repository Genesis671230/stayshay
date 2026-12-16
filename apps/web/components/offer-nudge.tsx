"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "./ui";
import { OfferTag } from "./offers";
import { trackClick, trackView } from "./track";

/**
 * Every so often a small signed offer card slides in at the bottom-left, a different one each time.
 * Real offers only (services that exist, fee rules that apply). At most once every 4 minutes,
 * never on forms, checkout or admin, and it hides itself after 12 seconds.
 */
const NUDGES = [
  { key: "monthly-transport", tag: "MONTHLY", title: "Transport to work, paid monthly", line: "Daily pick & drop from about AED 450", href: "/car-rental/monthly-transport-dubai", photo: "/visuals/ride-car.webp" },
  { key: "pickup", tag: "FIXED PRICE", title: "Airport pick-up, fixed price", line: "DXB and AUH to your new room", href: "/transfers", photo: "/visuals/ride-airport.webp" },
  { key: "free-reserve", tag: "FREE", title: "Reserve a bed space free", line: "Hold it online, pay at move-in", href: "/rent/bed-space", photo: "/photos/partition.jpg" },
  { key: "below-market", tag: "BELOW MARKET", title: "Places cheaper than the area", line: "Ranked against live prices nearby", href: "/deals", photo: "/photos/room.jpg" },
  { key: "sharjah-commute", tag: "MONTHLY", title: "Sharjah to Dubai, every day", line: "Shared seat from about AED 550/month", href: "/car-rental/sharjah-to-dubai-monthly-transport", photo: "/visuals/ride-car.webp" },
];
const SKIP = /^\/(admin|login|manager|messages|wallet|reserve|list|find|still-available|listing|transfers|car-rental)/;
const GAP = 4 * 60_000;

export function OfferNudge() {
  const path = usePathname() ?? "/";
  const [i, setI] = useState<number | null>(null);

  useEffect(() => {
    setI(null);
    if (SKIP.test(path)) return;
    const t = setTimeout(() => {
      try {
        const last = Number(localStorage.getItem("ss_nudge_at") || 0);
        if (Date.now() - last < GAP) return;
        if (document.querySelector('#match, form[data-lead], [role="dialog"]')) return;
        const n = (Number(localStorage.getItem("ss_nudge_i") || 0) + 1) % NUDGES.length;
        localStorage.setItem("ss_nudge_i", String(n));
        localStorage.setItem("ss_nudge_at", String(Date.now()));
        setI(n);
        trackView("nudge", NUDGES[n].key);
      } catch {}
    }, 30_000);
    return () => clearTimeout(t);
  }, [path]);

  useEffect(() => {
    if (i === null) return;
    const t = setTimeout(() => setI(null), 12_000);
    return () => clearTimeout(t);
  }, [i]);

  if (i === null) return null;
  const o = NUDGES[i];
  return (
    <div className="ride-pop fixed bottom-4 left-4 right-24 z-40 max-w-[340px] md:bottom-6 md:left-6 md:right-auto">
      <Link
        href={o.href}
        onClick={() => {
          trackClick("nudge", o.key);
          setI(null);
        }}
        className="flex items-center gap-3 rounded-[18px] bg-white p-2.5 pr-9 shadow-[0_18px_44px_-18px_rgb(0_0_0/0.45)] ring-1 ring-[#ffd9cf]"
      >
        <span className="relative size-14 shrink-0 overflow-hidden rounded-[13px] bg-surface">
          <Image src={o.photo} alt="" fill sizes="56px" className="no-reveal object-cover" />
        </span>
        <span className="min-w-0">
          <OfferTag tag={o.tag} small />
          <span className="mt-1 block truncate text-[14px] font-bold text-ink">{o.title}</span>
          <span className="block truncate text-[12.5px] text-muted">{o.line}</span>
        </span>
      </Link>
      <button type="button" aria-label="Close" onClick={() => setI(null)} className="absolute right-2 top-2 grid size-7 place-items-center rounded-full text-muted hover:bg-surface">
        <Icon name="close" size={14} />
      </button>
    </div>
  );
}
