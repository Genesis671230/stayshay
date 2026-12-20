"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { stayshayWhatsapp } from "@/lib/contact";
import { track } from "./analytics";

/**
 * Year-end offer card, ~8 s into a visit (once every 3 days, never in admin/sign-in/listing flow).
 * Two honest versions: renters get 0% commission + WhatsApp matching; anyone on an AED 5,000+ listing or the
 * buy pages gets "own for about your rent". Marks itself shown so the deal-alert popup waits its turn.
 */
const SKIP = /^\/(admin|login|account|manager|list|wallet|messages|reserve|win|stayfit)/;
const KEY = "ss_promo_at";
const DAY = 86_400_000;

function daysToNewYear() {
  const now = new Date();
  const ny = new Date(now.getFullYear() + 1, 0, 1);
  return Math.max(0, Math.ceil((ny.getTime() - now.getTime()) / DAY));
}

export function YearEndOffer() {
  const path = usePathname() ?? "/";
  const [open, setOpen] = useState(false);
  const [own, setOwn] = useState<number | null>(null);

  useEffect(() => {
    if (SKIP.test(path)) return;
    try {
      if (Date.now() - Number(localStorage.getItem(KEY) || 0) < 3 * DAY) return;
    } catch {
      return;
    }
    const t = setTimeout(() => {
      // Wait for another visit rather than cover Patricia's helper or a sign-in card.
      if (document.querySelector('[role="dialog"]')) return;
      const el = document.querySelector<HTMLElement>("[data-own-rent]");
      const rent = el ? Number(el.dataset.ownRent) : 0;
      setOwn(rent >= 5000 ? rent : path.startsWith("/buy") || path.startsWith("/own-a-studio") ? 5000 : null);
      setOpen(true);
      try {
        localStorage.setItem(KEY, String(Date.now()));
      } catch {}
      track("promo_shown", { kind: rent >= 5000 || path.startsWith("/buy") ? "own" : "rent", path });
    }, 45000); // never interrupt the first look: only visitors still here after 45 s see it
    return () => clearTimeout(t);
  }, [path]);

  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open]);

  if (!open) return null;
  const days = daysToNewYear();
  const close = () => {
    setOpen(false);
    track("promo_closed", { path });
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/45 p-3 backdrop-blur-[2px] sm:items-center" onClick={close} role="dialog" aria-modal="true" aria-label="Year-end offer">
      <div className="ss-promo-in relative w-full max-w-[440px] overflow-hidden rounded-[28px] bg-[#06190f] text-white shadow-[0_40px_80px_-20px_rgb(0_0_0/0.6)]" onClick={(e) => e.stopPropagation()}>
        <div className="relative h-[170px] overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={own ? "/photos/furnished-studio.jpg" : "/photos/furnished-living.jpg"} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(6_25_15/0.1),rgb(6_25_15/0.95))]" />
          {Array.from({ length: 14 }, (_, i) => (
            <span key={i} className="ss-snow" style={{ left: `${(i * 37) % 100}%`, animationDuration: `${5 + (i % 5)}s`, animationDelay: `${(i % 7) * 0.6}s`, width: 3 + (i % 3) * 2, height: 3 + (i % 3) * 2 }} />
          ))}
          <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-[#d4202f] px-3 py-1 text-[11.5px] font-extrabold uppercase tracking-[0.1em]">🎄 Year-end offer</span>
          <button onClick={close} aria-label="Close" className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-black/40 text-white hover:bg-black/60">
            <X className="size-4" />
          </button>
        </div>
        <div className="relative -mt-8 px-6 pb-6">
          {own ? (
            <>
              <h2 className="text-[26px] font-extrabold leading-[1.1] tracking-[-0.02em]">
                Start {new Date().getFullYear() + 1} as an <span className="text-[#6ee7b7]">owner</span>, not a tenant.
              </h2>
              <p className="mt-2.5 text-[14.5px] leading-relaxed text-white/75">
                Paying AED {own.toLocaleString("en-US")}+ a month in rent? Developer payment plans let that same monthly go into a studio or 1BR you own. Free shortlist, no fee to you.
              </p>
              <div className="mt-5 grid gap-2.5">
                <Link href="/own-a-studio#shortlist" onClick={() => { track("promo_click", { cta: "shortlist" }); setOpen(false); }} className="flex h-12 items-center justify-center rounded-[14px] bg-[#1f9e6c] text-[15px] font-bold hover:brightness-110">
                  Get my free shortlist
                </Link>
                <a href={stayshayWhatsapp(`Hi Stayshay, I pay about AED ${own.toLocaleString("en-US")} rent. Show me homes I can own for a similar monthly.`)} target="_blank" rel="noopener noreferrer" onClick={() => track("promo_click", { cta: "wa_own" })} className="flex h-12 items-center justify-center rounded-[14px] bg-white/10 text-[15px] font-semibold ring-1 ring-white/20 hover:bg-white/15">
                  Ask on WhatsApp
                </a>
              </div>
            </>
          ) : (
            <>
              <h2 className="text-[26px] font-extrabold leading-[1.1] tracking-[-0.02em]">
                Move in before New Year. <span className="text-[#6ee7b7]">0% commission.</span>
              </h2>
              <p className="mt-2.5 text-[14.5px] leading-relaxed text-white/75">
                Bed spaces, partitions, rooms and studios across Dubai. Tell us your budget and area, and we send 3 matching places on WhatsApp today. You never pay before viewing.
              </p>
              <div className="mt-5 grid gap-2.5">
                <a href={stayshayWhatsapp("Hi Stayshay, I want to move in before New Year. My budget is AED ___ and I'm looking in ___.")} target="_blank" rel="noopener noreferrer" onClick={() => track("promo_click", { cta: "wa_rent" })} className="flex h-12 items-center justify-center rounded-[14px] bg-[#25d366] text-[15px] font-bold text-[#06190f] hover:brightness-105">
                  Get 3 matches on WhatsApp
                </a>
                <Link href="/search" onClick={() => { track("promo_click", { cta: "browse" }); setOpen(false); }} className="flex h-12 items-center justify-center rounded-[14px] bg-white/10 text-[15px] font-semibold ring-1 ring-white/20 hover:bg-white/15">
                  Browse places
                </Link>
              </div>
            </>
          )}
          <p className="mt-4 text-center text-[12px] text-white/50">{days} days to New Year · no spam, close anytime</p>
        </div>
      </div>
    </div>
  );
}
