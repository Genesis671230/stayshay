"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Agency } from "@/lib/agency-data";

type Row = Agency & { link: string; homes_live: number; homes_wait: number };
const input = "h-11 min-w-0 rounded-[10px] border border-border bg-background px-3 text-[14px]";
const btn = "h-10 rounded-[10px] px-3.5 text-[13.5px] font-semibold ring-1 ring-border disabled:opacity-50";

export function AdminAgencies({ rows }: { rows: Row[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const call = async (body: Record<string, unknown>) => {
    setBusy(true);
    setMsg("");
    const r = await fetch("/api/admin/agencies", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
    const j = (await r?.json().catch(() => null)) as { ok?: boolean; error?: string; result?: string } | null;
    setBusy(false);
    setMsg(j?.ok ? (j.result ?? "Saved") : (j?.error ?? "Not saved"));
    router.refresh();
    return !!j?.ok;
  };
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[22px] font-bold">Agencies</h1>
        <p className="mt-1 text-[13.5px] text-muted-foreground">XML files are read every 15 minutes. Without a file, send the agency its private link: it marks homes free or taken and changes prices. New homes always wait for you in Listings.</p>
      </div>
      <form className="grid gap-2 rounded-xl p-4 ring-1 ring-border md:grid-cols-5" onSubmit={async (e) => { e.preventDefault(); const form = e.currentTarget; if (await call({ action: "add", ...Object.fromEntries(new FormData(form)) })) form.reset(); }}>
        <input name="name" required placeholder="Agency name" aria-label="Agency name" className={input} />
        <input name="phone" required placeholder="WhatsApp number" aria-label="WhatsApp number" className={input} />
        <input name="deal" placeholder="Our share, e.g. 30% of fee" aria-label="Our share" className={input} />
        <input name="feedUrl" placeholder="XML link (optional)" aria-label="XML link" className={input} />
        <button disabled={busy} className="h-11 rounded-[10px] bg-foreground text-[14px] font-bold text-background disabled:opacity-50">Add agency</button>
      </form>
      {msg && <p role="status" className="text-[14px] font-semibold">{msg}</p>}
      {rows.length === 0 && <p className="text-[14px] text-muted-foreground">No agencies yet.</p>}
      <ul className="space-y-3">
        {rows.map((a) => (
          <li key={a.id} className="rounded-xl p-4 ring-1 ring-border">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-[16px] font-bold">{a.name} <span className="text-[13px] font-medium text-muted-foreground">{a.status === "live" ? "Live" : a.status === "pending" ? "Waiting for you" : "Paused"}</span></p>
              <p className="text-[13.5px]">{a.homes_live} live · {a.homes_wait} to check</p>
            </div>
            <p className="mt-1 text-[13.5px] text-muted-foreground">{a.contact} · +{a.phone.replace(/\D/g, "")}{a.areas ? ` · ${a.areas}` : ""}{a.homes ? ` · says ${a.homes} homes` : ""}</p>
            {a.lastSyncAt && <p className={`mt-1 text-[13px] ${a.lastOk === false ? "font-semibold text-destructive" : "text-muted-foreground"}`}>{new Date(a.lastSyncAt).toLocaleString("en-GB", { timeZone: "Asia/Dubai", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}: {a.lastResult}</p>}
            <form className="mt-3 grid gap-2 md:grid-cols-[1fr_2fr_auto]" onSubmit={(e) => { e.preventDefault(); void call({ id: a.id, ...Object.fromEntries(new FormData(e.currentTarget)) }); }}>
              <input name="deal" defaultValue={a.deal ?? ""} placeholder="Our share" aria-label="Our share" className={input} />
              <input name="feedUrl" defaultValue={a.feedUrl ?? ""} placeholder="XML link" aria-label="XML link" className={input} />
              <button disabled={busy} className={btn}>Save</button>
            </form>
            <div className="mt-2 flex flex-wrap gap-2">
              {a.status !== "live" ? <button disabled={busy} onClick={() => call({ id: a.id, status: "live" })} className={btn}>Say yes, go live</button> : <button disabled={busy} onClick={() => call({ id: a.id, status: "paused" })} className={btn}>Pause</button>}
              {a.status === "live" && a.feedUrl && <button disabled={busy} onClick={() => call({ id: a.id, action: "sync" })} className={btn}>{busy ? "Reading…" : "Read file now"}</button>}
              {a.status === "live" && <button onClick={() => navigator.clipboard.writeText(a.link).then(() => setMsg(`Private link for ${a.name} copied`))} className={btn}>Copy private link</button>}
              {a.status === "live" && <a href={`https://wa.me/${a.phone.replace(/\D/g, "")}?text=${encodeURIComponent(`Hello ${a.contact}, this is your private Stayshay link. Tap Free or Taken, or change the rent, and renters see it at once: ${a.link}`)}`} target="_blank" rel="noopener noreferrer" className={`${btn} inline-flex items-center`}>Send link on WhatsApp</a>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
