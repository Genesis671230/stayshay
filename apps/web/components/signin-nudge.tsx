"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { useMe } from "./quick-signin";
import { track } from "./analytics";
import { oneTapShowing } from "./google-one-tap";

/**
 * "Keep your search": the fallback for browsers where Google One Tap (components/google-one-tap.tsx) can't show,
 * e.g. Safari without a Google session. Dec 21: from the 2nd page, 90 seconds or a saved place (was 4th page / 2.5 min).
 * Skipped when the visitor already closed One Tap this visit. Never over a form. Signing in brings them straight back to the same page
 * and records that they want new-room and deal emails, so a visitor who leaves can be reached again.
 * Closed = quiet for 4 days. Never shown to signed-in people or inside admin/booking flows.
 */
const SKIP = /^\/(admin|login|account|manager|list|reserve|wallet|messages|transfers\/paid)/;
const DAY = 86_400_000;
const SAVED_KEY = "stayshay:saved";

export function SignInNudge() {
  const path = usePathname() || "/";
  const { me, google, ready } = useMe();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!ready || me || !google || SKIP.test(path)) return;
    let views = 0;
    try {
      if (Date.now() - Number(localStorage.getItem("ss_sn_closed") || 0) < 4 * DAY) return;
      if (sessionStorage.getItem("ss_ot_closed")) return;
      views = Number(sessionStorage.getItem("ss_sn_pv") || 0) + 1;
      sessionStorage.setItem("ss_sn_pv", String(views));
    } catch {}
    const canShow = () => !document.querySelector('[role="dialog"]') && !oneTapShowing();
    const show = (why: string) => {
      if (!canShow()) return;
      setOpen(true);
      track("signin_nudge_view", { why });
    };
    let saved = 0;
    try {
      saved = (JSON.parse(localStorage.getItem(SAVED_KEY) || "[]") as unknown[]).length;
    } catch {}
    if (views >= 2 || saved > 0) {
      const t = setTimeout(() => show(saved ? "saved" : "pages"), 4000);
      return () => clearTimeout(t);
    }
    const started = Number(sessionStorage.getItem("ss_sn_t0") || 0) || Date.now();
    try {
      sessionStorage.setItem("ss_sn_t0", String(started));
    } catch {}
    const t = setTimeout(() => show("time"), Math.max(5000, 90_000 - (Date.now() - started)));
    return () => clearTimeout(t);
  }, [path, me, google, ready]);

  if (!open) return null;
  const close = () => {
    setOpen(false);
    try {
      localStorage.setItem("ss_sn_closed", String(Date.now()));
    } catch {}
    track("signin_nudge_close", {});
  };
  const next = typeof window !== "undefined" ? `${location.pathname}${location.search}` : path;
  return (
    <div role="dialog" aria-label="Keep your search" className="fixed inset-x-3 bottom-[84px] z-[61] mx-auto max-w-[400px] md:inset-x-auto md:bottom-5 md:left-5">
      <div className="rounded-[20px] bg-white p-4 shadow-[0_24px_60px_-24px_rgb(18_61_46/0.5)] ring-1 ring-line">
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-[15.5px] font-bold leading-snug">Keep your search and get new rooms first</p>
            <p className="mt-1 text-[13px] leading-snug text-ink-2">Save places across devices, and we email you new rooms and price drops in the areas you looked at. One tap, no password.</p>
          </div>
          <button onClick={close} aria-label="Close" className="-mr-1 -mt-1 grid size-8 shrink-0 place-items-center rounded-full text-muted hover:bg-surface">
            <X size={16} />
          </button>
        </div>
        <a
          href={`/api/auth/google?soft=1&next=${encodeURIComponent(next)}`}
          onClick={() => track("signin_nudge_click", {})}
          className="mt-3 flex h-11 w-full items-center justify-center gap-2.5 rounded-full border border-line-strong bg-white text-[14.5px] font-semibold text-ink hover:border-ink"
        >
          <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
            <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
            <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
            <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
            <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
          </svg>
          Continue with Google
        </a>
        <p className="mt-2 text-center text-[11.5px] text-muted">You can unsubscribe from emails at any time.</p>
      </div>
    </div>
  );
}
