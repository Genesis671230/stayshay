"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { stayshayWhatsapp } from "@/lib/contact";
import { hidesMobileNav } from "./mobile-nav";
import { pingWa } from "./wa-button";
import { Icon } from "./ui";

/** The human on the other end of WhatsApp. Swap the photo in public/team/patricia.jpg. */
export const HELPER = { name: "Patricia", role: "Stayshay home team", photo: "/team/patricia.jpg" };

const SKIP = /^\/(admin|login|manager|list|swipe|messages|reserve|still-available)\b/;
const HELLO_KEY = "ss_help_hello";

/** Listing ref + area of the page the visitor is on, so the first WhatsApp message tells the team exactly which place. */
function pageContext(path: string): { ref?: string; area?: string } {
  const m = path.match(/^\/listing\/([a-z0-9-]+)/i);
  const el = typeof document !== "undefined" ? document.querySelector<HTMLElement>("[data-listing-area]") : null;
  return { ref: m ? m[1].toUpperCase() : undefined, area: el?.dataset.listingArea || undefined };
}

export function helpText(intent: "view" | "find" | "list" | "services" | "chat", path: string): string {
  const { ref } = pageContext(path);
  const link = ref ? ` https://stayshay.com/listing/${ref.toLowerCase()}` : "";
  switch (intent) {
    case "view":
      return ref ? `Hi ${HELPER.name}, I'd like to view ${ref}.${link} When can I see it?` : `Hi ${HELPER.name}, I'd like to book a viewing. Area: … Budget: …`;
    case "find":
      return `Hi ${HELPER.name}, please find me a place. Type (bed space / partition / room / studio): … Area: … Budget: … Move-in: …`;
    case "list":
      return `Hi ${HELPER.name}, I want to rent out my property. Type: … Area: … Rent: …`;
    case "services":
      return `Hi ${HELPER.name}, I need a home service (cleaning / salon at home / pick & drop / movers). Area: … Date: …`;
    default:
      return ref ? `Hi ${HELPER.name}, I have a question about ${ref}.${link}` : `Hi ${HELPER.name}, I need help finding a place.`;
  }
}

/**
 * Floating "Patricia" help: a real-person photo waving, one tap to the team's WhatsApp.
 * The message always carries the listing ref (SS1043) so the team can find the lister in admin instantly.
 */
export function TeamHelp() {
  const path = usePathname() ?? "/";
  const [open, setOpen] = useState(false);
  const [hello, setHello] = useState(false);

  useEffect(() => {
    setOpen(false);
    if (SKIP.test(path)) return;
    try {
      if (sessionStorage.getItem(HELLO_KEY)) return;
    } catch {
      return;
    }
    const t = setTimeout(() => setHello(true), /^\/(listing|search)\b/.test(path) ? 9000 : 5000);
    return () => clearTimeout(t);
  }, [path]);

  if (SKIP.test(path)) return null;

  const dismissHello = () => {
    setHello(false);
    try {
      sessionStorage.setItem(HELLO_KEY, "1");
    } catch {}
  };
  const { ref, area } = pageContext(path);
  const go = (intent: Parameters<typeof helpText>[0]) => {
    pingWa("team", `${HELPER.name} ${intent}${ref ? ` ${ref}` : ""}`);
    const line = intent === "services" || /^\/services/.test(path) ? "care" : /^\/(rides|transfers|car-|airport-pickup)/.test(path) ? "rides" : "home";
    window.open(stayshayWhatsapp(helpText(intent, path), { listing: ref, area, line }), "_blank", "noopener");
    setOpen(false);
    dismissHello();
  };
  // Above the phone tab bar / the listing page's action bar.
  const lift = /^\/(listing|find|buy\/|transfers|car-rental)/.test(path) || !hidesMobileNav(path) ? "bottom-[88px] md:bottom-6" : "bottom-4 md:bottom-6";

  const ACTIONS: { intent: Parameters<typeof helpText>[0]; icon: React.ReactNode; title: string; hint: string }[] = [
    { intent: "view", icon: <Icon name="key" size={17} />, title: ref ? `View ${ref}` : "Book a viewing", hint: "Pick a time today or tomorrow" },
    { intent: "find", icon: <Icon name="search" size={17} />, title: "Find me a place", hint: "3 matches on WhatsApp, usually within the hour" },
    { intent: "services", icon: <Icon name="sparkle" size={17} />, title: "Home services", hint: "Cleaning, salon at home, pick & drop, movers" },
    { intent: "list", icon: <Icon name="home" size={17} />, title: "Rent out my place", hint: "We find the tenant" },
  ];

  return (
    // Desktop search shows Patricia in the right rail already.
    <div className={`fixed right-3 z-[60] flex flex-col items-end gap-2 md:right-6 ${lift} ${path.startsWith("/search") ? "lg:hidden" : ""}`}>
      {open && (
        <div role="dialog" aria-label={`Chat with ${HELPER.name}`} className="team-pop w-[330px] max-w-[calc(100vw-24px)] overflow-hidden rounded-[26px] bg-white shadow-[0_28px_70px_rgb(9_44_34/0.28)] ring-1 ring-line">
          <div className="relative flex items-center gap-3 bg-[linear-gradient(135deg,#123d2e,#1f7a57)] px-4 py-4 text-white">
            <span className="relative size-14 shrink-0">
              <Image src={HELPER.photo} alt={HELPER.name} fill sizes="56px" className="rounded-full object-cover ring-2 ring-white/80" />
              <span className="absolute bottom-0.5 right-0.5 size-3.5 rounded-full bg-[#25D366] ring-2 ring-[#1a5f45]" aria-hidden />
            </span>
            <span className="min-w-0">
              <span className="block text-[16px] font-bold">Hi, I’m {HELPER.name} <span className="team-wave inline-block">👋</span></span>
              <span className="block text-[12.5px] text-white/80">{HELPER.role} · online now</span>
            </span>
            <button onClick={() => setOpen(false)} aria-label="Close" className="absolute right-3 top-3 grid size-8 place-items-center rounded-full bg-white/15 hover:bg-white/25">
              <Icon name="close" size={14} />
            </button>
          </div>
          <p className="px-4 pt-3.5 text-[13.5px] leading-snug text-ink-2">
            {ref ? `Interested in ${ref}? I can check it’s free and book your viewing.` : "Tell me what you need. A real person replies on WhatsApp, usually in a few minutes."}
          </p>
          <ul className="grid gap-1.5 p-3">
            {ACTIONS.map((a) => (
              <li key={a.intent}>
                <button onClick={() => go(a.intent)} className="group flex w-full items-center gap-3 rounded-[16px] border border-line px-3 py-2.5 text-left transition hover:border-brand hover:bg-[#f2faf5]">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-mint text-brand">{a.icon}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14px] font-bold text-ink">{a.title}</span>
                    <span className="block truncate text-[12px] text-muted">{a.hint}</span>
                  </span>
                  <Icon name="arrow-right" size={15} className="text-muted transition group-hover:translate-x-0.5 group-hover:text-brand" />
                </button>
              </li>
            ))}
          </ul>
          <div className="px-3 pb-3">
            <button onClick={() => go("chat")} className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#25D366] text-[15px] font-bold text-white shadow-[0_10px_24px_-10px_rgb(37_211_102/0.9)] hover:brightness-105">
              <Icon name="whatsapp" size={18} /> Chat with {HELPER.name}
            </button>
            <p className="mt-2 text-center text-[11.5px] text-muted">Free · never pay before viewing</p>
          </div>
        </div>
      )}

      {!open && hello && (
        <div className="team-pop relative mr-1 max-w-[250px] rounded-[20px] rounded-br-[6px] bg-white py-3 pl-4 pr-8 text-[13.5px] leading-snug text-ink shadow-[0_14px_38px_rgb(9_44_34/0.2)] ring-1 ring-line">
          <button onClick={() => setOpen(true)} className="text-left">
            <span className="font-bold">Need help? I’m {HELPER.name}.</span> {ref ? `I can book your viewing of ${ref} on WhatsApp.` : "Tell me your budget, I’ll send you places on WhatsApp."}
          </button>
          <button onClick={dismissHello} aria-label="Dismiss" className="absolute right-2.5 top-2.5 text-muted hover:text-ink">
            <Icon name="close" size={12} />
          </button>
        </div>
      )}

      <button
        onClick={() => {
          setOpen((o) => !o);
          dismissHello();
        }}
        aria-label={`Chat with ${HELPER.name} from the Stayshay team`}
        aria-expanded={open}
        className="group flex h-[62px] items-center gap-2.5 rounded-full bg-white py-1.5 pl-1.5 pr-1.5 shadow-[0_14px_36px_rgb(9_44_34/0.28)] ring-1 ring-line transition hover:-translate-y-0.5 md:pr-5"
      >
        <span className="relative size-[50px] shrink-0">
          <Image src={HELPER.photo} alt="" fill sizes="50px" className="rounded-full object-cover" priority={false} />
          <span className="absolute bottom-0 right-0 size-3.5 rounded-full bg-[#25D366] ring-2 ring-white" aria-hidden />
          <span className="team-wave absolute -left-1.5 -top-1.5 grid size-6 place-items-center rounded-full bg-white text-[14px] shadow-md" aria-hidden>
            👋
          </span>
        </span>
        <span className="hidden text-left leading-tight md:block">
          <span className="block text-[14px] font-bold text-ink">Need help?</span>
          <span className="flex items-center gap-1 text-[12px] text-ink-2">
            <Icon name="whatsapp" size={12} className="text-[#25D366]" /> {HELPER.name} · online
          </span>
        </span>
      </button>
    </div>
  );
}
