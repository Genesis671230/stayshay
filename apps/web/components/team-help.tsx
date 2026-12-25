"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { stayshayWhatsapp } from "@/lib/contact";
import { hidesMobileNav, isRidePath } from "./mobile-nav";
import { pingWa } from "./wa-button";
import { Icon, type IconName } from "./ui";
import { Cards, Text, getSavedLocation, type Card } from "./shay-chat";
import { oneTapShowing } from "./google-one-tap";
import { useMe } from "./quick-signin";
import { track } from "./analytics";
import { AskPanel } from "./ask-panel";
import { listenPanel } from "@/lib/shay-bus";
import { Answer, BookedCard, ChatHead, ChatInput, Mine, Typing, type ChatRide } from "./chat-parts";
import { useTeamReplies } from "./use-team-replies";

const SKIP = /^\/(admin|login|manager|list|swipe|messages|reserve|still-available|account|wallet|signup)\b/;
const OPENED_KEY = "ss_help_auto"; // auto-opened once this visit
const CHAT_KEY = "ss_help_chat";
const JOURNEY_KEY = "ss_journey";

type Intent = "buy" | "rent" | "ride" | "care";
type Msg = { role: "user" | "assistant"; text: string; cards?: Card[]; team?: boolean; booked?: ChatRide };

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
      return ref ? `Hi Stayshay, I'd like to view ${ref}.${link} When can I see it?` : `Hi Stayshay, I'd like to book a viewing. Area: … Budget: …`;
    case "find":
      return `Hi Stayshay, please find me a place. Type (bed space / partition / room / studio): … Area: … Budget: … Move-in: …`;
    case "list":
      return `Hi Stayshay, I want to rent out my property. Type: … Area: … Rent: …`;
    case "services":
      return `Hi Stayshay, I need a home service (cleaning / salon at home / pick & drop / movers). Area: … Date: …`;
    default:
      return ref ? `Hi Stayshay, I have a question about ${ref}.${link}` : `Hi Stayshay, I need help finding a place.`;
  }
}

/** What each choice means: the opening line sent to Shay, the WhatsApp line, and pages for when the AI is off. */
const CHOICES: { id: Intent; label: string; hint: string; icon: IconName; ask: string; wa: string; line: "home" | "rides" | "care"; links: [string, string][] }[] = [
  {
    id: "ride",
    label: "Ride",
    hint: "Airport, city or every day",
    icon: "car",
    ask: "I need a ride.",
    wa: `Hi, I need a ride. From: … To: … Date & time: … People: …`,
    line: "rides",
    links: [["Airport transfers", "/transfers"], ["Monthly car lift", "/car-lift"], ["Car rental", "/car-rental"]],
  },
  {
    id: "rent",
    label: "Rent",
    hint: "Bed space to 2BHK",
    icon: "key",
    ask: "I want to rent a place.",
    wa: `Hi Stayshay, I want to rent. Type: … Area: … Budget: … Move-in: …`,
    line: "home",
    links: [["Search all places", "/search"], ["This week's deals", "/deals"], ["Find it for me in 24h", "/move-in"]],
  },
  {
    id: "buy",
    label: "Buy",
    hint: "Off-plan & ready homes",
    icon: "home",
    ask: "I want to buy a home.",
    wa: `Hi Stayshay, I want to buy a home. Budget: … Bedrooms: … Area: … Cash / mortgage / payment plan: …`,
    line: "home",
    links: [["Homes for sale", "/buy"], ["Own at the cost of rent", "/own-a-studio"]],
  },
  {
    id: "care",
    label: "Care",
    hint: "Cleaning, salon, massage",
    icon: "sparkle",
    ask: "I'd like a home or care service.",
    wa: `Hi, I'd like a care service. Service: … Area: … Date & time: …`,
    line: "care",
    links: [["All care treatments", "/care"], ["Home services", "/services"]],
  },
];

/** Pages seen this visit (path + title), so the assistant can ask a sharper first question. */
function recordJourney(path: string) {
  try {
    const list = JSON.parse(sessionStorage.getItem(JOURNEY_KEY) || "[]") as { path: string; title: string }[];
    if (list[list.length - 1]?.path === path) return;
    list.push({ path, title: document.title.replace(/\s*[|·–-]\s*Stayshay.*$/i, "").slice(0, 80) });
    sessionStorage.setItem(JOURNEY_KEY, JSON.stringify(list.slice(-15)));
  } catch {}
}
function readJourney(): { path: string; title: string }[] {
  try {
    return JSON.parse(sessionStorage.getItem(JOURNEY_KEY) || "[]");
  } catch {
    return [];
  }
}

/**
 * The floating search (Dec 24, founder: an AI search, not "Patricia's help"). It opens on neighbourhoods, best-value
 * homes, rides and offers (ask-panel.tsx); a question it can't turn into a search is answered in the chat right here.
 */
export function TeamHelp() {
  const path = usePathname() ?? "/";
  const { me } = useMe();
  const [open, setOpen] = useState(false);
  const [intent, setIntent] = useState<Intent | null>(null);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [busy, setBusy] = useState(false);
  const [aiOff, setAiOff] = useState(false);
  const [input, setInput] = useState("");
  const chatId = useRef<string | null>(null);
  const [waiting, setWaiting] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  // Remember pages (title is set a moment after navigation).
  useEffect(() => {
    const t = setTimeout(() => recordJourney(path), 400);
    return () => clearTimeout(t);
  }, [path]);

  useTeamReplies(chatId.current, open && msgs.length > 0, waiting, (texts) => {
    setMsgs((m) => [...m, ...texts.map((text) => ({ role: "assistant" as const, text, team: true }))]);
    setOpen(true);
  });

  // Restore an ongoing chat from this visit.
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(CHAT_KEY) || "null") as { id: string; intent: Intent; msgs: Msg[] } | null;
      if (saved?.msgs?.length) {
        chatId.current = saved.id;
        setIntent(saved.intent);
        setMsgs(saved.msgs);
      }
    } catch {}
  }, []);
  useEffect(() => {
    if (!msgs.length) return;
    try {
      sessionStorage.setItem(CHAT_KEY, JSON.stringify({ id: chatId.current, intent, msgs: msgs.slice(-30) }));
    } catch {}
    endRef.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [msgs, intent, busy]);

  // Glide in once per visit, ~6 s after arrival (later on listing/search pages, where people are busy reading).
  useEffect(() => {
    // Someone on a ride page already told us what they want: don't open over the booking form.
    if (SKIP.test(path) || isRidePath(path)) return;
    // Listing pages have their own offer (the ride there), and phones see homes first: she waits for some scrolling.
    if (/^\/listing\//.test(path)) return;
    const phone = matchMedia("(max-width: 767px)").matches;
    try {
      if (sessionStorage.getItem(OPENED_KEY)) return;
    } catch {
      return;
    }
    let tries = 0;
    let t: ReturnType<typeof setTimeout>;
    const attempt = () => {
      // Never on top of Google's sign-in card, another dialog, or while someone is typing in a form.
      const busyPage = (phone && scrollY < 500) || oneTapShowing() || document.querySelector('[role="dialog"]') || document.activeElement?.matches("input, textarea, select");
      if (busyPage && tries++ < 20) {
        t = setTimeout(attempt, 2000);
        return;
      }
      if (busyPage) return;
      try {
        sessionStorage.setItem(OPENED_KEY, "1");
        localStorage.setItem("ss_promo_at", String(Date.now()));
      } catch {}
      setOpen(true);
      track("helper_auto_open", { path });
    };
    t = setTimeout(attempt, /^\/(listing|search|buy\/)/.test(path) ? 12000 : 6000);
    return () => clearTimeout(t);
  }, [path]);

  useEffect(() => {
    const on = () => {
      setOpen((v) => !v);
      track("helper_open", { path, from: "tab" });
    };
    return listenPanel("team:open", on);
  }, [path]);

  if (SKIP.test(path)) return null;

  const { ref, area } = pageContext(path);
  const choice = CHOICES.find((c) => c.id === intent);

  const openWa = (text: string, line: "home" | "rides" | "care", tag: string) => {
    pingWa("team", `Team ${tag}${ref ? ` ${ref}` : ""}`);
    window.open(stayshayWhatsapp(text, { listing: ref, area, line }), "_blank", "noopener");
  };

  const send = async (text: string, pick?: Intent) => {
    const it = pick ?? intent;
    setMsgs((m) => [...m, { role: "user", text }]);
    setBusy(true);
    try {
      const first = !chatId.current;
      const res = await fetch("/api/agent", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          chatId: chatId.current,
          message: text,
          context: { location: getSavedLocation(), listingId: ref ?? null, page: path, ...(first && { intent: it, journey: readJourney() }) },
        }),
      });
      const j = (await res.json().catch(() => ({}))) as { chatId?: string; reply?: string; cards?: Card[]; waiting?: boolean; error?: string; booked?: ChatRide };
      if (j.chatId) chatId.current = j.chatId;
      if (j.booked) setMsgs((m) => [...m, { role: "assistant", text: "", booked: j.booked }]);
      if (j.waiting) {
        // Said once: a person is already talking after that.
        if (!waiting) setMsgs((m) => [...m, { role: "assistant", text: "Your message is with our team. The answer will appear right here." }]);
        setWaiting(true);
        return;
      }
      setWaiting(false);
      if (j.error === "offline") {
        setAiOff(true);
        track("helper_ai_off", { intent: it });
        setMsgs((m) => [...m, { role: "assistant", text: `Our team can take this on WhatsApp right now, or jump straight to the right page below.` }]);
        return;
      }
      const fallback = res.status === 429 ? "You're quick! Give me a few seconds and try again." : `Sorry, I didn't catch that. Our team is on WhatsApp too.`;
      setMsgs((m) => [...m, { role: "assistant", text: j.reply ?? fallback, cards: j.cards ?? [] }]);
    } catch {
      setMsgs((m) => [...m, { role: "assistant", text: `I lost the connection for a second. Our team is on WhatsApp if you prefer.` }]);
    } finally {
      setBusy(false);
    }
  };

  const restart = () => {
    chatId.current = null;
    setIntent(null);
    setMsgs([]);
    setAiOff(false);
    setWaiting(false);
    try {
      sessionStorage.removeItem(CHAT_KEY);
    } catch {}
  };

  // Above the phone tab bar / the listing page's action bar.
  const lift = /^\/(listing|find|buy\/|transfers|car-rental)/.test(path) || !hidesMobileNav(path) ? "bottom-[76px] md:bottom-6" : "bottom-4 md:bottom-6";
  const chatting = msgs.length > 0;

  return (
    // Desktop search shows Patricia in the right rail already.
    <div className={`fixed right-3 z-[60] flex flex-col items-end gap-2 md:right-6 ${lift} ${path.startsWith("/search") && !open ? "lg:hidden" : ""} ${(isRidePath(path) || !hidesMobileNav(path)) && !open ? "max-md:hidden" : ""}`}>
      {open && (
        <div
          role="dialog"
          aria-label="Search or ask"
          className="helper-3d relative flex max-h-[min(720px,calc(100dvh-110px))] w-[440px] max-w-[calc(100vw-24px)] flex-col overflow-hidden rounded-[16px] bg-white shadow-[0_8px_24px_rgb(11_42_31/0.25)]"
        >
          <ChatHead onClose={() => setOpen(false)} onBack={chatting ? restart : undefined} />
          {!chatting ? (
            <div className="overflow-y-auto overscroll-contain px-4 pb-4 pt-4">
              <AskPanel sheet onDone={() => setOpen(false)} onAsk={(q) => (setIntent("rent"), setOpen(true), track("helper_ask", { path }), void send(q, "rent"))} />
              <button
                onClick={() => openWa(helpText(ref ? "view" : "chat", path), "home", "chat")}
                className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-[12px] border border-line-strong bg-white text-[15px] font-bold text-ink transition hover:border-brand"
              >
                <Icon name="whatsapp" size={18} className="text-brand" /> Chat with our team on WhatsApp
              </button>
            </div>
          ) : (
            <>
              <div className="min-h-[260px] flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 py-5" aria-live="polite">
                {msgs.map((m, i) =>
                  m.role === "user" ? (
                    <Mine key={i}>{m.text}</Mine>
                  ) : m.booked ? (
                    <BookedCard key={i} b={m.booked} />
                  ) : (
                    <div key={i}>
                      <Answer team={m.team}><Text text={m.text} /></Answer>
                      {m.cards && m.cards.length > 0 && <Cards cards={m.cards} />}
                    </div>
                  ),
                )}
                {busy && <Typing />}
                {aiOff && choice && (
                  <div className="grid gap-1.5 pt-1">
                    {choice.links.map(([label, href]) => (
                      <a key={href} href={href} onClick={() => track("helper_link", { intent: choice.id, href })} className="flex items-center justify-between rounded-[14px] border border-line bg-white px-3 py-2.5 text-[14px] font-semibold text-ink hover:border-brand">
                        {label} <Icon name="arrow-right" size={14} className="text-muted" />
                      </a>
                    ))}
                  </div>
                )}
                <div ref={endRef} />
              </div>
              {aiOff ? (
                <button onClick={() => choice && openWa(choice.wa, choice.line, choice.id)} className="m-4 flex h-[52px] shrink-0 items-center justify-center gap-2 rounded-[12px] bg-whatsapp text-[16px] font-bold text-white">
                  <Icon name="whatsapp" size={19} /> Our team on WhatsApp
                </button>
              ) : (
                <ChatInput value={input} onChange={setInput} onSend={(t) => (track("helper_msg", { intent }), void send(t))} busy={busy} />
              )}
              {!me && (
                <a href={`/api/auth/google?soft=1&next=${encodeURIComponent(path)}`} onClick={() => track("helper_google", {})} className="-mt-1 flex h-11 shrink-0 items-center justify-center text-[14px] text-ink-2 hover:underline">
                  Save this chat with Google
                </a>
              )}
            </>
          )}
        </div>
      )}

      {!open && (
        <button
          onClick={() => {
            setOpen(true);
            track("helper_open", { path });
          }}
          aria-label="Search or ask for a home, ride or care"
          aria-expanded={open}
          className="team-bubble flex h-[58px] items-center gap-3 rounded-full bg-brand-deep p-1.5 text-white shadow-[0_14px_36px_rgb(9_44_34/0.35)] transition hover:-translate-y-0.5 md:pr-6"
        >
          <span className="grid size-[46px] shrink-0 place-items-center rounded-full bg-lime text-brand-deep">
            <Icon name="sparkle" size={22} className="ask-spark" />
          </span>
          <span className="hidden text-left leading-tight md:block">
            <span className="block text-[15px] font-bold">{chatting ? "Back to your chat" : "Ask or search"}</span>
            <span className="block text-[13px] text-white/80">Homes, rides, care</span>
          </span>
        </button>
      )}
    </div>
  );
}
