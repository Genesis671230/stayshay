"use client";

import { useEffect, useState } from "react";

/** A real end date, counting down in days, hours and minutes. */
export function Countdown({ until }: { until: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const s = now == null ? null : Math.max(0, Math.floor((Date.parse(until) - now) / 1000));
  const cells: [number | null, string][] = [
    [s == null ? null : Math.floor(s / 86400), "days"],
    [s == null ? null : Math.floor((s % 86400) / 3600), "hours"],
    [s == null ? null : Math.floor((s % 3600) / 60), "min"],
    [s == null ? null : s % 60, "sec"],
  ];
  return (
    <span className="flex gap-1.5" role="timer" aria-label={`Ends ${new Date(until).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "Asia/Dubai" })}`}>
      {cells.map(([n, l]) => (
        <span key={l} aria-hidden className="grid h-[58px] w-[54px] place-items-center content-center rounded-[14px] bg-white text-center leading-none text-ink ring-1 ring-[#ffd9cf]">
          <span className="font-figure text-[22px] font-extrabold tabular-nums">{n == null ? "–" : String(n).padStart(2, "0")}</span>
          <span className="mt-1 text-[13px] text-ink-2">{l}</span>
        </span>
      ))}
    </span>
  );
}
