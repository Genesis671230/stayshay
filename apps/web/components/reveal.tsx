"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Every page section rises in as it scrolls into view, photos settle from a slow zoom, and
 * [data-stagger] children follow one by one. Without JS (or with reduced motion) everything just shows.
 */
export function Reveal() {
  const path = usePathname();
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const els = Array.from(document.querySelectorAll<HTMLElement>("main section, [data-reveal]"));
    const vh = window.innerHeight;
    // Whatever is already on screen shows straight away, so nothing flickers. Homes and other tracked sections never
    // wait: someone scrolling fast must not meet blank space where photos should be.
    for (const el of els) if (el.getBoundingClientRect().top < vh * 0.95 || el.closest("[data-track-section]")) el.classList.add("in");
    document.documentElement.classList.add("reveal-on");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting) {
            e.target.classList.remove("wait");
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    for (const el of els) if (!el.classList.contains("in")) (el.classList.add("wait"), io.observe(el));
    return () => {
      io.disconnect();
      for (const el of els) el.classList.remove("wait");
    };
  }, [path]);
  return null;
}
