"use client";

import { useEffect, useState } from "react";
import type { RideLive } from "@/lib/ride-format";
import { ConfirmBooking } from "./confirm-booking";

const money = (n: number) => `AED ${n.toLocaleString("en-US")}`;
const STEPS = ["Received", "Quote", "Driver"];
const day = (d?: string) => (d ? new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }) : "");
const tripLine = (r: RideLive) => [[r.from, r.to].filter(Boolean).join(" to ") || r.what, r.monthly ? "every working day" : [day(r.date), r.time].filter(Boolean).join(" ")].filter(Boolean).join(", ");
const stepOf = (r: RideLive) => (["confirmed", "paid", "done"].includes(r.status) || r.driver ? 2 : r.priceAed || r.status === "quoted" ? 1 : 0);

/**
 * Where a booking stands, updated on its own: the estimate at first, then the team's quote the moment it is saved in
 * the admin. Checks every 10 seconds while the page is in view, for 30 minutes.
 */
export function RideLiveCard({ ride, k, head = false }: { ride: RideLive; k: string; /** Its own title, reference and trip, for places that don't show them already (the chat, the booking page). */ head?: boolean }) {
  const [r, setR] = useState(ride);
  const step = stepOf(r);
  const over = r.status === "cancelled" || r.status === "done";

  useEffect(() => {
    if (step === 2 || over) return;
    const until = Date.now() + 30 * 60_000;
    const id = setInterval(async () => {
      if (Date.now() > until) return clearInterval(id);
      if (document.hidden) return;
      const j = (await fetch(`/api/ride/status?id=${ride.id}&k=${k}`, { cache: "no-store" }).then((x) => x.json()).catch(() => null)) as { ok?: boolean; ride?: RideLive } | null;
      if (j?.ok && j.ride) setR(j.ride);
    }, 10_000);
    return () => clearInterval(id);
  }, [ride.id, k, step, over]);

  if (r.status === "cancelled") return <p className="rounded-[16px] bg-surface p-4 text-left text-[15px] text-ink-2">This booking was cancelled. Message us on WhatsApp to book again.</p>;
  const per = r.monthly ? " a month" : "";
  return (
    <div className={`rounded-[16px] border border-line bg-white p-4 text-left text-ink ${head ? "" : "mt-5"}`} aria-live="polite">
      {head && (
        <div className="mb-4">
          <p className="flex items-baseline justify-between gap-3">
            <b className="text-[16px]">{r.status === "done" ? (r.selfDrive ? "Rental finished" : "Ride finished") : r.selfDrive ? "Car booked" : r.monthly ? "Car lift booked" : "Ride booked"}</b>
            <span className="text-[14px] text-ink-2">Ref {r.id}</span>
          </p>
          <p className="mt-1 text-[14px] leading-snug text-ink-2">{tripLine(r)}</p>
        </div>
      )}
      {r.priceAed ? (
        <div className="quote-in">
          <p className="text-[14px] font-semibold text-ink-2">Your quote</p>
          <p className="font-figure mt-1 text-[28px] font-bold leading-none tracking-[-0.02em] text-ink">{money(r.priceAed)}<span className="text-[14px] font-semibold text-ink-2">{per}</span></p>
          {r.driver && <p className="mt-2 text-[14px] text-ink-2">Your driver is {r.driver}.</p>}
          {!over && r.status !== "paid" && (
            <ConfirmBooking id={r.id} k={k} seen={r.priceAed} done={!!r.confirmedAt} onRide={setR} note="Nothing is charged when you tap. You can still change the time on WhatsApp.">
              {r.selfDrive ? "You confirmed. We arrange the handover with you on WhatsApp." : r.driver ? "You confirmed. See you at the pick-up." : "You confirmed. Your driver’s name comes next."}
            </ConfirmBooking>
          )}
        </div>
      ) : step === 2 ? (
        <p className="text-[16px] font-bold text-ink">{r.driver ? `Your driver is ${r.driver}.` : r.selfDrive ? "Your car is confirmed." : "Your ride is confirmed."}</p>
      ) : (
        <>
          <p className="price-wait text-[16px] font-bold text-ink">Preparing your quote</p>
          <p className="mt-1 text-[14px] leading-snug text-ink-2">
            {r.estimateAed ? `Estimate ${money(r.estimateAed)}${per}${r.offerPct ? `, with ${r.offerPct}% off your first ride` : ""}. ` : ""}Your quote appears here and comes to your WhatsApp.
          </p>
        </>
      )}
      <ol className="mt-4 grid grid-cols-3 gap-2">
        {STEPS.map((s, i) => (
          <li key={s} aria-current={i === step ? "step" : undefined} className={`text-[12px] leading-tight ${i <= step ? "font-semibold text-ink" : "text-muted"}`}>
            <span className={`mb-2 block h-1 rounded-full ${i <= step ? "bg-brand" : "bg-line-strong"}`} />
            {i === 2 && r.selfDrive ? "Handover" : s}
          </li>
        ))}
      </ol>
    </div>
  );
}
