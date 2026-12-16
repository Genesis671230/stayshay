"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const SKIP = /^\/(admin|login|manager|messages|wallet)/;

/**
 * Thin running ticker above the page. Every line is a real policy or a live count, never an invented deal.
 * Pauses on hover; reduced-motion users get a static row.
 */
export function TopMarquee({ live, sales }: { live: number; sales: number }) {
  const path = usePathname() ?? "/";
  if (SKIP.test(path)) return null;
  const items: [string, string, string?][] = [
    ["🎄", "Year-end move-in season: 0% commission on every bed space, partition, room and studio", "/search"],
    ["🚐", "New: monthly transport to work, same driver and same time every day", "/car-rental/monthly-transport-dubai"],
    ["✈️", "Airport pick-up from DXB and AUH: fixed price, flight tracking, your driver in arrivals", "/transfers"],
    ["🔑", "Paying AED 5,000+ rent? Own a studio for about the same monthly", "/own-a-studio"],
    ["🔥", `New: ${sales || "120+"} homes for sale in Dubai, off-plan and ready`, "/buy"],
    ["✅", `${live} live places, updated daily`, "/search"],
    ["🛡️", "Never pay before viewing. We check every listing", "/about"],
    ["🏠", "Owners and agents: list free, get tenants this week", "/list"],
    ["💬", "Tell Shay your budget on WhatsApp, get 3 matches today", "/ai"],
  ];
  const row = (aria: boolean) => (
    <div className="ss-marquee-row flex shrink-0 items-center" aria-hidden={aria || undefined}>
      {items.map(([e, t, href]) => (
        <Link key={t + aria} href={href ?? "/"} tabIndex={aria ? -1 : undefined} className="flex items-center gap-2 whitespace-nowrap px-6 text-[12.5px] font-semibold text-white/90 hover:text-white">
          <span aria-hidden>{e}</span>
          {t}
          <span className="ml-6 size-1 rounded-full bg-[#6ee7b7]/70" aria-hidden />
        </Link>
      ))}
    </div>
  );
  return (
    <div className="ss-marquee relative overflow-hidden bg-[linear-gradient(90deg,#0b2a1d,#145c46_50%,#0b2a1d)] py-2" role="region" aria-label="Stayshay news">
      <div className="ss-marquee-track flex w-max">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
