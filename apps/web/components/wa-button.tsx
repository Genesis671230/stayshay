"use client";

import { stayshayWhatsapp, type WaRoute } from "@/lib/contact";
import { track } from "./analytics";

/** Tell the team (Telegram) and analytics that someone opened WhatsApp, without slowing the tap down. */
export function pingWa(kind: string, label: string) {
  window.ssWa = Date.now();
  track("whatsapp_click", { method: kind, label });
  try {
    let sid = "";
    try {
      sid = sessionStorage.getItem("ss_sid") ?? "";
    } catch {}
    const body = JSON.stringify({ kind, label, page: location.pathname, sid });
    if (!navigator.sendBeacon?.("/api/wa", new Blob([body], { type: "application/json" }))) {
      void fetch("/api/wa", { method: "POST", headers: { "content-type": "application/json" }, body, keepalive: true }).catch(() => {});
    }
  } catch {
    /* never block the tap */
  }
}

/** One tap to WhatsApp with the request typed out. No form, no steps. Works without JS too (plain link). */
/** Ride taps go to the rides line, service/care taps to the care line, everything else to the home agents. */
export function lineForKind(kind: string): WaRoute {
  return kind === "ride" || kind === "car" ? "rides" : kind === "service" || kind === "care" ? "care" : "home";
}

export function WaButton({ text, kind = "ask", label, className, children, areaSlug, line }: { text: string; kind?: string; label: string; className?: string; children: React.ReactNode; areaSlug?: string; line?: WaRoute }) {
  return (
    <a href={stayshayWhatsapp(text, { area: areaSlug, line: line ?? lineForKind(kind) })} target="_blank" rel="noopener noreferrer" onClick={() => pingWa(kind, label)} className={className}>
      {children}
    </a>
  );
}
