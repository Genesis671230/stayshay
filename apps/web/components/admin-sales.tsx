"use client";
/* eslint-disable @next/next/no-img-element -- partner photos are hot-linked */

import Link from "next/link";
import { useMemo, useState } from "react";
import { ExternalLink, Eye, Flame, Lock, Mail, MessageCircle, Phone, Search } from "lucide-react";
import type { SaleAdmin, SaleItem, SaleStats } from "@/lib/sales";
import { aed } from "@/lib/sales-format";

type Lead = { id: string; createdAt: string; name: string; phone: string; itemId: string; status: string; src: string | null };
const Z: SaleStats = { views: 0, whatsapp: 0, call: 0, email: 0, costs: 0, leads: 0 };
const wa = (n: string | null) => (n ? `https://wa.me/${n.replace(/\D/g, "")}` : null);
const input = "w-full rounded-[10px] border border-line bg-white px-2.5 py-1.5 text-[13px] outline-none focus:border-fresh";

export function AdminSales({ importedAt, items, admin: initial, stats, leads }: { importedAt: string | null; items: SaleItem[]; admin: Record<string, SaleAdmin>; stats: Record<string, SaleStats>; leads: Lead[] }) {
  const [admin, setAdmin] = useState(initial);
  const [q, setQ] = useState("");
  const [f, setF] = useState<"all" | "public" | "private" | "hot" | "project" | "offplan" | "ready">("all");
  const [open, setOpen] = useState<string | null>(null);
  const [err, setErr] = useState<Record<string, string>>({});

  const save = async (id: string, patch: Partial<SaleAdmin>) => {
    const r = await fetch("/api/admin/sales", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ id, ...patch }) });
    const j = await r.json().catch(() => ({}));
    if (j.ok) {
      setAdmin((a) => ({ ...a, [id]: j.admin }));
      setErr((e) => ({ ...e, [id]: "" }));
    } else setErr((e) => ({ ...e, [id]: j.error || "Could not save" }));
  };

  const totals = useMemo(() => Object.values(stats).reduce((t, s) => ({ views: t.views + s.views, whatsapp: t.whatsapp + s.whatsapp, call: t.call + s.call, email: t.email + s.email, costs: t.costs + s.costs, leads: t.leads + s.leads }), { ...Z }), [stats]);
  const shown = items.filter((x) => {
    const a = admin[x.id];
    if (f === "public" && a?.visibility === "private") return false;
    if (f === "private" && a?.visibility !== "private") return false;
    if (f === "hot" && !a?.hot) return false;
    if (f === "project" && x.kind !== "project") return false;
    if (f === "offplan" && !(x.kind === "unit" && x.status === "offplan")) return false;
    if (f === "ready" && x.status !== "ready") return false;
    const hay = `${x.title} ${x.area} ${x.community} ${x.developer} ${x.agent?.name} ${x.agent?.agency} ${x.id}`.toLowerCase();
    return !q || hay.includes(q.toLowerCase());
  });
  const ctr = totals.views ? Math.round(((totals.whatsapp + totals.call + totals.email + totals.leads) / totals.views) * 1000) / 10 : 0;

  return (
    <div className="mx-auto max-w-[1200px] p-4 md:p-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[26px] font-extrabold tracking-tight text-ink">Homes for sale</h1>
          <p className="text-[13.5px] text-muted">
            {items.length} imported{importedAt ? ` ${new Date(importedAt).toLocaleDateString()}` : ""} · {items.length - Object.values(admin).filter((a) => a.visibility === "private").length} public · agents are private: buyers always reach Stayshay
          </p>
        </div>
        <Link href="/buy" target="_blank" className="inline-flex items-center gap-1.5 rounded-full bg-brand-deep px-4 py-2 text-[13px] font-bold text-white">
          Open /buy <ExternalLink size={14} />
        </Link>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-7">
        {(
          [
            ["Views", totals.views],
            ["WhatsApp", totals.whatsapp],
            ["Calls", totals.call],
            ["Emails", totals.email],
            ["Cost checks", totals.costs],
            ["Form leads", totals.leads],
            ["Contact rate", `${ctr}%`],
          ] as [string, number | string][]
        ).map(([l, v]) => (
          <div key={l} className="rounded-[14px] bg-white p-3 ring-1 ring-line">
            <p className="font-figure text-[22px] font-extrabold text-ink">{v}</p>
            <p className="text-[12px] text-muted">{l}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <label className="relative">
          <Search size={15} className="absolute left-3 top-2.5 text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search title, area, agent…" className="h-9 w-64 rounded-full border border-line bg-white pl-8 pr-3 text-[13px]" />
        </label>
        {(["all", "public", "private", "hot", "project", "offplan", "ready"] as const).map((k) => (
          <button key={k} onClick={() => setF(k)} className={`h-9 rounded-full px-3.5 text-[13px] font-semibold capitalize ${f === k ? "bg-brand-deep text-white" : "bg-white text-ink-2 ring-1 ring-line"}`}>
            {k === "project" ? "Projects" : k === "offplan" ? "Off-plan units" : k}
          </button>
        ))}
      </div>

      <div className="mt-4 space-y-2">
        {shown.map((x) => {
          const a = admin[x.id] ?? { visibility: "public" as const };
          const s = { ...Z, ...stats[x.id] };
          const isOpen = open === x.id;
          const itemLeads = leads.filter((l) => l.itemId === x.id);
          return (
            <div key={x.id} className="rounded-[16px] bg-white ring-1 ring-line">
              <button onClick={() => setOpen(isOpen ? null : x.id)} className="flex w-full items-center gap-3 p-3 text-left">
                <img src={x.photos[0]} alt="" className="h-14 w-20 shrink-0 rounded-[10px] object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-bold text-ink">
                    {a.hot && <Flame size={14} className="mr-1 inline text-[#ff5a36]" />}
                    {x.title}
                  </p>
                  <p className="truncate text-[12.5px] text-muted">
                    #{x.id} · {x.kind === "project" ? "Project" : x.status === "ready" ? "Ready" : "Off-plan"} · {x.area} · {aed(x.price)}
                  </p>
                  <p className="truncate text-[12px] text-ink-2">{x.agent ? `${x.agent.name} · ${x.agent.agency ?? ""}` : x.developer ? `Developer: ${x.developer}` : "No agent"}</p>
                </div>
                <div className="hidden gap-3 text-center text-[11.5px] text-muted sm:flex">
                  <span>
                    <b className="block text-[14px] text-ink">{s.views}</b>views
                  </span>
                  <span>
                    <b className="block text-[14px] text-ink">{s.whatsapp + s.call + s.email}</b>clicks
                  </span>
                  <span>
                    <b className="block text-[14px] text-ink">{s.leads}</b>leads
                  </span>
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11.5px] font-bold ${a.visibility !== "private" ? "bg-mint text-brand" : "bg-surface text-muted"}`}>
                  {a.visibility !== "private" ? "Public" : (
                    <>
                      <Lock size={11} className="mr-0.5 inline" /> Private
                    </>
                  )}
                </span>
              </button>
              {isOpen && (
                <div className="grid gap-4 border-t border-line p-4 md:grid-cols-3">
                  <div className="space-y-1.5 text-[13px]">
                    <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">Forward leads to</p>
                    {x.agent ? (
                      <>
                        <p className="font-bold text-ink">{x.agent.name}</p>
                        <p className="text-ink-2">
                          {x.agent.agency}
                          {x.agent.agencyLicense ? ` · ${x.agent.agencyLicense}` : ""}
                          {x.agent.brn ? ` · BRN ${x.agent.brn}` : ""}
                        </p>
                        {x.agent.mobile && (
                          <a href={wa(x.agent.mobile)!} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-brand">
                            <MessageCircle size={14} /> {x.agent.mobile}
                          </a>
                        )}
                        {x.agent.whatsapp && x.agent.whatsapp !== x.agent.mobile && (
                          <a href={wa(x.agent.whatsapp)!} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-brand">
                            <MessageCircle size={14} /> WA {x.agent.whatsapp}
                          </a>
                        )}
                        {x.agent.phone && (
                          <a href={`tel:${x.agent.phone}`} className="flex items-center gap-1.5 text-ink-2">
                            <Phone size={14} /> {x.agent.phone}
                          </a>
                        )}
                        {x.agent.email && (
                          <a href={`mailto:${x.agent.email}`} className="flex items-center gap-1.5 text-ink-2">
                            <Mail size={14} /> {x.agent.email}
                          </a>
                        )}
                      </>
                    ) : (
                      <p className="text-ink-2">{x.developer ? `Sold by ${x.developer}. Assign a partner agent or contact the developer's sales team.` : "No contact imported."}</p>
                    )}
                    <a href={x.sourceUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-muted underline">
                      <ExternalLink size={13} /> Source listing
                    </a>
                    <Link href={`/buy/${x.id}`} target="_blank" className="flex items-center gap-1.5 text-muted underline">
                      <Eye size={13} /> Preview page
                    </Link>
                    {itemLeads.length > 0 && (
                      <div className="pt-2">
                        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">Leads ({itemLeads.length})</p>
                        {itemLeads.slice(0, 5).map((l) => (
                          <p key={l.id} className="text-ink-2">
                            {l.name} · {l.phone} · {new Date(l.createdAt).toLocaleDateString()}
                            {l.src ? ` · ${l.src}` : ""}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2 text-[13px]">
                    <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">Publishing</p>
                    <label className="block">
                      <span className="text-muted">DLD permit / agreement ref (optional)</span>
                      <input className={input} defaultValue={a.permit ?? ""} onBlur={(e) => e.target.value !== (a.permit ?? "") && save(x.id, { permit: e.target.value })} placeholder="e.g. Trakheesi 7123456789 or co-broke with fäm, 2% split" />
                    </label>
                    <div className="flex gap-2">
                      <button onClick={() => save(x.id, { visibility: "public" })} className={`flex-1 rounded-[10px] py-2 font-bold ${a.visibility !== "private" ? "bg-brand text-white" : "bg-surface text-ink-2"}`}>
                        Public
                      </button>
                      <button onClick={() => save(x.id, { visibility: "private" })} className={`flex-1 rounded-[10px] py-2 font-bold ${a.visibility === "private" ? "bg-ink text-white" : "bg-surface text-ink-2"}`}>
                        Private
                      </button>
                    </div>
                    <label className="block">
                      <span className="text-muted">Sort order (lower shows first)</span>
                      <input type="number" className={input} defaultValue={a.order ?? ""} onBlur={(e) => e.target.value && save(x.id, { order: Number(e.target.value) })} />
                    </label>
                    <label className="block">
                      <span className="text-muted">Internal note</span>
                      <textarea className={input} rows={2} defaultValue={a.note ?? ""} onBlur={(e) => e.target.value !== (a.note ?? "") && save(x.id, { note: e.target.value })} placeholder="Commission agreed, contact person…" />
                    </label>
                    {err[x.id] && <p className="text-[12.5px] font-semibold text-red-600">{err[x.id]}</p>}
                  </div>

                  <div className="space-y-2 text-[13px]">
                    <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">Featuring (only real offers)</p>
                    <label className="flex items-center gap-2 font-semibold text-ink">
                      <input type="checkbox" checked={!!a.hot} onChange={(e) => save(x.id, { hot: e.target.checked })} /> Hot: show in the top bar and “Hot right now”
                    </label>
                    <label className="block">
                      <span className="text-muted">Badge label</span>
                      <input className={input} defaultValue={a.hotLabel ?? ""} onBlur={(e) => save(x.id, { hotLabel: e.target.value })} placeholder="Hot launch · Price rise soon · Last units" />
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <label className="block">
                        <span className="text-muted">Units left</span>
                        <input type="number" min={0} className={input} defaultValue={a.spotsLeft ?? ""} onBlur={(e) => save(x.id, { spotsLeft: e.target.value === "" ? null : Number(e.target.value) })} />
                      </label>
                      <label className="block">
                        <span className="text-muted">Offer ends</span>
                        <input type="datetime-local" className={input} defaultValue={a.endsAt ? new Date(a.endsAt).toISOString().slice(0, 16) : ""} onBlur={(e) => save(x.id, { endsAt: e.target.value || null })} />
                      </label>
                    </div>
                    <label className="block">
                      <span className="text-muted">Offer line</span>
                      <input className={input} defaultValue={a.offer ?? ""} onBlur={(e) => save(x.id, { offer: e.target.value })} placeholder="e.g. 4% DLD waived until 31 Dec (from developer)" />
                    </label>
                    <p className="text-[11.5px] leading-snug text-muted">Use the developer’s or agent’s real numbers. The badge disappears by itself when the deadline passes or units hit 0.</p>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
