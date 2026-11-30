"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { stayshayWhatsapp } from "@/lib/contact";
import { track } from "./analytics";
import { Icon } from "./ui";

/**
 * Service offers that sit next to real listings (search results, listing pages, homepage rails).
 * Each has a small animated scene in the Stayshay palette. Nothing here is a discount or a fixed price:
 * jobs are quoted on WhatsApp, the same as on /services.
 */
export type OfferKind = "pickdrop" | "salon" | "maintenance" | "cleaning";

const OFFERS: Record<OfferKind, { slug: string; eyebrow: string; title: (area?: string) => string; line: string; job: (area?: string) => string }> = {
  pickdrop: {
    slug: "pick-and-drop",
    eyebrow: "Pick & drop",
    title: (a) => (a ? `Airport pick-up to ${a}` : "Airport pick-up to your new room"),
    line: "Driver waits at arrivals, helps with bags, drops you at the door. Monthly office rides too.",
    job: (a) => `Hi Stayshay, I'd like a pick & drop quote${a ? ` to ${a}` : ""}. Pick-up point and time:`,
  },
  salon: {
    slug: "salon-at-home",
    eyebrow: "Salon at home",
    title: (a) => (a ? `Salon at home in ${a}` : "Salon at home, no queue"),
    line: "Haircut, beard, nails, threading and facials at your place, at a time that suits you.",
    job: (a) => `Hi Stayshay, I'd like a salon-at-home quote${a ? ` in ${a}` : ""}. Services and time:`,
  },
  maintenance: {
    slug: "ac-maintenance",
    eyebrow: "Maintenance",
    title: () => "AC, plumbing, electrical",
    line: "Send a photo of the job and get a quote and a slot, often the same day.",
    job: (a) => `Hi Stayshay, I need a maintenance job${a ? ` in ${a}` : ""}. The problem is:`,
  },
  cleaning: {
    slug: "deep-cleaning",
    eyebrow: "Move-in clean",
    title: () => "Deep clean before you move in",
    line: "Kitchen, bathroom, floors and sofa, done before your boxes arrive.",
    job: (a) => `Hi Stayshay, I'd like a move-in deep clean quote${a ? ` in ${a}` : ""}. Size of the place:`,
  },
};

export const OFFER_ORDER: OfferKind[] = ["pickdrop", "salon", "maintenance", "cleaning"];

/* ---------- Animated scenes (SVG + CSS, respects reduced motion) ---------- */

export function OfferScene({ kind }: { kind: OfferKind }) {
  return (
    <svg viewBox="0 0 240 150" className="offer-scene absolute inset-0 h-full w-full" aria-hidden>
      <defs>
        <linearGradient id={`sky-${kind}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#174d3a" />
          <stop offset="1" stopColor="#0b2a1f" />
        </linearGradient>
        <radialGradient id={`glow-${kind}`} cx=".8" cy=".1" r=".8">
          <stop offset="0" stopColor="#6ee7b7" stopOpacity=".35" />
          <stop offset="1" stopColor="#6ee7b7" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="240" height="150" fill={`url(#sky-${kind})`} />
      <rect width="240" height="150" fill={`url(#glow-${kind})`} />
      {kind === "pickdrop" && <PickDrop />}
      {kind === "salon" && <Salon />}
      {kind === "maintenance" && <Maintenance />}
      {kind === "cleaning" && <Cleaning />}
    </svg>
  );
}

function PickDrop() {
  return (
    <g>
      {/* skyline */}
      <g fill="#ffffff" opacity=".08">
        <rect x="20" y="62" width="14" height="50" />
        <rect x="38" y="48" width="10" height="64" />
        <rect x="52" y="70" width="18" height="42" />
        <path d="M150 112V40l4-14 4 14v72Z" />
        <rect x="166" y="66" width="16" height="46" />
      </g>
      {/* plane */}
      <g className="of-plane">
        <path d="M0 0l22 6 10-3 3 2-9 5 2 9-4 1-6-8-12 1-2 4-3 0 1-6-3-4 3-1 3 3 11-1L4 2Z" fill="#d3f0b9" transform="translate(-30 22) scale(.9)" />
      </g>
      {/* dotted route */}
      <path className="of-route" d="M30 118 C 80 100, 140 132, 196 104" fill="none" stroke="#6ee7b7" strokeWidth="2" strokeDasharray="3 6" strokeLinecap="round" />
      {/* road */}
      <rect x="0" y="126" width="240" height="24" fill="#0a2018" />
      <line className="of-road" x1="-24" y1="138" x2="264" y2="138" stroke="#ffffff" strokeOpacity=".35" strokeWidth="2" strokeDasharray="12 10" />
      {/* house */}
      <g transform="translate(186 74)">
        <path d="M0 22 20 6l20 16v30H0Z" fill="#f6f3ec" />
        <path d="M-3 24 20 4l23 20" fill="none" stroke="#2b9a6a" strokeWidth="4" strokeLinejoin="round" />
        <rect className="of-door" x="15" y="32" width="10" height="20" rx="2" fill="#f5c46b" />
        <circle cx="20" cy="-8" r="6" fill="#6ee7b7" className="of-pin" />
      </g>
      {/* van */}
      <g className="of-van">
        <g transform="translate(0 100)">
          <rect x="2" y="6" width="44" height="22" rx="5" fill="#f6f3ec" />
          <path d="M46 12h13l11 9v7H46Z" fill="#6ee7b7" />
          <path d="M50 15h8l6 6H50Z" fill="#0f3427" opacity=".6" />
          <rect x="8" y="12" width="16" height="8" rx="2" fill="#123d2e" />
          <circle cx="16" cy="29" r="5" fill="#0f3427" />
          <circle cx="56" cy="29" r="5" fill="#0f3427" />
          <circle cx="16" cy="29" r="2" fill="#f6f3ec" />
          <circle cx="56" cy="29" r="2" fill="#f6f3ec" />
        </g>
      </g>
    </g>
  );
}

function Salon() {
  return (
    <g>
      {/* mirror with bulbs */}
      <circle cx="78" cy="70" r="44" fill="#0f3427" stroke="#d3f0b9" strokeOpacity=".35" strokeWidth="3" />
      <circle cx="78" cy="70" r="38" fill="#174d3a" />
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2;
        return <circle key={i} className="of-bulb" style={{ animationDelay: `${i * 0.15}s` }} cx={78 + Math.cos(a) * 44} cy={70 + Math.sin(a) * 44} r="3" fill="#f5c46b" />;
      })}
      {/* reflection: person silhouette */}
      <circle cx="78" cy="60" r="12" fill="#f4e3d0" opacity=".9" />
      <path d="M62 58a16 16 0 0 1 32 0c0-14-8-20-16-20s-16 6-16 20Z" fill="#0b2a1f" />
      <path d="M56 104c3-14 11-20 22-20s19 6 22 20Z" fill="#6ee7b7" opacity=".85" />
      {/* scissors */}
      <g transform="translate(170 62)">
        <g className="of-snip-a">
          <path d="M0 0 34 -8" stroke="#f6f3ec" strokeWidth="4" strokeLinecap="round" />
          <circle cx="-8" cy="4" r="7" fill="none" stroke="#6ee7b7" strokeWidth="3.5" />
        </g>
        <g className="of-snip-b">
          <path d="M0 0 34 8" stroke="#f6f3ec" strokeWidth="4" strokeLinecap="round" />
          <circle cx="-8" cy="-4" r="7" fill="none" stroke="#6ee7b7" strokeWidth="3.5" />
        </g>
        <circle r="2.5" fill="#0b2a1f" />
      </g>
      {/* comb */}
      <g className="of-comb" transform="translate(150 100)">
        <rect width="46" height="7" rx="2" fill="#d3f0b9" />
        {Array.from({ length: 9 }, (_, i) => (
          <rect key={i} x={3 + i * 5} y="7" width="2" height="8" fill="#d3f0b9" />
        ))}
      </g>
      {/* sparkles */}
      {[
        [140, 30, 0],
        [212, 40, 0.5],
        [206, 120, 1],
        [128, 120, 1.4],
      ].map(([x, y, d], i) => (
        <path key={i} className="of-spark" style={{ animationDelay: `${d}s`, transformOrigin: `${x}px ${y}px` }} d={`M${x} ${y - 6}l2 4 4 2-4 2-2 4-2-4-4-2 4-2Z`} fill="#ffffff" />
      ))}
    </g>
  );
}

function Maintenance() {
  return (
    <g>
      {/* wall AC */}
      <rect x="40" y="26" width="120" height="34" rx="8" fill="#f6f3ec" />
      <rect x="48" y="48" width="104" height="4" rx="2" fill="#d6dfd9" />
      <circle cx="146" cy="36" r="2.5" fill="#2b9a6a" className="of-led" />
      {/* airflow */}
      {[60, 90, 120].map((x, i) => (
        <path key={x} className="of-air" style={{ animationDelay: `${i * 0.3}s` }} d={`M${x} 64 q -6 12 0 24 q 6 12 0 24`} fill="none" stroke="#6ee7b7" strokeWidth="3" strokeLinecap="round" strokeDasharray="8 8" />
      ))}
      {/* gear */}
      <g transform="translate(196 52)">
        <g className="of-gear">
          <circle r="16" fill="none" stroke="#d3f0b9" strokeWidth="7" strokeDasharray="6 4.5" />
          <circle r="11" fill="#2b9a6a" />
          <circle r="4" fill="#0b2a1f" />
        </g>
      </g>
      {/* wrench */}
      <g transform="translate(190 108)">
        <g className="of-wrench">
          <path d="M-26 6 4 -4" stroke="#f6f3ec" strokeWidth="7" strokeLinecap="round" />
          <path d="M2 -14a10 10 0 1 0 10 14l-6-2-2-6 6-2Z" fill="#f6f3ec" />
        </g>
      </g>
      {/* check */}
      <g transform="translate(38 112)">
        <circle r="13" fill="#6ee7b7" className="of-pop" />
        <path className="of-tick" d="M-6 0l4 4 8-8" fill="none" stroke="#0b2a1f" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </g>
  );
}

function Cleaning() {
  return (
    <g>
      {/* floor + sofa */}
      <rect x="0" y="118" width="240" height="32" fill="#0a2018" />
      <rect x="30" y="86" width="92" height="30" rx="8" fill="#f6f3ec" />
      <rect x="24" y="80" width="16" height="36" rx="6" fill="#e7e1d4" />
      <rect x="112" y="80" width="16" height="36" rx="6" fill="#e7e1d4" />
      <rect x="46" y="72" width="60" height="18" rx="6" fill="#e7e1d4" />
      {/* spray bottle */}
      <g transform="translate(176 58)">
        <rect x="0" y="20" width="26" height="40" rx="6" fill="#6ee7b7" />
        <path d="M6 20V10h14v10Z" fill="#d3f0b9" />
        <path d="M20 12h12l-4 6h-8Z" fill="#f6f3ec" />
        <rect x="5" y="32" width="16" height="12" rx="2" fill="#0f3427" opacity=".5" />
      </g>
      {/* mist */}
      {Array.from({ length: 8 }, (_, i) => (
        <circle key={i} className="of-mist" style={{ animationDelay: `${i * 0.12}s` }} cx={170 - i * 6} cy={70 + (i % 3) * 4} r={2 + (i % 2)} fill="#ffffff" opacity=".8" />
      ))}
      {/* bubbles + sparkles */}
      {[
        [56, 60, 0],
        [92, 52, 0.6],
        [128, 64, 1.1],
        [70, 40, 1.6],
      ].map(([x, y, d], i) => (
        <circle key={i} className="of-bubble" style={{ animationDelay: `${d}s` }} cx={x} cy={y} r="5" fill="none" stroke="#d3f0b9" strokeWidth="1.5" />
      ))}
      <path className="of-spark" style={{ transformOrigin: "150px 34px" }} d="M150 26l2.6 5.4 5.4 2.6-5.4 2.6-2.6 5.4-2.6-5.4-5.4-2.6 5.4-2.6Z" fill="#ffffff" />
      <path className="of-spark" style={{ animationDelay: ".8s", transformOrigin: "40px 40px" }} d="M40 34l2 4 4 2-4 2-2 4-2-4-4-2 4-2Z" fill="#ffffff" />
    </g>
  );
}

/* ---------- Cards ---------- */

/** Card sized like a listing card so it can sit in the same grid. */
export function OfferCard({ kind, area, areaSlug, className = "" }: { kind: OfferKind; area?: string; areaSlug?: string | null; className?: string }) {
  const o = OFFERS[kind];
  const wa = stayshayWhatsapp(o.job(area), areaSlug);
  return (
    <div className={`offer-card group flex flex-col overflow-hidden rounded-[22px] bg-white ring-1 ring-brand/10 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_50px_-24px_rgb(18_61_46/0.45)] ${className}`}>
      <Link href={`/services/${o.slug}`} className="relative block aspect-[4/3] overflow-hidden" aria-label={o.title(area)}>
        <OfferScene kind={kind} />
        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-[#6ee7b7] px-2.5 py-1 text-[11px] font-bold text-brand-deep">
          <span className="size-1.5 rounded-full bg-brand-deep" /> Stayshay offer
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-fresh">{o.eyebrow}</p>
        <Link href={`/services/${o.slug}`} className="mt-1 text-[16px] font-bold leading-snug tracking-[-0.01em] text-ink hover:text-brand">
          {o.title(area)}
        </Link>
        <p className="mt-1 text-[13px] leading-snug text-muted">{o.line}</p>
        <div className="mt-auto flex items-center gap-2 pt-4">
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track("generate_lead", { source: "offer", service: o.slug })}
            className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full bg-whatsapp px-3 text-[13px] font-semibold text-white"
          >
            <Icon name="whatsapp" size={15} /> Quote on WhatsApp
          </a>
          <Link href={`/services/${o.slug}`} aria-label="Details" className="grid size-9 shrink-0 place-items-center rounded-full bg-mint text-brand transition-colors group-hover:bg-brand group-hover:text-white">
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}

/** "Add to your move" row for a listing page. */
export function OfferRow({ area, areaSlug, title = "Add to your move", kinds = OFFER_ORDER }: { area?: string; areaSlug?: string | null; title?: string; kinds?: OfferKind[] }) {
  return (
    <div>
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Stayshay offers</p>
          <h2 className="font-display mt-1 text-[26px] leading-tight md:text-[32px]">{title}</h2>
        </div>
        <Link href="/services" className="hidden text-[14px] font-semibold text-brand hover:underline sm:inline">
          All services
        </Link>
      </div>
      <div className="roomie-scroll -mx-4 mt-5 flex gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-4 md:overflow-visible md:px-0">
        {kinds.map((k) => (
          <div key={k} className="w-[78vw] shrink-0 sm:w-[44vw] md:w-auto">
            <OfferCard kind={k} area={area} areaSlug={areaSlug} className="h-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
