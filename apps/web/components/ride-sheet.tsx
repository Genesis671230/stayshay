"use client";

import { useEffect, useRef, useState } from "react";
import { listenPanel, type RidePlace } from "@/lib/shay-bus";
import { RideBooking } from "./ride-booking";
import { Shay } from "./shay";
import { Icon } from "./ui";
import { track } from "./analytics";

/** Shay takes rides: pick-up, drop-off, price. A sheet from the bottom on phones, a card on the right on desktop. */
export function RideSheet() {
  const [trip, setTrip] = useState<{ from?: RidePlace; to?: RidePlace; car?: string; n: number } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLElement | null>(null);

  useEffect(
    () =>
      listenPanel("ride:open", (d) => {
        const { from, to, car, src } = (d ?? {}) as { from?: RidePlace; to?: RidePlace; car?: string; src?: string };
        back.current = document.activeElement as HTMLElement | null;
        setTrip({ from, to, car, n: Date.now() });
        track("shay_ride_open", { src: src ?? "" });
      }),
    [],
  );
  const open = !!trip;
  useEffect(() => {
    if (!open) return;
    box.current?.focus();
    const key = (e: KeyboardEvent) => e.key === "Escape" && setTrip(null);
    document.addEventListener("keydown", key);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", key);
      document.body.style.overflow = "";
      back.current?.focus?.();
    };
  }, [open]);

  if (!trip) return null;
  const pin = (p?: RidePlace) => (p ? { ...p, ok: true } : undefined);
  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-end md:p-6">
      <button type="button" aria-label="Close" tabIndex={-1} onClick={() => setTrip(null)} className="sheet-fade absolute inset-0 bg-[#06190f]/45" />
      <div ref={box} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Book a ride with Shay" className="sheet-up relative flex max-h-[92dvh] w-full flex-col rounded-t-[26px] bg-white outline-none md:w-[430px] md:rounded-[26px]">
        <div className="flex shrink-0 items-center gap-3 px-4 pb-3 pt-4">
          <Shay size={46} mood="happy" glow={false} />
          <p className="min-w-0 flex-1 leading-tight">
            <span className="block text-[19px] font-bold text-ink">Where to?</span>
            <span className="block text-[14px] text-ink-2">{trip.car ? `${trip.car}, or similar` : "Two places and you have a price."}</span>
          </p>
          <button type="button" onClick={() => setTrip(null)} aria-label="Close" className="grid size-11 shrink-0 place-items-center rounded-full bg-surface text-ink">
            <Icon name="close" size={16} />
          </button>
        </div>
        <div className="min-h-[430px] overflow-y-auto overscroll-contain px-4 pb-[max(16px,env(safe-area-inset-bottom))]">
          <RideBooking key={trip.n} mode="transfer" bare car={trip.car} from={pin(trip.from)} to={pin(trip.to)} />
        </div>
      </div>
    </div>
  );
}
