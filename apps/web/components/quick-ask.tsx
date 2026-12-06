"use client";

import Image from "next/image";
import { WaButton } from "./wa-button";

export const ASKS: { label: string; text: string; kind?: string; photo: string; note: string }[] = [
  { label: "Bed space", note: "Shared room", photo: "/photos/bed-space.jpg", text: "Hi Stayshay, I'm looking for a bed space. Area: … Budget: … Move-in: …" },
  { label: "Partition", note: "Your own space", photo: "/photos/partition.jpg", text: "Hi Stayshay, I'm looking for a partition. Area: … Budget: … Move-in: …" },
  { label: "Private room", note: "Your own door", photo: "/photos/room.jpg", text: "Hi Stayshay, I'm looking for a private room. Area: … Budget: … Move-in: …" },
  { label: "Studio", note: "All yours", photo: "/photos/studio.jpg", text: "Hi Stayshay, I'm looking for a studio. Area: … Budget: … Move-in: …" },
  { label: "1BHK", note: "One bedroom", photo: "/photos/living.jpg", text: "Hi Stayshay, I'm looking for a 1BHK apartment. Area: … Budget: … Move-in: …", kind: "family" },
  { label: "2BHK", note: "For families", photo: "/photos/executive.jpg", text: "Hi Stayshay, I'm looking for a 2BHK apartment for my family. Area: … Budget: … Move-in: …", kind: "family" },
  { label: "3BHK", note: "Room for all", photo: "/photos/couples.jpg", text: "Hi Stayshay, I'm looking for a 3BHK apartment for my family. Area: … Budget: … Move-in: …", kind: "family" },
  { label: "Family sharing", note: "Shared flat", photo: "/photos/ladies.jpg", text: "Hi Stayshay, I'm looking for a family sharing room. Area: … Budget: … Move-in: …", kind: "family" },
];

/**
 * Tap what you need, WhatsApp opens with it typed out. Full-photo brand tiles: the place fills the card, a forest
 * gradient carries the label, and a lime WhatsApp chip says what the tap does. Horizontal row on phones, grid on desktop.
 */
export function QuickAsk({ tone = "dark", title = "Tell us what you need", only }: { tone?: "dark" | "light"; title?: string; only?: string[] }) {
  const items = only ? ASKS.filter((a) => only.includes(a.label)) : ASKS;
  const dark = tone === "dark";
  return (
    <div>
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className={`text-[11px] font-bold uppercase tracking-[0.18em] ${dark ? "text-lime" : "text-brand"}`}>One tap · typed for you</p>
          <p className={`font-display mt-1 text-[24px] leading-none md:text-[28px] ${dark ? "text-white" : "text-ink"}`}>{title}</p>
        </div>
        <p className={`hidden items-center gap-1.5 text-[12.5px] sm:flex ${dark ? "text-white/60" : "text-muted"}`}>
          <WaGlyph /> Opens WhatsApp with your request
        </p>
      </div>
      <div className={`roomie-scroll -mx-5 mt-4 flex gap-2.5 overflow-x-auto px-5 pb-1 md:mx-0 md:grid md:gap-3 md:overflow-visible md:px-0 md:pb-0 ${items.length > 5 ? "md:grid-cols-4" : "md:grid-cols-5"}`}>
        {items.map((a, i) => (
          <WaButton
            key={a.label}
            text={a.text}
            kind={a.kind ?? "ask"}
            label={a.label}
            className={`group relative block h-[118px] w-[158px] shrink-0 overflow-hidden rounded-[20px] text-left ring-1 transition duration-300 hover:-translate-y-1 md:h-[128px] md:w-auto ${dark ? "ring-white/15 hover:ring-lime/60 hover:shadow-[0_18px_40px_-14px_rgb(0_0_0/0.6)]" : "ring-line hover:shadow-[0_18px_40px_-18px_rgb(9_44_34/0.45)]"}`}
          >
            <Image src={a.photo} alt="" fill sizes="(min-width: 768px) 280px, 160px" className="object-cover transition duration-700 group-hover:scale-110" />
            <span className="absolute inset-0 bg-[linear-gradient(180deg,rgb(4_22_15/0.05)_15%,rgb(4_22_15/0.55)_55%,rgb(4_22_15/0.92)_100%)]" />
            <span className="absolute left-2.5 top-2.5 rounded-full bg-black/30 px-2 py-0.5 font-figure text-[10.5px] font-bold tracking-wider text-white/85 ring-1 ring-white/20 backdrop-blur-sm">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-lime text-brand-deep shadow-[0_6px_16px_-4px_rgb(211_240_185/0.8)] transition duration-300 group-hover:scale-110 group-hover:rotate-[-8deg]">
              <WaGlyph size={16} />
            </span>
            <span className="absolute inset-x-0 bottom-0 p-3">
              <span className="block text-[15.5px] font-extrabold leading-tight tracking-tight text-white">{a.label}</span>
              <span className="mt-0.5 flex items-center gap-1 text-[12px] text-white/70">
                {a.note}
                <span className="translate-x-[-4px] opacity-0 transition duration-300 group-hover:translate-x-0 group-hover:opacity-100">→</span>
              </span>
            </span>
          </WaButton>
        ))}
      </div>
    </div>
  );
}

function WaGlyph({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M17.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.1-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.1c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.7.3-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3 2.4 1 2.9.8 3.4.7.6-.1 1.7-.7 2-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.5-.3ZM12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 1 1 12 21.8ZM12 0a12 12 0 0 0-10.3 18.1L0 24l6-1.6A12 12 0 1 0 12 0Z" />
    </svg>
  );
}
