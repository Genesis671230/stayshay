"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AREA_BY_SLUG } from "@stayshay/core/src/client.ts";
import { RIDE_OFFER, rideOfferLive } from "@/lib/ride-offer";
import { openRide } from "@/lib/shay-bus";
import { oneTapShowing } from "./google-one-tap";
import { trackClick, trackView } from "./track";
import { Icon } from "./ui";

/**
 * Someone reading a home for a few seconds is about to want to see it: a small ticket drives in from the right and
 * offers the ride there. Once per visit, never over another card or a form, and gone for good once closed.
 */
const SEEN = "ss_ride_offer";

export function RideOffer() {
  const path = usePathname() ?? "/";
  const [area, setArea] = useState<{ name: string; lat: number; lng: number } | null>(null);
  const [out, setOut] = useState(false);

  useEffect(() => {
    setArea(null);
    if (!/^\/listing\//.test(path)) return;
    try {
      if (sessionStorage.getItem(SEEN)) return;
    } catch {
      return;
    }
    let tries = 0;
    let t = setTimeout(function show() {
      const a = AREA_BY_SLUG.get(document.querySelector<HTMLElement>("[data-listing-area]")?.dataset.listingArea ?? "");
      if (!a) return;
      if (oneTapShowing() || document.hidden || document.querySelector('[role="dialog"]') || document.activeElement?.matches("input, textarea, select")) {
        if (tries++ < 15) t = setTimeout(show, 2000);
        return;
      }
      try {
        sessionStorage.setItem(SEEN, "1");
        // The deal-alert card waits ten minutes after any other offer.
        localStorage.setItem("ss_promo_at", String(Date.now()));
      } catch {}
      setOut(false);
      setArea({ name: a.name, lat: a.lat, lng: a.lng });
      trackView("ride_offer", a.name);
    }, 6000);
    return () => clearTimeout(t);
  }, [path]);

  if (!area) return null;
  const close = () => {
    setOut(true);
    setTimeout(() => setArea(null), 280);
  };
  const deal = rideOfferLive();
  return (
    <aside role="dialog" aria-label="Need a ride?" className={`ride-ticket fixed bottom-[84px] right-3 z-[55] w-[312px] max-w-[calc(100vw-24px)] lg:bottom-auto lg:right-6 lg:top-[104px] ${out ? "ride-ticket-out" : ""}`}>
      <div className="overflow-hidden rounded-[22px] bg-white shadow-[0_28px_70px_-16px_rgb(9_44_34/0.5)] ring-1 ring-black/5">
        <div className="relative h-[112px] overflow-hidden bg-brand-deep">
          <Image src="/visuals/gen/door-pickup.webp" alt="" fill sizes="312px" className="ticket-photo object-cover" />
          <span className="absolute inset-0 bg-gradient-to-t from-[#06190f]/80 to-transparent" />
          <p className="absolute bottom-2.5 left-4 right-24 text-[21px] font-extrabold leading-none text-white">Need a ride?</p>
          {deal && <span className="offer-stamp absolute bottom-2.5 right-3 rounded-[10px] bg-[#e0431f] px-2.5 py-1.5 text-[14px] font-extrabold text-white">{RIDE_OFFER.pct}% off</span>}
          <button type="button" onClick={close} aria-label="Close" className="absolute right-1 top-1 grid size-11 place-items-center">
            <span className="grid size-8 place-items-center rounded-full bg-black/45 text-white"><Icon name="close" size={13} /></span>
          </button>
        </div>
        <div className="ticket-edge p-4 pt-3.5">
          <p className="text-[15px] leading-snug text-ink">
            Come and see this home in {area.name}. Tell Shay where you are and get the price now, Salik included.
          </p>
          <button
            type="button"
            onClick={() => {
              trackClick("ride_offer", area.name);
              setArea(null);
              openRide({ to: area, src: "listing_offer" });
            }}
            className="btn-shine mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-brand text-[15.5px] font-bold text-white active:scale-[.98]"
          >
            Get my price <Icon name="arrow-right" size={16} />
          </button>
          {deal && <p className="mt-2 text-center text-[13px] text-muted">Your first ride, until {RIDE_OFFER.ends}</p>}
        </div>
      </div>
    </aside>
  );
}
