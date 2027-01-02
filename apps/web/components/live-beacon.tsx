"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const store = (s: Storage | undefined, k: string, make: () => string): [string, boolean] => {
  try {
    const v = s?.getItem(k);
    if (v) return [v, true];
    const n = make();
    s?.setItem(k, n);
    return [n, false];
  } catch {
    return [make(), false];
  }
};
const rid = () => Math.random().toString(36).slice(2, 12) + Date.now().toString(36);

// Visible (foreground) time, counted across page changes in this tab session.
const clock = { total: 0, page: 0, since: 0 };
const tick = () => {
  if (clock.since) {
    const d = Date.now() - clock.since;
    clock.total += d;
    clock.page += d;
  }
  clock.since = typeof document !== "undefined" && document.visibilityState === "visible" ? Date.now() : 0;
};

/**
 * First-party live-visitor beacon for the founder's Telegram alerts: path, referrer, screen width, a random
 * session id, and how long the page was actually in front of them (visible time, total and on this page).
 * No cookies, no personal data from the page; the server adds IP-based location.
 */
export function LiveBeacon() {
  const path = usePathname();
  useEffect(() => {
    const [, returning] = store(typeof localStorage === "undefined" ? undefined : localStorage, "ss_vid", rid);
    const [sid] = store(typeof sessionStorage === "undefined" ? undefined : sessionStorage, "ss_sid", rid);
    const q = new URLSearchParams(location.search);
    // A paid click is its own source. Without this, Google's click id alone was counted as a free Google visit.
    const paid = q.has("gclid") || q.has("gbraid") || q.has("wbraid") || /^(cpc|ppc|paid)/i.test(q.get("utm_medium") || "");
    const utm = paid ? `ads/${q.get("utm_campaign") || "no-name"}` : [q.get("utm_source"), q.get("utm_campaign")].filter(Boolean).join("/") || undefined;
    try {
      clock.total = Math.max(clock.total, Number(sessionStorage.getItem("ss_active") || 0));
    } catch {}
    tick();
    clock.page = 0;
    const send = () => {
      tick();
      try {
        sessionStorage.setItem("ss_active", String(clock.total));
      } catch {}
      const body = JSON.stringify({ sid, path: location.pathname, ref: document.referrer || undefined, w: innerWidth, utm, r: returning ? 1 : 0, a: Math.round(clock.total / 1000), pa: Math.round(clock.page / 1000) });
      if (!navigator.sendBeacon?.("/api/track", new Blob([body], { type: "application/json" }))) fetch("/api/track", { method: "POST", body, keepalive: true }).catch(() => {});
    };
    send();
    const beat = setInterval(() => document.visibilityState === "visible" && send(), 30_000);
    // Leaving or switching away: send the final visible time now (heartbeats stop while hidden).
    const onVis = () => (document.visibilityState === "hidden" ? send() : tick());
    const onHide = () => send();
    document.addEventListener("visibilitychange", onVis);
    addEventListener("pagehide", onHide);
    return () => {
      clearInterval(beat);
      document.removeEventListener("visibilitychange", onVis);
      removeEventListener("pagehide", onHide);
      send();
    };
  }, [path]);
  return null;
}
