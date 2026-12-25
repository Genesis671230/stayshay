"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Check, X } from "lucide-react";
import { Shay } from "./shay";
import { track } from "./analytics";

/**
 * "Shay's deal alerts": one field (WhatsApp or email) so visitors who leave without messaging still become a
 * lead. Most traffic now comes from ChatGPT and lands on one page, so AI visitors see it sooner (12s or their
 * second page); everyone else after 35s, their third page, or when the mouse heads for the tab bar.
 * Never shown to people who already signed up, and it stays away for 3 days after a close.
 * Also remembers where the visitor first came from (ss_src cookie) so every lead in admin/Telegram says it.
 */
// Never over a decision (listing, reserve, booking) or where a request form is already on the page.
const SKIP = /^\/(admin|login|account|manager|list|listing|reserve|flights|rides|ride-status|transfers|airport-pickup|car-lift|car-service|car-rental|wallet|messages|win|stayfit|find|still-available)/;
const AI = /chatgpt|openai|perplexity|gemini|claude|copilot|bing/;
const WANTS = ["Bed space", "Partition", "Room", "Studio", "1BHK+"] as const;
const FROM_PATH: [RegExp, (typeof WANTS)[number]][] = [
  [/bed-space/, "Bed space"],
  [/partition/, "Partition"],
  [/\/rooms|room/, "Room"],
  [/studio/, "Studio"],
  [/1bhk|2bhk|apartment|family/, "1BHK+"],
];
const DAY = 86_400_000;

/** Remember the ad click for 60 days, so a ride booked later still says which campaign and keyword paid for it. */
function rememberAd() {
  try {
    const q = new URLSearchParams(location.search);
    const gclid = q.get("gclid") || q.get("gbraid") || q.get("wbraid") || "";
    const campaign = q.get("utm_campaign") || "";
    if (!gclid && !campaign) return;
    const v = new URLSearchParams({ gclid: gclid.slice(0, 200), source: (q.get("utm_source") || "google").slice(0, 40), campaign: campaign.slice(0, 80), term: (q.get("utm_term") || "").slice(0, 80), landing: location.pathname.slice(0, 120) });
    document.cookie = `ss_ad=${encodeURIComponent(v.toString())}; path=/; max-age=${60 * DAY / 1000}; samesite=lax${location.protocol === "https:" ? "; secure" : ""}`;
  } catch {}
}

function firstSource(): string {
  try {
    const m = document.cookie.match(/(?:^|; )ss_src=([^;]+)/);
    if (m) return m[1];
    const q = new URLSearchParams(location.search);
    let src = q.get("utm_source") || "";
    if (!src && document.referrer) {
      const h = new URL(document.referrer).hostname.replace(/^www\./, "");
      src = h.endsWith("stayshay.com") ? "" : /chatgpt|openai/.test(h) ? "chatgpt" : h.split(".").slice(-2, -1)[0] === "google" ? "google" : h;
    }
    src = (src || "direct").toLowerCase().replace(/[^a-z0-9.\-:]/g, "").slice(0, 40) || "direct";
    document.cookie = `ss_src=${src}; path=/; max-age=${60 * DAY / 1000}; samesite=lax${location.protocol === "https:" ? "; secure" : ""}`;
    return src;
  } catch {
    return "direct";
  }
}

function areaFromPath(p: string): string {
  const m = p.match(/^\/(?:rent\/[^/]+|areas|neighbourhoods|metro)\/([a-z0-9-]+)/);
  if (!m || /^(ladies|couples|all-inclusive|men|cheap)/.test(m[1])) return "";
  return m[1].replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function DealAlerts() {
  const path = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  const [mode, setMode] = useState<"wa" | "email">("wa");
  const [value, setValue] = useState("");
  const [want, setWant] = useState<string>("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const src = useRef("direct");
  const views = useRef(0);

  // Source + page counting + timed trigger
  useEffect(() => {
    src.current = firstSource();
  }, []);
  useEffect(() => {
    if (SKIP.test(path)) return;
    let blocked = false;
    try {
      // The year-end offer popup goes first; wait 10 minutes after it before asking for alerts.
      blocked = !!localStorage.getItem("ss_da_done") || Date.now() - Number(localStorage.getItem("ss_da_closed") || 0) < 3 * DAY || Date.now() - Number(localStorage.getItem("ss_promo_at") || 0) < 10 * 60_000;
      views.current = Number(sessionStorage.getItem("ss_da_pv") || 0) + 1;
      sessionStorage.setItem("ss_da_pv", String(views.current));
    } catch {}
    if (blocked) return;
    const fromAi = AI.test(src.current);
    setWant((w) => w || FROM_PATH.find(([re]) => re.test(path))?.[1] || "");
    const show = (why: string) => {
      // Never on top of another card (Patricia's helper chat, sign-in, offers).
      if (document.querySelector('#match, form[data-lead], [role="dialog"]')) return;
      try {
        if (Date.now() - Number(localStorage.getItem("ss_promo_at") || 0) < 10 * 60_000) return;
      } catch {}
      setOpen((o) => {
        if (!o) track("deal_alert_shown", { why, src: src.current });
        return true;
      });
    };
    if (views.current >= (fromAi ? 2 : 3)) {
      const t = setTimeout(() => show("pages"), 9000);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => show("time"), fromAi ? 20_000 : 45_000);
    const exit = (e: MouseEvent) => {
      if (e.clientY <= 0) show("exit");
    };
    document.addEventListener("mouseout", exit);
    return () => {
      clearTimeout(t);
      document.removeEventListener("mouseout", exit);
    };
  }, [path]);

  const close = () => {
    setOpen(false);
    try {
      if (!done) localStorage.setItem("ss_da_closed", String(Date.now()));
    } catch {}
    track("deal_alert_closed", { src: src.current });
  };

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErr("");
    const v = value.trim();
    if (mode === "wa" && v.replace(/\D/g, "").length < 9) return setErr("Enter your WhatsApp number, e.g. 50 123 4567");
    if (mode === "email" && !/^\S+@\S+\.\S+$/.test(v)) return setErr("Enter a valid email");
    setBusy(true);
    const phone = mode === "wa" ? (v.startsWith("+") || v.replace(/\D/g, "").startsWith("971") ? v : `+971${v.replace(/^0/, "")}`) : "";
    const website = (new FormData(e.currentTarget).get("website") as string) || "";
    try {
      const r = await fetch("/api/capture", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ phone, email: mode === "email" ? v : "", want, area: areaFromPath(path), page: path, src: src.current, website }),
      });
      if (!r.ok) throw new Error(String(r.status));
      setDone(true);
      try {
        localStorage.setItem("ss_da_done", "1");
      } catch {}
      track("generate_lead", { method: "deal_alert", src: src.current });
    } catch {
      setErr("Couldn’t save that. Try again, or message us on WhatsApp.");
    } finally {
      setBusy(false);
    }
  }

  if (!open) return null;
  const fromAi = AI.test(src.current);
  const area = areaFromPath(path);
  return (
    <div role="dialog" aria-label="Shay’s deal alerts" className="fixed inset-x-3 bottom-[84px] z-[60] mx-auto max-w-[400px] md:inset-x-auto md:bottom-5 md:right-5">
      <div className="ai-pop relative overflow-hidden rounded-[22px] bg-white p-4 shadow-[0_24px_60px_-18px_rgb(9_44_34/0.45)] ring-1 ring-black/5">
        <button onClick={close} aria-label="Close" className="absolute right-2.5 top-2.5 grid size-8 place-items-center rounded-full text-muted hover:bg-black/5">
          <X className="size-4" />
        </button>
        {done ? (
          <div className="flex items-start gap-3 pr-6">
            <Shay size={44} mood="happy" glow={false} />
            <div>
              <p className="text-[15px] font-bold text-ink">You’re on the list</p>
              <p className="mt-1 text-[13px] leading-snug text-muted">Shay will send you the best-priced {want ? want.toLowerCase() : "places"}{area ? ` in ${area}` : ""} as they come in.</p>
              <Link href="/deals" onClick={() => setOpen(false)} className="mt-2.5 inline-flex h-9 items-center rounded-full bg-[#158256] px-4 text-[13px] font-bold text-white">
                See today’s deals
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={submit}>
            <div className="flex items-start gap-3 pr-6">
              <Shay size={44} mood="happy" glow={false} />
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#158256]">{fromAi ? "Live prices ChatGPT can’t see" : "Shay’s deal alerts"}</p>
                <p className="mt-0.5 text-[16px] font-bold leading-tight text-ink">Get below-market places{area ? ` in ${area}` : ""} before they’re gone</p>
              </div>
            </div>
            <ul className="mt-3 space-y-1 text-[12.5px] text-ink/80">
              {["Only places priced under the going rate for the area", "New listings the day they go live, on WhatsApp", "Free. Stop any time"].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <Check className="size-3.5 shrink-0 text-[#158256]" /> {t}
                </li>
              ))}
            </ul>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {WANTS.map((w) => (
                <button type="button" key={w} onClick={() => setWant(w)} className={`h-8 rounded-full px-3 text-[12.5px] font-semibold ring-1 ${want === w ? "bg-ink text-white ring-ink" : "bg-white text-ink ring-line hover:ring-ink/40"}`}>
                  {w}
                </button>
              ))}
            </div>
            <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
            <div className="mt-3 flex gap-2">
              <label className="flex h-12 min-w-0 flex-1 items-center rounded-[12px] border border-line-strong bg-white px-3 focus-within:border-ink">
                {mode === "wa" && <span className="mr-1.5 text-[15px] font-semibold text-muted">+971</span>}
                <input
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  type={mode === "wa" ? "tel" : "email"}
                  inputMode={mode === "wa" ? "tel" : "email"}
                  autoComplete={mode === "wa" ? "tel-national" : "email"}
                  placeholder={mode === "wa" ? "50 123 4567" : "you@email.com"}
                  className="min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-muted/70"
                  aria-label={mode === "wa" ? "WhatsApp number" : "Email"}
                />
              </label>
              <button disabled={busy} className="h-12 shrink-0 rounded-[12px] bg-[#158256] px-4 text-[14px] font-bold text-white disabled:opacity-60">
                {busy ? "…" : "Send me deals"}
              </button>
            </div>
            {err && <p className="mt-1.5 text-[12px] font-medium text-red-600">{err}</p>}
            <button type="button" onClick={() => (setMode(mode === "wa" ? "email" : "wa"), setValue(""), setErr(""))} className="mt-2 text-[12px] font-semibold text-muted underline underline-offset-2">
              {mode === "wa" ? "Use email instead" : "Use WhatsApp instead"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
