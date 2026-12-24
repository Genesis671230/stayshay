"use client";

import Image from "next/image";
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
import { HELPER } from "@/lib/helper";
import { listenPanel, openRide } from "@/lib/shay-bus";

const SKIP = /^\/(admin|login|manager|list|swipe|messages|reserve|still-available|account|wallet|signup)\b/;
const OPENED_KEY = "ss_help_auto"; // auto-opened once this visit
const CHAT_KEY = "ss_help_chat";
const JOURNEY_KEY = "ss_journey";

type Intent = "buy" | "rent" | "ride" | "care";
type Msg = { role: "user" | "assistant"; text: string; cards?: Card[] };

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

/** What each choice means: the opening line sent to Shay, the WhatsApp line, and pages for when the AI is off. */
const CHOICES: { id: Intent; label: string; hint: string; icon: IconName; ask: string; wa: string; line: "home" | "rides" | "care"; links: [string, string][] }[] = [
  {
    id: "ride",
    label: "Ride",
    hint: "Price in seconds",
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
    wa: `Hi ${HELPER.name}, I want to rent. Type: … Area: … Budget: … Move-in: …`,
    line: "home",
    links: [["Search all places", "/search"], ["This week's deals", "/deals"], ["Find it for me in 24h", "/move-in"]],
  },
  {
    id: "buy",
    label: "Buy",
    hint: "Off-plan & ready homes",
    icon: "home",
    ask: "I want to buy a home in Dubai.",
    wa: `Hi ${HELPER.name}, I want to buy a home. Budget: … Bedrooms: … Area: … Cash / mortgage / payment plan: …`,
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
 * Patricia's helper (Dec 21, founder): a few seconds in, her card glides up once per visit and asks
 * "What would you like help with?" — Buy · Rent · Ride · Care. A tap starts a chat with Shay (Claude, the AI on her
 * team), who already knows the pages this visitor looked at. WhatsApp with the real Patricia is always one tap away.
 * When the AI is off, each choice falls back to the right pages and a pre-written WhatsApp message.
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
  const endRef = useRef<HTMLDivElement>(null);

  // Remember pages (title is set a moment after navigation).
  useEffect(() => {
    const t = setTimeout(() => recordJourney(path), 400);
    return () => clearTimeout(t);
  }, [path]);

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
    pingWa("team", `${HELPER.name} ${tag}${ref ? ` ${ref}` : ""}`);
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
      const j = (await res.json().catch(() => ({}))) as { chatId?: string; reply?: string; cards?: Card[]; error?: string };
      if (j.chatId) chatId.current = j.chatId;
      if (j.error === "unavailable" || j.error === "offline") {
        setAiOff(true);
        track("helper_ai_off", { intent: it });
        setMsgs((m) => [...m, { role: "assistant", text: `${HELPER.name} can take this on WhatsApp right now, or jump straight to the right page below.` }]);
        return;
      }
      const fallback = res.status === 429 ? "You're quick! Give me a few seconds and try again." : `Sorry, I didn't catch that. ${HELPER.name} is on WhatsApp too.`;
      setMsgs((m) => [...m, { role: "assistant", text: j.reply ?? fallback, cards: j.cards ?? [] }]);
    } catch {
      setMsgs((m) => [...m, { role: "assistant", text: `I lost the connection for a second. ${HELPER.name} is on WhatsApp if you prefer.` }]);
    } finally {
      setBusy(false);
    }
  };

  const pick = (c: (typeof CHOICES)[number]) => {
    setIntent(c.id);
    track("helper_intent", { intent: c.id, path });
    // Rides are Shay's: two places and a price, no chat needed.
    if (c.id === "ride") {
      setOpen(false);
      setIntent(null);
      return openRide({ src: "patricia" });
    }
    void send(c.ask, c.id);
  };

  const restart = () => {
    chatId.current = null;
    setIntent(null);
    setMsgs([]);
    setAiOff(false);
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
          aria-label={`Help from ${HELPER.name}`}
          className="helper-3d relative flex max-h-[min(640px,calc(100dvh-120px))] w-[360px] max-w-[calc(100vw-24px)] flex-col rounded-[26px] bg-white shadow-[0_28px_70px_rgb(9_44_34/0.28)] ring-1 ring-line"
        >
          <div className={`relative flex shrink-0 items-center gap-3 rounded-t-[26px] bg-brand text-white ${chatting ? "px-4 py-3.5" : "min-h-[104px] py-4 pl-[136px] pr-4"}`}>
            <span className={chatting ? "relative size-12 shrink-0" : "helper-face absolute -top-9 left-4 h-[124px] w-[104px]"}>
              <Image src={HELPER.photo} alt={HELPER.name} fill sizes="104px" className={`object-cover ring-[3px] ring-white ${chatting ? "rounded-full" : "rounded-[24px]"}`} />
              <span className="absolute bottom-0 right-0 size-3.5 rounded-full bg-[#25D366] ring-2 ring-[#1a5f45]" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[15.5px] font-bold">
                Hi, I’m {HELPER.name} <span className="team-wave inline-block">👋</span>
              </span>
              <span className="block text-[13px] text-white/80">{chatting ? "Shay, our AI, answers instantly · I’m on WhatsApp" : `${HELPER.role} · online now`}</span>
            </span>
            {chatting && (
              <button onClick={restart} aria-label="Start over" className="grid size-8 place-items-center rounded-full bg-white/15 text-[13px] font-bold hover:bg-white/25">
                <Icon name="chevron-left" size={15} />
              </button>
            )}
            <button onClick={() => setOpen(false)} aria-label="Close" className="grid size-8 place-items-center rounded-full bg-white/15 hover:bg-white/25">
              <Icon name="close" size={14} />
            </button>
          </div>

          {!chatting ? (
            <div className="overflow-y-auto rounded-b-[26px]">
              <p className="px-4 pt-7 text-[19px] font-bold leading-snug text-ink">What would you like help with?</p>
              <p className="px-4 pt-0.5 text-[13px] text-muted">{ref ? `Or ask me anything about ${ref}.` : "Pick one, I’ll take it from there."}</p>
              <div className="helper-deck grid grid-cols-2 gap-2 p-3">
                {CHOICES.map((c, i) => (
                  <button
                    key={c.id}
                    onClick={() => pick(c)}
                    style={{ animationDelay: `${260 + i * 80}ms` }}
                    className="helper-tile group flex flex-col items-start gap-2 rounded-[18px] border border-line p-3 text-left transition hover:-translate-y-0.5 hover:border-brand hover:bg-[#f2faf5] hover:shadow-[0_10px_24px_-14px_rgb(18_61_46/0.5)]"
                  >
                    <span className="grid size-10 place-items-center rounded-full bg-mint text-brand transition group-hover:bg-brand group-hover:text-white">
                      <Icon name={c.icon} size={19} />
                    </span>
                    <span>
                      <span className="block text-[15px] font-bold text-ink">{c.label}</span>
                      <span className="block text-[13px] leading-tight text-muted">{c.hint}</span>
                    </span>
                  </button>
                ))}
              </div>
              <div className="px-3 pb-3">
                <button
                  onClick={() => openWa(helpText(ref ? "view" : "chat", path), "home", "chat")}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#25D366] text-[14.5px] font-bold text-white shadow-[0_10px_24px_-10px_rgb(37_211_102/0.9)] hover:brightness-105"
                >
                  <Icon name="whatsapp" size={17} /> Chat with {HELPER.name} on WhatsApp
                </button>
                <p className="mt-2 text-center text-[13px] text-muted">Free · never pay before viewing</p>
              </div>
            </div>
          ) : (
            <>
              <div className="min-h-[180px] flex-1 space-y-2.5 overflow-y-auto bg-[#f7faf8] px-3 py-3" aria-live="polite">
                {msgs.map((m, i) =>
                  m.role === "user" ? (
                    <p key={i} className="helper-msg ml-auto w-fit max-w-[85%] rounded-[18px] rounded-br-[6px] bg-brand px-3.5 py-2 text-[14px] text-white">
                      {m.text}
                    </p>
                  ) : (
                    <div key={i} className="helper-msg max-w-[92%]">
                      <p className="w-fit whitespace-pre-line rounded-[18px] rounded-bl-[6px] bg-white px-3.5 py-2 text-[14px] leading-snug text-ink ring-1 ring-line">
                        <Text text={m.text} />
                      </p>
                      {m.cards && m.cards.length > 0 && <Cards cards={m.cards} />}
                    </div>
                  ),
                )}
                {busy && (
                  <p className="flex w-fit gap-1 rounded-[18px] rounded-bl-[6px] bg-white px-3.5 py-3 ring-1 ring-line" aria-label="Typing">
                    {[0, 1, 2].map((d) => (
                      <span key={d} className="size-1.5 rounded-full bg-muted" style={{ animation: `shay-dot 1.2s ${d * 0.15}s infinite` }} />
                    ))}
                  </p>
                )}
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
              <div className="shrink-0 rounded-b-[26px] border-t border-line bg-white p-2.5">
                {!aiOff && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const t = input.trim();
                      if (!t || busy) return;
                      setInput("");
                      track("helper_msg", { intent });
                      void send(t);
                    }}
                    className="flex items-center gap-2"
                  >
                    <input
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Type your answer…"
                      aria-label="Message"
                      className="h-11 min-w-0 flex-1 rounded-full border border-line bg-surface px-4 text-[14.5px] outline-none focus:border-brand"
                      maxLength={1000}
                    />
                    <button type="submit" disabled={busy || !input.trim()} aria-label="Send" className="grid size-11 shrink-0 place-items-center rounded-full bg-brand text-white disabled:opacity-40">
                      <Icon name="arrow-right" size={17} />
                    </button>
                  </form>
                )}
                <div className="mt-2 flex items-center justify-between gap-2 px-1 text-[13px]">
                  <button onClick={() => choice && openWa(choice.wa, choice.line, choice.id)} className="flex items-center gap-1.5 font-semibold text-[#128C4A] hover:underline">
                    <Icon name="whatsapp" size={14} /> {choice?.line === "rides" ? "Rides team" : choice?.line === "care" ? "Care team" : HELPER.name} on WhatsApp
                  </button>
                  {!me && (
                    <a href={`/api/auth/google?soft=1&next=${encodeURIComponent(path)}`} onClick={() => track("helper_google", {})} className="text-muted hover:text-ink hover:underline">
                      Save this chat · Google
                    </a>
                  )}
                </div>
              </div>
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
          aria-label={`Help from ${HELPER.name} of the Stayshay team`}
          aria-expanded={open}
          className="team-bubble group flex h-[62px] items-center gap-2.5 rounded-full bg-white py-1.5 pl-1.5 pr-1.5 shadow-[0_14px_36px_rgb(9_44_34/0.28)] ring-1 ring-line transition hover:-translate-y-0.5 md:pr-5"
        >
          <span className="relative size-[50px] shrink-0">
            <Image src={HELPER.photo} alt="" fill sizes="50px" className="rounded-full object-cover" priority={false} />
            <span className="absolute bottom-0 right-0 size-3.5 rounded-full bg-[#25D366] ring-2 ring-white" aria-hidden />
            <span className="team-wave absolute -left-1.5 -top-1.5 grid size-6 place-items-center rounded-full bg-white text-[14px] shadow-md" aria-hidden>
              👋
            </span>
          </span>
          <span className="hidden text-left leading-tight md:block">
            <span className="block text-[14px] font-bold text-ink">{chatting ? "Back to chat" : "Need help?"}</span>
            <span className="flex items-center gap-1 text-[13px] text-ink-2">
              <Icon name="chat" size={12} className="text-brand" /> {HELPER.name} · online
            </span>
          </span>
        </button>
      )}
    </div>
  );
}
