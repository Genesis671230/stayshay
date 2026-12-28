"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { RideLive } from "@/lib/ride-format";
import { track } from "./analytics";

/** "Yes, I confirm" and what it turns into. Used for rides, cars and homes. */
export function ConfirmBooking({ id, k, seen, done, note, onRide, children }: {
  id: string;
  k: string;
  /** What they are saying yes to: the price of a ride, the move-in day of a home. */
  seen: number | string;
  done: boolean;
  note: string;
  onRide?: (r: RideLive) => void;
  /** Shown once they have confirmed. */
  children: React.ReactNode;
}) {
  const [state, setState] = useState<"" | "busy" | "yes">("");
  const [msg, setMsg] = useState("");
  const router = useRouter();

  async function yes() {
    setState("busy");
    setMsg("");
    const r = await fetch("/api/booking/confirm", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id, k, seen }) }).catch(() => null);
    const j = (await r?.json().catch(() => null)) as { ok?: boolean; ride?: RideLive } | null;
    if (j?.ride) onRide?.(j.ride);
    if (j?.ok) {
      setState("yes");
      router.refresh();
      track("booking_confirmed", { method: id.startsWith("R") ? "home" : "ride" });
      return;
    }
    setState("");
    setMsg(r?.status === 409 ? "Something changed on this booking. Check the details, then confirm again." : "That did not go through. Try again, or message us on WhatsApp.");
    if (r?.status === 409) router.refresh();
  }

  if (done || state === "yes")
    return (
      <p role="status" className="mt-4 flex items-center gap-3 rounded-[12px] bg-mint p-3 text-[16px] font-bold leading-snug text-brand">
        <svg viewBox="0 0 64 64" className="ok-mark size-9 shrink-0" fill="none" aria-hidden>
          <circle cx="32" cy="32" r="30" className="ok-disc" />
          <circle cx="32" cy="32" r="30" pathLength={1} className="ok-ring" />
          <path d="M20 33.5l8.5 8.5L45 25" pathLength={1} className="ok-tick" />
        </svg>
        <span>{children}</span>
      </p>
    );
  return (
    <div className="mt-4">
      <button type="button" disabled={state === "busy"} onClick={() => void yes()} className="flex h-[52px] w-full items-center justify-center rounded-[12px] bg-brand text-[16px] font-bold text-white transition hover:bg-brand-deep active:scale-[.98] disabled:opacity-60">
        {state === "busy" ? "One moment…" : "Yes, I confirm"}
      </button>
      <p className="mt-2 text-[14px] leading-snug text-ink-2">{note}</p>
      {msg && <p role="alert" className="mt-2 text-[14px] font-semibold text-[#b3380c]">{msg}</p>}
    </div>
  );
}
