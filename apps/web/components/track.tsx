"use client";

import { useEffect, useRef } from "react";
import { track } from "./analytics";

/**
 * Revenue tracking: every offer, upsell, category, rail card and sponsor reports when it is seen (once per
 * session) and tapped. Goes to GA4 and to our own /api/event log, which the admin "Money" page reads.
 */

type Ev = { ev: "view" | "click" | "tap"; slot: string; label: string; page: string; x?: number; y?: number; dev?: "m" | "d"; v?: 2 };
let queue: Ev[] = [];
let timer: ReturnType<typeof setTimeout> | null = null;

function sid() {
  try {
    return sessionStorage.getItem("ss_sid") ?? "";
  } catch {
    return "";
  }
}

function flush() {
  timer = null;
  if (!queue.length) return;
  const body = JSON.stringify({ sid: sid(), page: location.pathname, e: queue });
  queue = [];
  try {
    if (!navigator.sendBeacon?.("/api/event", new Blob([body], { type: "application/json" }))) void fetch("/api/event", { method: "POST", body, keepalive: true }).catch(() => {});
  } catch {}
}

function push(e: Ev, now = false) {
  queue.push(e);
  if (now) flush();
  else timer ??= setTimeout(flush, 1500);
}

/** A tap on a revenue card. Sends at once so the event survives the navigation. */
export function trackClick(slot: string, label: string) {
  track("promo_click", { slot, label });
  push({ ev: "click", slot, label, page: location.pathname }, true);
}

/** Any tap anywhere (the click map). Batched; flushed on page hide, so it never slows a tap down. */
export function trackTap(section: string, label: string, x: number, y: number) {
  // v: 2 = real taps only (down + up in place); older events also counted the start of every scroll.
  push({ ev: "tap", slot: section, label, page: location.pathname, x, y, dev: innerWidth < 768 ? "m" : "d", v: 2 });
}

/** A card was shown without needing a scroll observer (pop-ins). */
export function trackView(slot: string, label: string) {
  push({ ev: "view", slot, label, page: location.pathname });
}

const seen = new Set<string>();

/** Report a card as seen when half of it is on screen, once per page load. */
export function useSeen<T extends HTMLElement>(slot: string, label: string) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    const key = `${location.pathname}|${slot}|${label}`;
    if (!el || seen.has(key) || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        if (seen.has(key)) return;
        seen.add(key);
        track("promo_view", { slot, label });
        push({ ev: "view", slot, label, page: location.pathname });
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [slot, label]);
  return ref;
}

if (typeof window !== "undefined") addEventListener("pagehide", flush);
