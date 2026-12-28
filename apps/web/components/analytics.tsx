"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    /** When one of our own WhatsApp buttons last reported a tap. */
    ssWa?: number;
  }
}

/**
 * What Google Analytics gets, one meaning per event (docs/ANALYTICS.md lists them all):
 *   page_view        a page was opened (not a filter or a tab)
 *   lead_form_start  the first field of a form was used
 *   form_step        a step of a longer form was finished
 *   form_error       a field stopped the form
 *   generate_lead    a form was SAVED, once per form. Never a tap.
 *   whatsapp_click, call_click, email_click   taps that leave the site
 * Every event also says which kind of page and which city it came from.
 */
const KINDS: [RegExp, string][] = [
  [/^\/$/, "home"],
  [/^\/(rent|search|metro|areas|neighbourhoods|stayfit|family|move|newcomer|move-in|prices)\b/, "homes"],
  [/^\/listing\b/, "home_detail"],
  [/^\/(rides|supercars|trips|new-year|transfers|car-rental|car-lift|airport-pickup|car-service)\b/, "rides"],
  [/^\/flights\b/, "flights"],
  [/^\/(care|services|work)\b/, "care"],
  [/^\/(buy|own-a-studio|mortgage-calculator|sell)\b/, "buy"],
  [/^\/(list|landlords|manager|advertise|partners)\b/, "supply"],
  [/^\/(blog|news|guides)\b/, "guide"],
  [/^\/(roommates|swipe|community)\b/, "people"],
  [/^\/(account|login|messages|wallet)\b/, "account"],
];
const pageType = (p: string) => KINDS.find(([re]) => re.test(p))?.[1] ?? "other";
const cityNow = () => document.cookie.match(/(?:^|; )ss_city=([^;]*)/)?.[1] || "all";
const isAdminPage = () => location.pathname.startsWith("/admin");

/** Send a GA4 event; safe to call before gtag loads or when it's blocked. The team's own admin pages are never counted. */
export function track(event: string, params: Record<string, unknown> = {}) {
  if (isAdminPage()) return;
  window.gtag?.("event", event, { page_path: location.pathname, page_type: pageType(location.pathname), city: cityNow(), ...params });
}

/** A form was saved: GA4 "generate_lead" (the key event) with what it was for. Call it once, after the server said yes. */
export function trackLead(kind: string, extra: Record<string, unknown> = {}) {
  track("generate_lead", { method: "form", lead_type: kind, page: location.pathname, ...extra });
}

/** One finished step of a longer form, so the step where people leave is visible. */
export function trackStep(form: string, step: number, name: string, extra: Record<string, unknown> = {}) {
  track("form_step", { form_name: form, step, step_name: name, ...extra });
}

/** A ride booking was saved on our side. Google Ads bids on this one, never on page views or WhatsApp taps. */
export function trackBooking(id: string, value?: number) {
  track("booking_saved", { transaction_id: id, page: location.pathname, ...(value ? { value, currency: "AED" } : {}) });
}

/** The address without a booking's private key (?k=, ?t=): that never goes to Google. */
const cleanUrl = () => {
  const u = new URL(location.href);
  for (const p of ["k", "t"]) u.searchParams.delete(p);
  return u.href;
};

function PageViews({ id }: { id: string }) {
  const path = usePathname();
  const last = useRef("");
  // Client-side navigations don't reload gtag.js, so report each page ourselves. Filters and tabs only change the query:
  // they are the same page. The title is read a moment later, once the new page has set it.
  useEffect(() => {
    if (last.current === path || path.startsWith("/admin")) return;
    const t = setTimeout(() => {
      last.current = path;
      window.gtag?.("set", { page_location: cleanUrl() });
      track("page_view", { page_location: cleanUrl(), page_title: document.title, send_to: id });
    }, 150);
    return () => clearTimeout(t);
  }, [id, path]);
  return null;
}

/** A form's name for reports: data-form, its id, its label, else the section it sits in. */
function formName(form: Element) {
  const box = form.closest("[data-track-section]");
  return (form.getAttribute("data-form") || form.id || form.getAttribute("aria-label") || box?.getAttribute("data-track-section") || pageType(location.pathname)).slice(0, 60);
}

/** Google Analytics 4 with one listener for taps that leave the site and one for forms. */
export function Analytics({ id }: { id: string }) {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const href = (e.target as HTMLElement | null)?.closest?.("a")?.getAttribute("href") ?? "";
      if (/wa\.me|api\.whatsapp/i.test(href)) {
        // Our own WhatsApp buttons report themselves with what they were for (wa-button.tsx): count each tap once.
        const at = Date.now();
        setTimeout(() => {
          if (Math.abs((window.ssWa ?? 0) - at) > 400) track("whatsapp_click", { method: "link" });
        }, 0);
      } else if (href.startsWith("tel:")) track("call_click");
      else if (href.startsWith("mailto:")) track("email_click");
    };
    const started = new Set<string>();
    const onInput = (e: Event) => {
      const el = e.target as Element | null;
      const form = el?.closest?.("form, [data-form]");
      if (!form || form.getAttribute("role") === "search") return;
      const name = formName(form);
      const key = `${location.pathname}|${name}`;
      if (started.has(key)) return;
      started.add(key);
      track("lead_form_start", { form_name: name });
    };
    let lastBad = 0;
    const onInvalid = (e: Event) => {
      // The browser reports every empty field at once; the first is the one the person sees.
      if (Date.now() - lastBad < 500) return;
      lastBad = Date.now();
      const el = e.target as HTMLInputElement;
      const form = el.closest("form");
      if (form) track("form_error", { form_name: formName(form), field: (el.name || el.getAttribute("aria-label") || el.closest("label")?.textContent || el.type).trim().slice(0, 40) });
    };
    document.addEventListener("click", onClick, { capture: true });
    document.addEventListener("input", onInput, { capture: true });
    document.addEventListener("invalid", onInvalid, { capture: true });
    return () => {
      document.removeEventListener("click", onClick, { capture: true });
      document.removeEventListener("input", onInput, { capture: true });
      document.removeEventListener("invalid", onInvalid, { capture: true });
    };
  }, []);

  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${id}`} strategy="afterInteractive" />
      <Script id="gtag-init" strategy="afterInteractive">
        {`if(!/(^|\\.)stayshay\\.com$/.test(location.hostname))window['ga-disable-${id}']=true;window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());var u=new URL(location.href);u.searchParams.delete('k');u.searchParams.delete('t');gtag('set',{page_location:u.href});gtag('config','${id}',{send_page_view:false});`}
      </Script>
      <PageViews id={id} />
    </>
  );
}
