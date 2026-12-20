"use client";

import { useCallback, useEffect, useState } from "react";

export type Me = { name: string; email: string; phone: string | null; picture: string | null };

/** Fired on window after a sign-in that did not reload the page. */
export const AUTH_EVENT = "ss:auth";

/** The signed-in visitor (null when signed out) and whether Google sign-in is on. */
export function useMe() {
  const [state, setState] = useState<{ me: Me | null; google: boolean; googleClientId: string | null; ready: boolean }>({ me: null, google: false, googleClientId: null, ready: false });
  const [tick, setTick] = useState(0);
  useEffect(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => setState({ me: j.user ?? null, google: !!j.google, googleClientId: j.googleClientId ?? null, ready: true }))
      .catch(() => setState((s) => ({ ...s, ready: true })));
  }, [tick]);
  // Signed in somewhere else on the page (Google One Tap): every useMe() re-reads the session.
  useEffect(() => {
    const on = () => setTick((t) => t + 1);
    window.addEventListener(AUTH_EVENT, on);
    return () => window.removeEventListener(AUTH_EVENT, on);
  }, []);
  /** Re-reads the session, e.g. after signing in from a popup. */
  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { ...state, reload };
}

/** One-tap sign-in offered at the moment someone commits (booking, request, profile), never before. */
export function QuickSignIn({ next, google: _google, note = "We’ll use your name and number so you don’t have to type them.", onBeforeLeave }: { next: string; google: boolean; note?: string; onBeforeLeave?: () => void }) {
  return (
    <div className="space-y-2">
      <a
        href={`/api/auth/google?next=${encodeURIComponent(next)}`}
        onClick={() => onBeforeLeave?.()}
        className="flex h-12 w-full items-center justify-center gap-3 rounded-[12px] border border-line-strong bg-white text-[15px] font-semibold text-ink hover:border-ink"
      >
        <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
          <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
          <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
          <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
          <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
        </svg>
        Continue with Google
      </a>
      <p className="text-center text-[12px] text-muted">{note}</p>
      <div className="flex items-center gap-3 py-1 text-[12px] text-muted">
        <span className="h-px flex-1 bg-line" /> or just type it <span className="h-px flex-1 bg-line" />
      </div>
    </div>
  );
}
