"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { AUTH_EVENT, useMe } from "./quick-signin";
import { track } from "./analytics";

/**
 * Google One Tap (Dec 21, founder): a signed-out visitor sees Google's own "Continue as …" card on the first page.
 * One tap signs them in and keeps them on the same page. Google rate-limits the prompt itself after a close
 * (exponential cool-down), so it never nags. Never inside admin, login, forms or checkout.
 *
 * Other popups (Patricia's helper) read `oneTapShowing()` so two cards never open at once.
 */
const SKIP = /^\/(admin|login|account|manager|list|reserve|wallet|messages|transfers\/paid|signup)/;
const SRC = "https://accounts.google.com/gsi/client";

type Gsi = {
  accounts: {
    id: {
      initialize: (o: Record<string, unknown>) => void;
      prompt: (cb?: (n: { isDismissedMoment?: () => boolean; isSkippedMoment?: () => boolean; getDismissedReason?: () => string }) => void) => void;
      cancel: () => void;
    };
  };
};
declare global {
  interface Window {
    google?: Gsi;
    __ssOneTap?: "showing" | "done";
  }
}

export const oneTapShowing = () => typeof window !== "undefined" && window.__ssOneTap === "showing";

function loadGsi(): Promise<Gsi> {
  if (window.google?.accounts?.id) return Promise.resolve(window.google);
  return new Promise((resolve, reject) => {
    let s = document.querySelector<HTMLScriptElement>(`script[src="${SRC}"]`);
    if (!s) {
      s = document.createElement("script");
      s.src = SRC;
      s.async = true;
      document.head.appendChild(s);
    }
    s.addEventListener("load", () => (window.google ? resolve(window.google) : reject(new Error("gsi"))));
    s.addEventListener("error", () => reject(new Error("gsi")));
  });
}

export function GoogleOneTap() {
  const path = usePathname() || "/";
  const { me, googleClientId, ready } = useMe();

  useEffect(() => {
    if (!ready || me || !googleClientId || SKIP.test(path)) return;
    let cancelled = false;
    const done = () => {
      window.__ssOneTap = "done";
    };
    // Give the page a moment to paint first (doesn't compete with the hero for the first second).
    const t = setTimeout(() => {
      loadGsi()
        .then((g) => {
          if (cancelled) return;
          g.accounts.id.initialize({
            client_id: googleClientId,
            auto_select: false,
            cancel_on_tap_outside: true,
            context: "signin",
            itp_support: true,
            use_fedcm_for_prompt: true,
            callback: async ({ credential }: { credential: string }) => {
              done();
              track("onetap_signin", { path });
              const r = await fetch("/api/auth/google/onetap", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ credential }) }).catch(() => null);
              if (r?.ok) window.dispatchEvent(new Event(AUTH_EVENT));
              else track("onetap_failed", { status: r?.status ?? 0 });
            },
          });
          window.__ssOneTap = "showing";
          track("onetap_prompt", { path });
          g.accounts.id.prompt((n) => {
            if (n.isDismissedMoment?.() || n.isSkippedMoment?.()) {
              done();
              try {
                sessionStorage.setItem("ss_ot_closed", "1");
              } catch {}
              track("onetap_closed", { reason: n.getDismissedReason?.() ?? "skipped" });
            }
          });
          // If the browser can't show it (no Google session, blocked third-party sign-in), let other help open.
          setTimeout(() => window.__ssOneTap === "showing" && done(), 12_000);
        })
        .catch(done);
    }, 1200);
    return () => {
      cancelled = true;
      clearTimeout(t);
      try {
        window.google?.accounts?.id?.cancel();
      } catch {}
    };
  }, [ready, me, googleClientId, path]);

  return null;
}
