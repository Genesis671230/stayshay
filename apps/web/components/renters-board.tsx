"use client";

import Link from "next/link";
import { useState } from "react";
import { AREAS, AREA_BY_SLUG, TYPE_LABEL, type ListingType } from "@stayshay/core/src/client.ts";
import type { PublicBoardPost } from "@/lib/board";
import { trackLead } from "./analytics";
import { PhoneField } from "./phone-field";
import { aed } from "./ui";

const field = "h-12 w-full rounded-[12px] border border-line bg-white px-3.5 text-[16px] text-ink outline-none focus:border-brand focus:ring-4 focus:ring-brand/10";
const main = "inline-flex h-12 items-center justify-center rounded-[12px] bg-brand px-6 text-[16px] font-bold text-white disabled:opacity-60";
const plain = "inline-flex h-11 items-center text-[15px] font-semibold text-ink underline underline-offset-4";
const inWeek = () => new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 10);
const day = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "Asia/Dubai" });
const TYPES = ["bed_space", "partition", "room", "studio"] as ListingType[];
type Mode = { kind: "post" } | { kind: "reply" | "connect"; to: PublicBoardPost };

function Write({ mode, area, onClose }: { mode: Mode; area?: string; onClose: () => void }) {
  const [f, setF] = useState({ text: "", type: "room", areaSlug: area ?? "", budget: "", moveIn: inWeek(), household: "any", name: "", phone: "", website: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<number | null>(null);
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((x) => ({ ...x, [k]: e.target.value }));
  const err = (k: string) => errors[k] && <span className="mt-1 block text-[14px] text-warn">{errors[k]}</span>;
  const who = mode.kind === "post" ? "" : mode.to.name;

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const r = await fetch("/api/board", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...f, kind: mode.kind, parentId: mode.kind === "post" ? undefined : mode.to.id }) }).catch(() => null);
    const j = (await r?.json().catch(() => null)) as { ok?: boolean; others?: number; errors?: Record<string, string> } | null;
    setBusy(false);
    if (!j?.ok) return setErrors(j?.errors ?? { form: "Couldn’t send. Please try again." });
    if (mode.kind === "post") trackLead("board_post", { area: f.areaSlug });
    setDone(j.others ?? 0);
  };

  if (done !== null)
    return (
      <div role="status" className="rounded-[16px] bg-mint p-5 text-ink">
        <p className="text-[18px] font-bold">{mode.kind === "connect" ? `We’ll ask ${who}` : "Thank you, we got it"}</p>
        <p className="mt-1 text-[16px]">
          {mode.kind === "connect"
            ? `If ${who} says yes, we introduce you both on WhatsApp.`
            : mode.kind === "reply"
              ? "Your answer shows here once our team has read it."
              : `Your message shows here once our team has read it.${done ? ` ${done} ${done === 1 ? "other person wants" : "other people want"} ${AREA_BY_SLUG.get(f.areaSlug)?.name} too.` : ""} We also look for a home that fits and message you on WhatsApp.`}
        </p>
        <button type="button" onClick={onClose} className={`${plain} mt-2`}>Close</button>
      </div>
    );
  return (
    <form onSubmit={send} className="grid gap-4 rounded-[16px] border border-line bg-white p-5" noValidate>
      <label>
        <span className="mb-1.5 block text-[15px] font-semibold text-ink">{mode.kind === "post" ? "What are you looking for?" : mode.kind === "reply" ? `Your answer to ${who}` : `Say hello to ${who} (optional)`}</span>
        <textarea autoFocus maxLength={400} rows={3} value={f.text} onChange={set("text")} placeholder={mode.kind === "post" ? "I work near BurJuman and want a quiet room. Happy to share a 2 bedroom with someone." : ""} className={`${field} h-auto py-3`} />
        {err("text")}
      </label>
      {mode.kind === "post" && (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
          <label className="col-span-2 md:col-span-1"><span className="mb-1.5 block text-[14px] text-ink-2">Area</span>
            <select value={f.areaSlug} onChange={set("areaSlug")} className={field}><option value="">Pick one</option>{[...AREAS].sort((a, b) => a.name.localeCompare(b.name)).map((a) => <option key={a.slug} value={a.slug}>{a.name}</option>)}</select>{err("areaSlug")}{err("areaSlugs")}
          </label>
          <label><span className="mb-1.5 block text-[14px] text-ink-2">Home</span><select value={f.type} onChange={set("type")} className={field}>{TYPES.map((t) => <option key={t} value={t}>{TYPE_LABEL[t]}</option>)}</select></label>
          <label><span className="mb-1.5 block text-[14px] text-ink-2">Most you’d pay</span><input inputMode="numeric" placeholder="AED" value={f.budget} onChange={(e) => setF((x) => ({ ...x, budget: e.target.value.replace(/\D/g, "") }))} className={field} />{err("budget")}</label>
          <label><span className="mb-1.5 block text-[14px] text-ink-2">Move-in</span><input type="date" value={f.moveIn} onChange={set("moveIn")} className={field} />{err("moveIn")}</label>
          <label><span className="mb-1.5 block text-[14px] text-ink-2">For</span><select value={f.household} onChange={set("household")} className={field}><option value="any">Anyone</option><option value="male">A man</option><option value="female">A lady</option><option value="couple">A couple</option></select></label>
        </div>
      )}
      <div className="grid gap-3 md:grid-cols-2">
        <label><span className="mb-1.5 block text-[14px] text-ink-2">Name</span><input autoComplete="name" value={f.name} onChange={set("name")} className={field} />{err("name")}</label>
        <div><span className="mb-1.5 block text-[14px] text-ink-2">WhatsApp</span><PhoneField value={f.phone} onChange={(phone) => setF((x) => ({ ...x, phone }))} invalid={!!errors.phone} />{err("phone")}</div>
      </div>
      <input tabIndex={-1} aria-hidden autoComplete="off" value={f.website} onChange={set("website")} className="hidden" name="website" />
      <p className="text-[14px] text-ink-2">Only your first name and message are shown. Your number stays with our team.</p>
      {err("form")}
      <div className="flex items-center gap-5"><button disabled={busy} className={main}>{busy ? "Sending" : mode.kind === "connect" ? "Ask to be introduced" : "Send"}</button><button type="button" onClick={onClose} className={plain}>Cancel</button></div>
    </form>
  );
}

/** Renters write to each other here; owners read it too, and answer with a home. */
export function RentersBoard({ posts, area }: { posts: PublicBoardPost[]; area?: string }) {
  const [mode, setMode] = useState<Mode | null>(null);
  const open = (m: Mode) => setMode(m);
  return (
    <section id="board" className="mt-8 scroll-mt-24" data-track-section="renters_board">
      {mode?.kind === "post" ? (
        <Write mode={mode} area={area} onClose={() => setMode(null)} />
      ) : (
        <div className="flex flex-col gap-4 rounded-[16px] bg-mint p-5 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-[20px] font-bold text-ink">Looking for a home too?</h2>
            <p className="mt-1 text-[16px] text-ink-2">Write what you need. Meet people searching in the same area, and let owners come to you.</p>
          </div>
          <button type="button" onClick={() => open({ kind: "post" })} className={`${main} shrink-0`}>Write a message</button>
        </div>
      )}
      {!!posts.length && (
        <ul className="mt-4 grid gap-3 md:grid-cols-2 md:gap-4">
          {posts.map((p) => {
            const mine = mode && mode.kind !== "post" && mode.to.id === p.id ? mode : null;
            return (
              <li key={p.id} className="rounded-[16px] border border-line bg-white p-5">
                <p className="text-[15px] text-ink-2"><b className="text-ink">{p.name}</b>, {day(p.createdAt)}</p>
                <p className="mt-2 whitespace-pre-line break-words text-[17px] leading-snug text-ink">{p.text}</p>
                <p className="mt-2 text-[15px] text-ink-2">{[p.type && TYPE_LABEL[p.type], AREA_BY_SLUG.get(p.areaSlug)?.name, p.budget && `up to ${aed(p.budget)}`].filter(Boolean).join(", ")}</p>
                {!!p.replies.length && (
                  <ul className="mt-4 space-y-3 border-t border-line pt-4">
                    {p.replies.map((r) => <li key={r.id} className="break-words text-[15px] text-ink"><b>{r.name}</b> {r.text}</li>)}
                  </ul>
                )}
                {mine ? (
                  <div className="mt-4"><Write key={mine.kind} mode={mine} onClose={() => setMode(null)} /></div>
                ) : (
                  <div className="mt-3 flex flex-wrap items-center gap-x-5">
                    <button type="button" onClick={() => open({ kind: "connect", to: p })} className={plain}>Search together</button>
                    <button type="button" onClick={() => open({ kind: "reply", to: p })} className={plain}>Answer</button>
                    <Link href={`/list?for=home&type=${p.type ?? "room"}&area=${p.areaSlug}`} rel="nofollow" className={plain}>I have a home</Link>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
