"use client";

import Image from "next/image";
import Link from "next/link";
import { stayshayWhatsapp } from "@/lib/contact";
import { pingWa } from "./wa-button";
import { HELPER } from "./team-help";
import { Icon } from "./ui";

/** Move-in add-ons: real Stayshay services, each one tap to its page (quote on WhatsApp). */
export const UPSELLS = [
  { slug: "pick-and-drop", title: "Airport pick-up & drop", line: "DXB to your new room, rides to viewings", photo: "/visuals/pickdrop.webp", icon: "car" as const },
  { slug: "deep-cleaning", title: "Move-in deep clean", line: "Room or flat, same or next day", photo: "/photos/living.jpg", icon: "sparkle" as const },
  { slug: "salon-at-home", title: "Manicure & pedicure at home", line: "Salon services at your door", photo: "/photos/salon-at-home.jpg", icon: "scissors" as const },
  { slug: "movers", title: "Movers & van", line: "Move a room or a flat with helpers", photo: "/photos/studio.jpg", icon: "home" as const },
];

const GUIDES: [string, string][] = [
  ["/blog/avoid-rental-scams-uae", "How to avoid rental scams"],
  ["/blog/cheap-bed-space-dubai", "Real bed space prices"],
  ["/blog/moving-to-dubai-first-month-housing", "Your first month in Dubai"],
];

function HelpCard({ want, area }: { want: string; area?: string }) {
  const msg = `Hi ${HELPER.name}, I'm looking for ${want}. Can you send me what's available?`;
  return (
    <div className="rounded-[22px] bg-[linear-gradient(160deg,#0f3426,#1f7a57)] p-5 text-white">
      <div className="flex items-center gap-3">
        <span className="relative size-12 shrink-0">
          <Image src={HELPER.photo} alt={HELPER.name} fill sizes="48px" className="rounded-full object-cover ring-2 ring-white/70" />
          <span className="absolute bottom-0 right-0 size-3 rounded-full bg-[#25D366] ring-2 ring-[#164f3a]" aria-hidden />
        </span>
        <span className="leading-tight">
          <span className="block text-[15px] font-bold">
            {HELPER.name} <span className="team-wave inline-block">👋</span>
          </span>
          <span className="block text-[12px] text-white/75">Stayshay team · online now</span>
        </span>
      </div>
      <p className="mt-3 text-[14px] leading-snug text-white/90">Most good rooms go before they’re listed. Tell me your budget and I’ll send you what fits today.</p>
      <a
        href={stayshayWhatsapp(msg, area)}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => pingWa("rail_help", want)}
        className="mt-4 flex h-11 items-center justify-center gap-2 rounded-full bg-[#25D366] text-[14.5px] font-bold text-white hover:brightness-105"
      >
        <Icon name="whatsapp" size={17} /> Ask {HELPER.name}
      </a>
    </div>
  );
}

function Plans() {
  const rows: [string, string][] = [
    ["Bed space", "Free"],
    ["Partition or room", "AED 200"],
    ["Studio", "10% of 1 month"],
  ];
  return (
    <div className="rounded-[22px] border border-line bg-white p-5">
      <p className="flex items-center gap-2 text-[14.5px] font-bold">
        <span className="grid size-8 place-items-center rounded-full bg-mint text-brand">
          <Icon name="shield" size={16} />
        </span>
        Reserve online, safely
      </p>
      <ul className="mt-3 divide-y divide-line text-[13.5px]">
        {rows.map(([k, v]) => (
          <li key={k} className="flex justify-between py-2">
            <span className="text-ink-2">{k}</span>
            <span className="font-semibold text-ink">{v}</span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[12px] leading-snug text-muted">Counts toward your first month. Refunded if the place isn’t available. No commission to renters.</p>
    </div>
  );
}

export function UpsellList({ compact = false }: { compact?: boolean }) {
  return (
    <div className="rounded-[22px] border border-line bg-white p-5">
      <p className="flex items-center gap-2 text-[14.5px] font-bold">
        <span className="grid size-8 place-items-center rounded-full bg-[#fff4d6] text-[#8a5a00]">
          <Icon name="gift" size={16} />
        </span>
        Moving in? Add these
      </p>
      <ul className="mt-3 grid gap-2">
        {UPSELLS.slice(0, compact ? 3 : 4).map((u) => (
          <li key={u.slug}>
            <Link href={`/services/${u.slug}`} className="group flex items-center gap-3 rounded-[14px] p-1.5 transition hover:bg-[#f2faf5]">
              <span className="relative size-12 shrink-0 overflow-hidden rounded-[12px] bg-surface">
                <Image src={u.photo} alt="" fill sizes="48px" className="object-cover transition duration-500 group-hover:scale-110" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13.5px] font-semibold text-ink group-hover:text-brand">{u.title}</span>
                <span className="block truncate text-[12px] text-muted">{u.line}</span>
              </span>
              <Icon name="arrow-right" size={14} className="shrink-0 text-muted group-hover:text-brand" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Desktop right rail: a human, the honest fee table, move-in add-ons, three guides, owners. Sticky, never a popup. */
export function SideRail({ want = "a place", area, className = "" }: { want?: string; area?: string; className?: string }) {
  return (
    <aside className={`space-y-4 ${className}`} aria-label="Help, plans and offers">
      <HelpCard want={want} area={area} />
      <Plans />
      <UpsellList />
      <div className="rounded-[22px] border border-line bg-white p-5">
        <p className="flex items-center gap-2 text-[14.5px] font-bold">
          <span className="grid size-8 place-items-center rounded-full bg-mint text-brand">
            <Icon name="book" size={16} />
          </span>
          Renting guides
        </p>
        <ul className="mt-2 space-y-1">
          {GUIDES.map(([href, label]) => (
            <li key={href}>
              <Link href={href} className="flex items-center justify-between py-1.5 text-[13.5px] text-ink-2 hover:text-brand">
                {label} <Icon name="chevron-right" size={14} />
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <Link href="/landlords" className="group flex items-center gap-3 rounded-[22px] bg-[#f4f2e9] p-4 ring-1 ring-brand/10 hover:ring-brand/30">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-brand shadow-sm">
          <Icon name="key" size={18} />
        </span>
        <span className="min-w-0 flex-1 leading-tight">
          <span className="block text-[14px] font-bold">Own a place?</span>
          <span className="block text-[12.5px] text-ink-2">We find your tenant. Featured from AED 99.</span>
        </span>
        <Icon name="arrow-right" size={15} className="text-muted group-hover:text-brand" />
      </Link>
    </aside>
  );
}

/** Phones: one swipeable row of move-in add-ons, dropped between results and on listing pages. */
export function UpsellStrip({ className = "" }: { className?: string }) {
  return (
    <div className={className}>
      <p className="flex items-center gap-2 text-[15px] font-bold">
        <Icon name="gift" size={16} className="text-[#8a5a00]" /> Moving in? Add these
      </p>
      <div className="snap-x-strip -mx-4 mt-3 flex gap-3 overflow-x-auto px-4 pb-1">
        {UPSELLS.map((u) => (
          <Link key={u.slug} href={`/services/${u.slug}`} className="relative h-[150px] w-[210px] shrink-0 overflow-hidden rounded-[18px] bg-surface">
            <Image src={u.photo} alt="" fill sizes="210px" className="object-cover" />
            <span className="absolute inset-0 bg-[linear-gradient(180deg,transparent_30%,rgb(6_30_22/0.88))]" />
            <span className="absolute left-2.5 top-2.5 grid size-8 place-items-center rounded-full bg-white/95 text-brand">
              <Icon name={u.icon} size={16} />
            </span>
            <span className="absolute inset-x-3 bottom-3 text-white">
              <span className="block text-[14px] font-bold leading-tight">{u.title}</span>
              <span className="mt-0.5 block truncate text-[11.5px] text-white/80">{u.line}</span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
