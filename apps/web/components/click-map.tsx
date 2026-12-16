"use client";

import { useEffect } from "react";
import { trackTap } from "./track";

/**
 * The click map: one listener for the whole site. Every tap on something people can use (link, button, input,
 * tab, card) is logged with the section it is in, a short label for the element, and where inside the section it
 * landed. Sections name themselves with data-track-section; otherwise the nearest section/header/footer/nav is
 * named by its aria-label, id or heading. No text typed into fields is ever read. Admin → Click map shows it.
 */

const USABLE = "a,button,input,select,textarea,label,summary,[role=button],[role=tab],[data-track]";

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "")
    .slice(0, 40);

function sectionOf(el: Element): [string, Element] {
  const tagged = el.closest("[data-track-section]");
  if (tagged) return [tagged.getAttribute("data-track-section") || "section", tagged];
  const box = el.closest("section,header,footer,nav,aside,[role=dialog],main");
  if (!box) return ["page", document.body];
  const name = box.getAttribute("aria-label") || box.id || box.querySelector("h1,h2,h3")?.textContent || box.tagName;
  return [slug(name) || box.tagName.toLowerCase(), box];
}

function labelOf(el: Element) {
  const own = el.getAttribute("data-track") || el.getAttribute("aria-label");
  if (own) return own.slice(0, 80);
  if (el instanceof HTMLInputElement || el instanceof HTMLSelectElement || el instanceof HTMLTextAreaElement) {
    // The field's name or label, never what was typed.
    const lab = el.id ? document.querySelector(`label[for="${CSS.escape(el.id)}"]`)?.textContent : el.closest("label")?.textContent;
    return `field: ${(el.getAttribute("name") || el.getAttribute("placeholder") || lab || el.type || "input").trim().slice(0, 60)}`;
  }
  const text = (el.textContent || "").replace(/\s+/g, " ").trim();
  const href = el.getAttribute("href");
  return (text || href || el.tagName.toLowerCase()).slice(0, 80);
}

export function ClickMap() {
  useEffect(() => {
    if (location.pathname.startsWith("/admin")) return;
    const on = (e: PointerEvent) => {
      const t = e.target as Element | null;
      if (!t?.closest) return;
      const el = t.closest(USABLE);
      const [section, box] = sectionOf(el ?? t);
      const r = box.getBoundingClientRect();
      const x = r.width ? ((e.clientX - r.left) / r.width) * 100 : 0;
      const y = r.height ? ((e.clientY - r.top) / r.height) * 100 : 0;
      // Taps on dead space count too (people trying to click something that isn't a link is the signal).
      trackTap(section, el ? labelOf(el) : `(no link) ${t.tagName.toLowerCase()}`, x, y);
    };
    document.addEventListener("pointerdown", on, { capture: true, passive: true });
    return () => document.removeEventListener("pointerdown", on, { capture: true });
  }, []);
  return null;
}
