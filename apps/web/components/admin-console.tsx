"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
import { BedDouble, CalendarClock, Clock3, Home, Inbox as InboxIcon, Plus, Search, Sparkles } from "lucide-react";
import { AREA_BY_SLUG, TYPE_LABEL, roommateMatch, type Listing, type ListingStatus, type RoommateLead, type FamilyRequest, FAMILY_HOME_LABEL } from "@stayshay/core/src/client.ts";
import type { Announcement, LeadRecord, LeadStatus, Tenancy } from "@/lib/store";
import type { RoommateProfile } from "@/lib/roommates";
import type { PublicUser } from "@/lib/auth";
import { CLOSE_REASONS, dueAt, dueLabel, type CloseReason } from "@/lib/followup";
import { broadcastText, fmtDate, renewalReminder, replyToLead, roommateIntro, tel, wa } from "@/lib/messages";
import { EMPTY, ListingForm, type Draft } from "./admin";
import { MarketplaceProvider } from "./marketplace";
import { Icon, aed } from "./ui";
import { AdminPageHeader, StatCard, useConsoleTab, useReportAdminCounts, type ConsoleTab } from "./admin-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

type LeadPatch = { status?: LeadStatus; note?: string; closeReason?: CloseReason; action?: "contacted"; snoozeHours?: number };
type AdminUser = PublicUser & { createdAt: string; lastLoginAt: string };

const field = "w-full rounded-[12px] border border-border bg-white px-3.5 py-2.5 text-[14px] outline-none transition-shadow focus:border-fresh focus:ring-[3px] focus:ring-ring/25";
const areaName = (s: string) => AREA_BY_SLUG.get(s)?.name ?? s;
const KIND: Record<LeadRecord["kind"], { label: string; tone: string }> = {
  inquiry: { label: "Viewing request", tone: "bg-mint text-brand" },
  tenant: { label: "Room request", tone: "bg-[#e7effc] text-[#24508f]" },
  owner: { label: "Owner listing", tone: "bg-[#fbefdc] text-[#8a5a14]" },
  roommate: { label: "Roommate", tone: "bg-[#f1e8f7] text-[#6b3d8a]" },
  chat: { label: "AI chat", tone: "bg-[#e6f4f1] text-[#0f6b5c]" },
  family: { label: "Family home", tone: "bg-[#fde8e4] text-[#9a3412]" },
  campaign: { label: "Challenge", tone: "bg-lime text-brand-deep" },
  alert: { label: "Deal alert", tone: "bg-[#fff4d6] text-[#8a5a14]" },
  reservation: { label: "Reservation", tone: "bg-[#dff6ea] text-[#0f6b3c]" },
  buyer: { label: "Buyer", tone: "bg-[#ede7fb] text-[#4c2f8f]" },
  sale: { label: "Sale inquiry", tone: "bg-[#ffe9d6] text-[#9a4a0b]" },
  ride: { label: "Ride / car", tone: "bg-[#ffe4dc] text-[#b3361a]" },
  service: { label: "Service order", tone: "bg-[#fbe7f0] text-[#9d2860]" },
  job: { label: "Job application", tone: "bg-[#e7eefb] text-[#284a9d]" },
  supplier: { label: "Car, driver or care", tone: "bg-[#e4f1fb] text-[#1c5a86]" },
  seller: { label: "Home seller", tone: "bg-[#fde2e4] text-[#9b1c31]" },
};
const STATUS_TONE: Record<string, string> = {
  new: "bg-fresh text-white",
  contacted: "bg-mint text-brand",
  matched: "bg-[#f1e8f7] text-[#6b3d8a]",
  closed: "bg-surface text-muted",
  live: "bg-mint text-brand",
  reserved: "bg-[#fbefdc] text-[#8a5a14]",
  rented: "bg-ink text-white",
  draft: "bg-surface text-muted",
  expired: "bg-surface text-muted",
  pending_review: "bg-[#fbefdc] text-[#8a5a14]",
};

function ago(iso: string) {
  const m = Math.round((Date.now() - Date.parse(iso)) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  if (m < 1440) return `${Math.round(m / 60)} h ago`;
  return `${Math.round(m / 1440)} d ago`;
}
/** Dubai time, always with the date, so rows can be compared at a glance. */
function fmtDateTime(iso: string) {
  return new Date(iso).toLocaleString("en-GB", { timeZone: "Asia/Dubai", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", hour12: false });
}
function sourceLabel(l: LeadRecord) {
  const where = l.source === "app" ? "App" : l.source === "ai" ? "ChatGPT / Claude (MCP)" : "Website";
  if (l.ad) return `${where} · ad: ${[l.ad.campaign || "no-name", l.ad.term].filter(Boolean).join(" · ")}`;
  return l.src && l.source !== "ai" ? `${where} · via ${l.src}` : where;
}
type LeadSort = "auto" | "newest" | "oldest" | "due" | "updated" | "name";
const ts = (iso?: string | null) => (iso ? Date.parse(iso) || 0 : 0);
/** One stable order for every view; ties always fall back to newest first so rows never jump. */
function sortLeads(list: LeadRecord[], sort: Exclude<LeadSort, "auto">, now: number): LeadRecord[] {
  const newest = (a: LeadRecord, b: LeadRecord) => ts(b.createdAt) - ts(a.createdAt) || a.id.localeCompare(b.id);
  const fresh = (l: LeadRecord) => (l.status === "new" && now - ts(l.createdAt) < 86400_000 ? 1 : 0);
  const cmp: Record<typeof sort, (a: LeadRecord, b: LeadRecord) => number> = {
    newest,
    oldest: (a, b) => -newest(a, b),
    updated: (a, b) => ts(b.updatedAt) - ts(a.updatedAt) || newest(a, b),
    name: (a, b) => a.name.localeCompare(b.name) || newest(a, b),
    // Unanswered leads from the last 24 h first (newest on top), then the most overdue follow-up, closed last.
    due: (a, b) => fresh(b) - fresh(a) || (fresh(a) ? newest(a, b) : 0) || (dueAt(a) ?? Infinity) - (dueAt(b) ?? Infinity) || newest(a, b),
  };
  return [...list].sort(cmp[sort]);
}

function LeadTable({ leads, now, isDue }: { leads: LeadRecord[]; now: number; isDue: (l: LeadRecord) => boolean }) {
  const [limit, setLimit] = useState(100);
  return (
    <div className="overflow-x-auto rounded-[18px] border border-border bg-white">
      <table className="w-full min-w-[860px] text-left text-[13.5px]">
        <thead className="bg-surface text-[11.5px] font-bold uppercase tracking-[0.06em] text-muted">
          <tr>
            <th className="px-3 py-2.5">Received (Dubai)</th>
            <th className="px-3 py-2.5">Type</th>
            <th className="px-3 py-2.5">Who</th>
            <th className="px-3 py-2.5">Request</th>
            <th className="px-3 py-2.5">From</th>
            <th className="px-3 py-2.5">Status</th>
            <th className="px-3 py-2.5">Next follow-up</th>
          </tr>
        </thead>
        <tbody>
          {leads.slice(0, limit).map((l) => (
            <tr key={l.id} onClick={() => (location.href = `/admin/leads/${l.id}`)} className={`cursor-pointer border-t border-border align-top hover:bg-mint/30 ${l.status === "new" ? "bg-[#f3fbf6]" : ""}`}>
              <td className="whitespace-nowrap px-3 py-2.5">
                <a href={`/admin/leads/${l.id}`} className="font-semibold text-ink">{fmtDateTime(l.createdAt)}</a>
                <p className="text-[11.5px] text-muted">{ago(l.createdAt)}</p>
              </td>
              <td className="px-3 py-2.5"><Pill tone={KIND[l.kind]?.tone ?? "bg-surface"}>{KIND[l.kind]?.label ?? l.kind}</Pill></td>
              <td className="px-3 py-2.5">
                <p className="font-semibold">{l.name}</p>
                <p className="text-[12px] text-muted">{l.phone ? `+${l.phone}` : l.email ?? ""}</p>
              </td>
              <td className="max-w-[360px] px-3 py-2.5 text-ink-2"><p className="line-clamp-2">{leadSummary(l)}</p></td>
              <td className="px-3 py-2.5 text-[12.5px] text-muted">{sourceLabel(l)}</td>
              <td className="px-3 py-2.5"><Pill tone={STATUS_TONE[l.status]}>{l.status}</Pill></td>
              <td className={`whitespace-nowrap px-3 py-2.5 text-[12.5px] ${isDue(l) ? "font-bold text-[#a3261b]" : "text-muted"}`}>
                {l.status === "closed" ? "—" : dueAt(l) == null ? "done" : dueLabel(dueAt(l), now)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {leads.length > limit && (
        <button onClick={() => setLimit(limit + 200)} className="w-full border-t border-border py-3 text-[13px] font-semibold text-brand">
          Show more ({leads.length - limit} left)
        </button>
      )}
    </div>
  );
}

/** Full page for one request: every field as submitted, the listing and its lister, reply buttons, status and note. */
export function LeadDetail({ lead: initial, listing }: { lead: LeadRecord; listing: Listing | null }) {
  const [l, setL] = useState(initial);
  const [note, setNote] = useState(initial.note ?? "");
  const [msg, setMsg] = useState("");
  const patch = async (p: LeadPatch) => {
    const r = (await api("/api/admin/leads", "PATCH", { id: l.id, ...p }).catch((e) => (setMsg(e.message), null))) as { lead?: LeadRecord } | null;
    if (r?.lead) (setL(r.lead), setMsg("Saved"), setTimeout(() => setMsg(""), 1500));
  };
  const reply = replyToLead(l.kind, l.name, l.data, { listingTitle: l.listingTitle ?? listing?.title, listingId: l.listingId, areaName });
  const rows: [string, string][] = Object.entries(l.data ?? {})
    .filter(([, v]) => v !== "" && v != null && !(Array.isArray(v) && !v.length))
    .map(([k, v]) => [k, Array.isArray(v) ? v.join(", ") : typeof v === "object" ? JSON.stringify(v) : String(v)]);
  return (
    <div className="mx-auto max-w-[920px]">
      <a href="/admin?tab=inbox" className="text-[13px] font-semibold text-brand">← Inbox</a>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Pill tone={KIND[l.kind]?.tone ?? "bg-surface"}>{KIND[l.kind]?.label ?? l.kind}</Pill>
        <Pill tone={STATUS_TONE[l.status]}>{l.status}</Pill>
        <span className="text-[13px] text-muted">Ref {l.id}</span>
      </div>
      <h1 className="mt-2 text-[28px] font-bold tracking-[-0.02em]">{l.name}</h1>
      <p className="mt-1 text-[15px] text-ink-2">{leadSummary(l)}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {l.phone && (
          <>
            <WaButton href={wa(l.phone, reply)} onClick={() => patch({ action: "contacted" })} label={l.contacts ? "Follow up on WhatsApp" : "Reply on WhatsApp"} />
            <Button asChild variant="outline"><a href={tel(l.phone)} onClick={() => patch({ action: "contacted" })}>Call +{l.phone}</a></Button>
          </>
        )}
        {l.email && <Button asChild variant="outline"><a href={`mailto:${l.email}?subject=Stayshay&body=${encodeURIComponent(reply)}`}>Email</a></Button>}
        <select
          value={l.status === "closed" ? `closed:${l.closeReason ?? ""}` : l.status}
          onChange={(e) => {
            const [st, r] = e.target.value.split(":");
            void patch(st === "closed" ? { status: "closed", closeReason: r as CloseReason } : { status: st as LeadStatus });
          }}
          className="h-9 rounded-full border border-border bg-white px-3 text-[13px]"
          aria-label="Lead status"
        >
          <option value="new">new</option>
          <option value="contacted">contacted</option>
          <option value="matched">viewing booked</option>
          {l.status === "closed" && !l.closeReason && <option value="closed:">closed</option>}
          <optgroup label="Close because…">
            {Object.entries(CLOSE_REASONS).map(([k, v]) => <option key={k} value={`closed:${k}`}>{v}</option>)}
          </optgroup>
        </select>
        {msg && <span className="self-center text-[13px] text-brand">{msg}</span>}
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <Card className="p-5">
          <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-muted">Contact & timeline</p>
          <dl className="mt-3 grid grid-cols-[130px_1fr] gap-y-2 text-[14px]">
            <dt className="text-muted">Phone</dt><dd>{l.phone ? `+${l.phone}` : "—"}</dd>
            <dt className="text-muted">Email</dt><dd>{l.email ?? "—"}</dd>
            <dt className="text-muted">Account</dt><dd>{l.userId ? "Signed in" : "Guest"}</dd>
            <dt className="text-muted">Received</dt><dd>{fmtDateTime(l.createdAt)} ({ago(l.createdAt)})</dd>
            <dt className="text-muted">Last update</dt><dd>{fmtDateTime(l.updatedAt)}</dd>
            <dt className="text-muted">Came from</dt><dd>{sourceLabel(l)}{l.refCode ? ` · ref ${l.refCode}` : ""}</dd>
            <dt className="text-muted">Contacted</dt><dd>{l.contacts ?? 0}×{l.lastContactAt ? `, last ${fmtDateTime(l.lastContactAt)}` : ""}</dd>
            <dt className="text-muted">Next follow-up</dt><dd>{l.status === "closed" ? (l.closeReason ? CLOSE_REASONS[l.closeReason] : "closed") : l.nextFollowUpAt ? fmtDateTime(l.nextFollowUpAt) : "none"}</dd>
          </dl>
        </Card>
        <Card className="p-5">
          <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-muted">What they sent</p>
          <dl className="mt-3 grid grid-cols-[130px_1fr] gap-y-2 text-[14px]">
            {rows.map(([k, v]) => (
              <Fragment key={k}>
                <dt className="text-muted">{k}</dt>
                <dd className="break-words">{v}</dd>
              </Fragment>
            ))}
          </dl>
        </Card>
      </div>

      {listing && (
        <Card className="mt-4 p-5">
          <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-muted">Listing</p>
          <a href={`/listing/${listing.id.toLowerCase()}`} target="_blank" className="mt-2 block text-[16px] font-bold text-brand underline">{listing.id} · {listing.title}</a>
          <p className="text-[14px] text-ink-2">{TYPE_LABEL[listing.type]} · {areaName(listing.areaSlug)} · {aed(listing.priceAed)}/mo · {listing.status ?? "live"}</p>
          {l.kind !== "owner" && <ListerContact listing={listing} renter={l.name} />}
        </Card>
      )}

      <Card className="mt-4 p-5">
        <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-muted">Notes</p>
        <textarea className={`${field} mt-2 h-28`} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. viewing booked Thu 6pm, wants ladies-only" />
        <Button className="mt-2" onClick={() => patch({ note })} disabled={note === (l.note ?? "")}>Save note</Button>
      </Card>
    </div>
  );
}

const daysUntil = (iso: string) => Math.ceil((Date.parse(`${iso}T00:00:00`) - Date.now()) / 86400000);

async function api(path: string, method: string, body?: unknown) {
  const res = await fetch(path, { method, headers: { "content-type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(j.error ?? `Request failed (${res.status})`);
  return j;
}

function Pill({ children, tone }: { children: React.ReactNode; tone: string }) {
  return <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11.5px] font-bold capitalize leading-5 ${tone}`}>{children}</span>;
}

function WaButton({ href, onClick, label = "WhatsApp" }: { href: string; onClick?: () => void; label?: string }) {
  return (
    <Button asChild variant="whatsapp">
      <a href={href} target="_blank" rel="noopener noreferrer" onClick={onClick}>
        <Icon name="whatsapp" size={15} /> {label}
      </a>
    </Button>
  );
}

/** Lister numbers are typed in many ways (05…, 00971…, +971 …): one wa.me/tel-ready form. */
const normPhone = (p?: string) => (p ?? "").replace(/\D/g, "").replace(/^00/, "").replace(/^0(?=5)/, "971");
const REF_RE = /\bSS\d{3,6}\b/i;

/** The lister of a listing, one tap to WhatsApp or call: no more opening the edit form to find a number. */
function ListerContact({ listing, renter }: { listing: Listing; renter?: string }) {
  const phone = normPhone(listing.listerPhone);
  const [copied, setCopied] = useState(false);
  const text = renter
    ? `Hi ${listing.listerName}, Stayshay here. ${renter} wants to view "${listing.title}" (${listing.id}). Is it still free, and when can they come to see it?`
    : `Hi ${listing.listerName}, Stayshay here about "${listing.title}" (${listing.id}). Is it still available for a viewing?`;
  return (
    <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 rounded-[14px] bg-[#f2faf5] px-3 py-2 ring-1 ring-brand/15">
      <span className="rounded-full bg-brand px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-wide text-white">Lister</span>
      <span className="text-[13.5px] font-semibold text-ink">{listing.listerName || "No name"}</span>
      {phone ? (
        <>
          <a href={tel(phone)} className="font-figure text-[13.5px] font-semibold text-brand underline underline-offset-2">+{phone}</a>
          <button
            onClick={() => {
              void navigator.clipboard?.writeText(`+${phone}`);
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            }}
            className="h-7 rounded-full border border-border bg-white px-2.5 text-[12px] font-medium hover:bg-surface"
          >
            {copied ? "Copied" : "Copy"}
          </button>
          <Button asChild variant="whatsapp" size="sm">
            <a href={wa(phone, text)} target="_blank" rel="noopener noreferrer">
              <Icon name="whatsapp" size={14} /> {renter ? "Ask lister for viewing" : "WhatsApp lister"}
            </a>
          </Button>
          <Button asChild variant="outline" size="sm">
            <a href={tel(phone)}>
              <Icon name="phone" size={14} /> Call
            </a>
          </Button>
        </>
      ) : (
        <span className="text-[12.5px] text-muted">No lister number saved. Add it in Edit.</span>
      )}
      <span className="text-[12px] text-muted">
        {listing.id} · {(listing.status ?? "live").replace("_", " ")}
      </span>
    </div>
  );
}

/** Patricia's quick lookup: paste a ref from a WhatsApp chat (SS1043) or part of a title, get the lister. */
function ListerLookup({ listings }: { listings: Listing[] }) {
  const [q, setQ] = useState("");
  const needle = q.trim().toLowerCase();
  const ref = q.match(REF_RE)?.[0].toUpperCase();
  const hits = !needle
    ? []
    : ref
      ? listings.filter((l) => l.id.toUpperCase() === ref)
      : needle.length >= 3
        ? listings.filter((l) => `${l.id} ${l.title} ${l.listerName ?? ""} ${l.listerPhone ?? ""}`.toLowerCase().includes(needle)).slice(0, 4)
        : [];
  return (
    <Card className="mt-5 p-4">
      <label className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <span className="flex items-center gap-2 text-[14px] font-bold">
          <Icon name="key" size={16} /> Find the lister
        </span>
        <Input className="sm:max-w-[360px]" placeholder="Paste a ref from WhatsApp (SS1043) or a title" value={q} onChange={(e) => setQ(e.target.value)} />
      </label>
      {hits.map((l) => (
        <div key={l.id} className="mt-2">
          <p className="truncate text-[13px] text-ink-2">
            <a href={`/listing/${l.id.toLowerCase()}`} target="_blank" className="font-semibold text-ink underline">{l.title}</a> · {areaName(l.areaSlug)} · {aed(l.priceAed)}/mo
          </p>
          <ListerContact listing={l} />
        </div>
      ))}
      {needle && !hits.length && (ref || needle.length >= 3) && <p className="mt-2 text-[13px] text-muted">No listing matches “{q}”.</p>}
    </Card>
  );
}

function leadSummary(l: LeadRecord): string {
  const d = l.data as Record<string, unknown>;
  if (l.kind === "chat") return `Talked to Shay${d.language ? ` (${d.language})` : ""}${d.looking_for ? ` · ${d.looking_for}` : ""}`;
  if (l.kind === "inquiry") return `${l.listingTitle ?? l.listingId ?? "A listing"} · move-in ${d.moveIn ?? "?"}${d.message ? ` · “${d.message}”` : ""}`;
  if (l.kind === "owner" && d.service) return `${d.service} · ${d.property} in ${areaName(String(d.areaSlug ?? ""))} · ${aed(Number(d.rent) || 0)}/mo · ${d.spaces} unit(s)${d.furnished ? " · furnished" : ""}${d.vacantFrom ? ` · free from ${d.vacantFrom}` : ""}${d.note ? ` · “${d.note}”` : ""}`;
  if (l.kind === "owner") return `${TYPE_LABEL[d.type as Listing["type"]] ?? "Place"} in ${areaName(String(d.areaSlug ?? ""))} · ${aed(Number(d.rent) || 0)}/mo${d.billsIncluded ? ", bills incl." : ""} · ${d.spaces ?? 1} space(s) · for ${d.household}`;
  if (l.kind === "family") {
    const f = d as unknown as FamilyRequest;
    return `${FAMILY_HOME_LABEL[f.home] ?? f.home}${f.furnished ? ", furnished" : ""}${f.metro ? ", near metro" : ""} · ${f.areaSlugs.map(areaName).join(", ") || "any area"} · up to ${aed(f.budget)}/mo · ${f.adults}A+${f.kids}K · move-in ${f.moveIn}${f.from ? ` · from ${f.from}` : ""}${f.note ? ` · “${f.note}”` : ""}`;
  }
  if (l.kind === "ride") return d.mode === "rental" ? `🚗 Car rental · ${d.what ?? ""} · ${d.car ?? ""} · from ${d.date ?? "?"} · ${d.duration ?? ""}${d.note ? ` · “${d.note}”` : ""}` : `🚗 ${d.from ?? "?"} → ${d.to ?? "?"} · ${d.date ?? "?"} ${d.time ?? ""} · ${d.vehicle ?? "sedan"} · ${d.passengers ?? 1} pax${d.flight ? ` · flight ${d.flight}` : ""}${d.estimate ? ` · est. AED ${d.estimate}` : ""}${d.note ? ` · “${d.note}”` : ""}`;
  if (l.kind === "service") return `${d.serviceName ?? d.service ?? "Service"}: ${Array.isArray(d.jobs) ? d.jobs.join(", ") : "?"} · ${d.area ?? "?"}${d.to ? ` → ${d.to}` : ""} · ${d.date ?? "?"} ${d.time ?? ""}${Number(d.people) > 1 ? ` · ${d.people} people` : ""}${d.woman ? " · woman professional" : ""}${d.note ? ` · “${d.note}”` : ""}`;
  if (l.kind === "supplier") return `${d.what ?? ""}, ${Array.isArray(d.jobs) ? d.jobs.join(", ") : ""}${d.areas ? `, ${d.areas}` : ""}. Approve in Cars, drivers & care.`;
  if (l.kind === "campaign") return `${String(d.track ?? "")} · ${String(d.role ?? "")}${d.reach ? ` · can bring ${d.reach}` : ""}${d.note ? ` · “${d.note}”` : ""}`;
  if (l.kind === "roommate") {
    const r = d as unknown as RoommateLead;
    return `${r.mode === "has_place" ? "Has a place" : "Looking to share"} · ${r.gender}${r.age ? `, ${r.age}` : ""}${r.profession ? ` · ${r.profession}` : ""} · ${aed(r.budget)} · ${r.areaSlugs.map(areaName).join(", ") || "any area"} · from ${r.moveIn}`;
  }
  const types = Array.isArray(d.types) && d.types.length ? (d.types as Listing["type"][]).map((t) => TYPE_LABEL[t]).join(", ") : "Any type";
  const areas = Array.isArray(d.areaSlugs) && d.areaSlugs.length ? (d.areaSlugs as string[]).map(areaName).join(", ") : "any area";
  return `${types} · ${areas} · up to ${aed(Number(d.budget) || 0)} · move-in ${d.moveIn} · ${d.household}`;
}

/* ================================================================ */

export function AdminConsole(props: {
  adminListings: Listing[];
  allListings: Listing[];
  leads: LeadRecord[];
  tenancies: Tenancy[];
  announcements: Announcement[];
  users: AdminUser[];
  roommates: RoommateProfile[];
  confirmLinks: Record<string, string>;
}) {
  const [tab, setTab] = useConsoleTab();
  const reportCounts = useReportAdminCounts();
  const [leads, setLeads] = useState(props.leads);
  const [all, setAll] = useState(props.allListings);
  const [adminIds, setAdminIds] = useState(new Set(props.adminListings.map((l) => l.id)));
  const [tenancies, setTenancies] = useState(props.tenancies);
  const [announcements, setAnnouncements] = useState(props.announcements);
  const [profiles, setProfiles] = useState(props.roommates);
  const [editing, setEditing] = useState<Draft | null>(null);
  const [assigning, setAssigning] = useState<Listing | null>(null);
  const [focusRoommate, setFocusRoommate] = useState<string | null>(null);
  const [toast, setToast] = useState("");

  const flash = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(""), 2600);
  };

  const newLeads = leads.filter((l) => l.status === "new").length;
  const expiring = tenancies.filter((t) => t.status === "active" && daysUntil(t.endDate) <= 30).length;
  const pendingListings = all.filter((l) => l.status === "pending_review").length;
  const pendingProfiles = profiles.filter((p) => p.status === "pending").length;
  useEffect(() => {
    reportCounts({ inbox: newLeads, listings: pendingListings, tenancies: expiring, roommates: pendingProfiles });
  }, [newLeads, pendingListings, expiring, pendingProfiles, reportCounts]);
  useEffect(() => setEditing(null), [tab]);

  const patchLead = async (id: string, patch: LeadPatch) => {
    if (patch.status || patch.note != null) setLeads((cur) => cur.map((l) => (l.id === id ? { ...l, ...(patch.status && { status: patch.status }), ...(patch.note != null && { note: patch.note }) } : l)));
    const r = (await api("/api/admin/leads", "PATCH", { id, ...patch }).catch((e) => (flash(e.message), null))) as { lead?: LeadRecord } | null;
    if (r?.lead) setLeads((cur) => cur.map((l) => (l.id === id ? r.lead! : l)));
    else if (patch.status) setLeads((cur) => cur.map((l) => (l.id === id ? props.leads.find((x) => x.id === id) ?? l : l)));
  };

  const confirmListing = async (l: Listing) => {
    const r = (await api("/api/admin/availability", "POST", { id: l.id, confirm: true }).catch((e) => (flash(e.message), null))) as { confirmedAt?: string } | null;
    if (r?.confirmedAt) setAll((cur) => cur.map((x) => (x.id === l.id ? { ...x, confirmedAt: r.confirmedAt } : x)));
  };

  const setFeatured = async (l: Listing, days: number) => {
    const r = await api("/api/admin/availability", "POST", { id: l.id, featureDays: days }).catch((e) => (flash(e.message), null));
    if (!r) return;
    const until = (r as { featuredUntil?: string | null }).featuredUntil ?? null;
    setAll((cur) => cur.map((x) => (x.id === l.id ? { ...x, featuredUntil: until } : x)));
    flash(days ? `${l.id} featured for ${days} days` : `${l.id} is no longer featured`);
  };

  const setAvailability = async (l: Listing, status: ListingStatus) => {
    await api("/api/admin/availability", "POST", { id: l.id, status });
    setAll((cur) => cur.map((x) => (x.id === l.id ? { ...x, status } : x)));
    flash(`${l.id} is now ${status}`);
  };

  return (
    <MarketplaceProvider listings={all} syncUrl={false}>
      <div>
        <main key={tab} className="admin-in mx-auto max-w-[1240px] px-4 py-5 md:px-8 md:py-8">
          {editing ? (
            <>
              <div className="mb-5"><AdminPageHeader title={editing.id ? `Edit ${editing.id}` : "New listing"} actions={<Button variant="outline" onClick={() => setEditing(null)}>Back</Button>} /></div>
              <ListingForm
                initial={editing}
                onCancel={() => setEditing(null)}
                onSaved={(l) => {
                  setAll((cur) => [l, ...cur.filter((x) => x.id !== l.id)]);
                  setAdminIds((s) => new Set(s).add(l.id));
                  setEditing(null);
                  setTab("listings" as ConsoleTab);
                  flash(`Saved ${l.id}`);
                }}
              />
            </>
          ) : tab === "inbox" ? (
            <Inbox
              leads={leads}
              listings={all}
              onPatch={patchLead}
              onCreateListing={(l) => {
                const d = l.data as Record<string, unknown>;
                setEditing({
                  ...EMPTY,
                  type: (d.type as Listing["type"]) ?? "bed_space",
                  areaSlug: String(d.areaSlug ?? ""),
                  priceAed: Number(d.rent) || undefined,
                  deposit: Number(d.deposit) || 0,
                  billsIncluded: !!d.billsIncluded,
                  gender: d.household === "male" || d.household === "female" ? d.household : "any",
                  occupancy: d.household === "couple" ? "couple" : "single",
                  bedsAvailable: Number(d.spaces) || 1,
                  bedsInRoom: Math.max(2, Number(d.spaces) || 1),
                  listerName: l.name,
                  listerPhone: l.phone,
                  title: `${TYPE_LABEL[(d.type as Listing["type"]) ?? "room"]} in ${areaName(String(d.areaSlug ?? ""))}`,
                });
              }}
              onMatch={(id) => {
                setFocusRoommate(id);
                setTab("roommates");
              }}
            />
          ) : tab === "listings" ? (
            <Listings
              listings={all}
              adminIds={adminIds}
              tenancies={tenancies}
              onNew={() => setEditing({ ...EMPTY })}
              onEdit={(l) => setEditing({ ...EMPTY, ...l, amenities: l.amenities ?? [] })}
              onDelete={async (l) => {
                if (!window.confirm(`Delete ${l.id}? This removes it and its photos.`)) return;
                const res = await fetch(`/api/admin/listings?id=${encodeURIComponent(l.id)}`, { method: "DELETE" });
                if (res.ok) setAll((cur) => cur.filter((x) => x.id !== l.id));
              }}
              onStatus={setAvailability}
              onAssign={setAssigning}
              onFeature={setFeatured}
              onConfirm={confirmListing}
              confirmLinks={props.confirmLinks}
            />
          ) : tab === "tenancies" ? (
            <Tenancies
              tenancies={tenancies}
              onChange={(t) => setTenancies((cur) => cur.map((x) => (x.id === t.id ? t : x)))}
              onEnded={(t) => {
                setTenancies((cur) => cur.map((x) => (x.id === t.id ? t : x)));
                setAll((cur) => cur.map((x) => (x.id === t.listingId ? { ...x, status: "live", bedsAvailable: (x.bedsAvailable ?? 0) + t.beds } : x)));
                flash("Tenancy ended, the place is available again");
              }}
            />
          ) : tab === "roommates" ? (
            <>
              <PublicBoard profiles={profiles} setProfiles={setProfiles} flash={flash} />
              <Roommates leads={leads} focus={focusRoommate} onFocus={setFocusRoommate} onPatch={patchLead} />
            </>
          ) : tab === "people" ? (
            <People users={props.users} leads={leads} />
          ) : (
            <Announcements list={announcements} setList={setAnnouncements} leads={leads} tenancies={tenancies} flash={flash} />
          )}
        </main>

        {assigning && (
          <AssignTenant
            listing={assigning}
            onClose={() => setAssigning(null)}
            onDone={(t) => {
              setTenancies((cur) => [t, ...cur]);
              const taken = [t, ...tenancies].filter((x) => x.listingId === t.listingId && x.status === "active").reduce((n, x) => n + x.beds, 0);
              const cap = assigning.type === "bed_space" || assigning.type === "partition" ? Math.max(1, assigning.bedsInRoom ?? 1) : 1;
              setAll((cur) => cur.map((x) => (x.id === t.listingId ? { ...x, bedsAvailable: Math.max(0, cap - taken), status: cap - taken <= 0 ? "rented" : "live" } : x)));
              setAssigning(null);
              flash(`${t.tenantName} assigned until ${fmtDate(t.endDate)}`);
            }}
          />
        )}

        {toast && <div role="status" className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full bg-ink px-5 py-3 text-[14px] font-medium text-white shadow-lg lg:bottom-6">{toast}</div>}
      </div>
    </MarketplaceProvider>
  );
}

/* ================================ Inbox ================================ */

function Inbox({ leads, listings, onPatch, onCreateListing, onMatch }: { leads: LeadRecord[]; listings: Listing[]; onPatch: (id: string, p: LeadPatch) => void; onCreateListing: (l: LeadRecord) => void; onMatch: (id: string) => void }) {
  const [kind, setKind] = useState<"all" | LeadRecord["kind"]>("all");
  const [view, setView] = useState<"due" | "open" | "all" | "closed">("due");
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(t);
  }, []);
  const isDue = (l: LeadRecord) => {
    const d = dueAt(l);
    return d != null && d <= now;
  };
  const inView = (l: LeadRecord, v: typeof view) => (v === "all" ? true : v === "due" ? isDue(l) : v === "open" ? l.status !== "closed" : l.status === "closed");
  const [q, setQ] = useState("");
  const [notes, setNotes] = useState<Record<string, string>>({});

  const [sort, setSort] = useState<LeadSort>("auto");
  const [layout, setLayout] = useState<"table" | "cards">("table");
  useEffect(() => {
    const v = localStorage.getItem("ss_admin_inbox_layout");
    if (v === "cards" || v === "table") setLayout(v);
  }, []);
  const pickLayout = (v: "table" | "cards") => (setLayout(v), localStorage.setItem("ss_admin_inbox_layout", v));

  const shown = sortLeads(
    leads.filter((l) => (kind === "all" || l.kind === kind) && inView(l, view) && (!q || `${l.id} ${l.name} ${l.phone} ${l.email ?? ""} ${leadSummary(l)}`.toLowerCase().includes(q.toLowerCase()))),
    sort === "auto" ? (view === "due" ? "due" : "newest") : sort,
    now,
  );
  const dueCount = leads.filter(isDue).length;
  const closed = leads.filter((l) => l.status === "closed");
  const reasons = Object.entries(closed.reduce<Record<string, number>>((m, l) => ((m[l.closeReason ?? "unknown"] = (m[l.closeReason ?? "unknown"] ?? 0) + 1), m), {})).sort((a, b) => b[1] - a[1]);
  const today = leads.filter((l) => Date.now() - Date.parse(l.createdAt) < 86400000).length;

  return (
    <div>
      <AdminPageHeader title="Inbox" description="Every request from the website, the app, Shay and ChatGPT / Claude. Reply within 10 minutes, then follow up at 2 h, 24 h and 48 h. Close with a reason." />
      <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-5">
        <StatCard tone="brand" label="New, waiting for you" value={leads.filter((l) => l.status === "new").length} icon={Sparkles} hint="Reply within the hour" />
        <StatCard tone="warn" label="Follow-ups due" value={dueCount} icon={Clock3} hint={`${today} new in the last 24 h`} />
        <StatCard tone="fresh" label="Viewing requests" value={leads.filter((l) => l.kind === "inquiry").length} icon={CalendarClock} />
        <StatCard label="Owners" value={leads.filter((l) => l.kind === "owner").length} icon={BedDouble} />
        <div className="hidden xl:block">
          <StatCard tone="warn" label="Family homes" value={leads.filter((l) => l.kind === "family").length} icon={Home} />
        </div>
      </div>

      <ListerLookup listings={listings} />

      <div className="mt-6 flex flex-col gap-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <Tabs value={view} onValueChange={(v) => setView(v as typeof view)}>
            <TabsList>
              {(["due", "open", "all", "closed"] as const).map((v) => (
                <TabsTrigger key={v} value={v}>
                  {v === "due" ? "Due now" : v}
                  <span className="rounded-full bg-black/10 px-1.5 text-[10.5px] font-bold leading-4">{leads.filter((l) => inView(l, v)).length}</span>
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <div className="relative sm:ml-auto sm:w-[280px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input className="pl-9" placeholder="Search name, phone, area…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <select value={sort} onChange={(e) => setSort(e.target.value as LeadSort)} className="h-9 rounded-full border border-border bg-white px-3 text-[13px] outline-none" aria-label="Sort">
            <option value="auto">Sort: {view === "due" ? "most urgent" : "newest first"}</option>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="due">Most urgent first</option>
            <option value="updated">Recently updated</option>
            <option value="name">Name A–Z</option>
          </select>
          <div className="flex rounded-full border border-border bg-white p-0.5 text-[12.5px] font-semibold">
            {(["table", "cards"] as const).map((v) => (
              <button key={v} onClick={() => pickLayout(v)} className={`h-8 rounded-full px-3 capitalize ${layout === v ? "bg-brand text-white" : "text-ink-2"}`}>
                {v}
              </button>
            ))}
          </div>
        </div>
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
          {(["all", "family", "campaign", "inquiry", "tenant", "owner", "roommate", "chat"] as const).map((k) => {
            const n = k === "all" ? leads.length : leads.filter((l) => l.kind === k).length;
            return (
              <button
                key={k}
                onClick={() => setKind(k)}
                className={`flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[12.5px] font-semibold transition-colors ${kind === k ? "border-brand bg-brand text-white" : "border-border bg-white text-ink-2 hover:border-line-strong"}`}
              >
                {k === "all" ? "Everything" : KIND[k].label}
                <span className={kind === k ? "text-white/70" : "text-muted-foreground"}>{n}</span>
              </button>
            );
          })}
        </div>
      </div>

      {view === "closed" && reasons.length > 0 && (
        <p className="mt-3 text-[13px] text-muted">
          Why leads closed: {reasons.map(([r, n]) => `${CLOSE_REASONS[r as CloseReason] ?? "no reason given"} ${n}`).join(" · ")}
        </p>
      )}
      <div className="mt-4 space-y-3">
        {shown.length === 0 && view === "due" && (
          <div className="rounded-[22px] border border-dashed border-line-strong bg-white px-6 py-14 text-center">
            <p className="text-[17px] font-bold">All caught up</p>
            <p className="mt-1 text-[14px] text-muted">No lead is waiting for a reply or a follow-up right now.</p>
          </div>
        )}
        {shown.length === 0 && view !== "due" && (
          <div className="rounded-[22px] border border-dashed border-line-strong bg-white px-6 py-14 text-center">
            <InboxIcon className="mx-auto mb-3 size-8 text-fresh" />
            <p className="text-[17px] font-bold">Nothing here yet</p>
            <p className="mt-1 text-[14px] text-muted">Viewing requests, room requests, owner listings and roommate profiles from the website and app land here.</p>
          </div>
        )}
        {layout === "table" && shown.length > 0 && <LeadTable leads={shown} now={now} isDue={isDue} />}
        {layout === "cards" && shown.map((l) => {
          const mentioned = l.listingId ?? JSON.stringify(l.data ?? {}).match(REF_RE)?.[0].toUpperCase();
          const listing = mentioned ? listings.find((x) => x.id.toUpperCase() === mentioned.toUpperCase()) : undefined;
          const reply = replyToLead(l.kind, l.name, l.data, { listingTitle: l.listingTitle ?? listing?.title, listingId: l.listingId, areaName });
          return (
            <Card key={l.id} className={`relative overflow-hidden p-4 md:p-5 ${l.status === "new" ? "border-fresh/50" : ""}`}>
              {l.status === "new" && <span className="absolute inset-y-0 left-0 w-1 bg-fresh" aria-hidden />}
              <div className="flex flex-wrap items-center gap-2">
                <Pill tone={KIND[l.kind].tone}>{KIND[l.kind].label}</Pill>
                <Pill tone={STATUS_TONE[l.status]}>{l.status}</Pill>
                {l.status === "closed" ? (
                  l.closeReason && <span className="text-[12px] font-semibold text-muted">{CLOSE_REASONS[l.closeReason]}</span>
                ) : (
                  <span className={`rounded-full px-2 py-0.5 text-[11.5px] font-bold ${isDue(l) ? "bg-[#fde8e6] text-[#a3261b]" : "bg-surface text-muted"}`}>
                    {dueAt(l) == null ? "follow-ups done, close it" : dueLabel(dueAt(l), now)}
                    {l.contacts ? ` · ${l.contacts} contact${l.contacts > 1 ? "s" : ""}` : ""}
                  </span>
                )}
                <span className="text-[12.5px] text-muted" title={fmtDateTime(l.createdAt)}>
                  {fmtDateTime(l.createdAt)} ({ago(l.createdAt)}) · {sourceLabel(l)}
                </span>
                <a href={`/admin/leads/${l.id}`} className="ml-auto text-[12.5px] font-semibold text-brand underline">Details</a>
              </div>
              <div className="mt-3 flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                <div className="min-w-0">
                  <p className="text-[16px] font-bold">
                    {l.name} {l.phone ? <span className="font-medium text-muted">· +{l.phone}</span> : l.email ? <span className="font-medium text-muted">· {l.email}</span> : null}
                    {l.src ? <span className="ml-1.5 rounded-full bg-black/5 px-2 py-0.5 text-[11px] font-semibold text-muted">{l.src}</span> : null}
                    {l.email ? <span className="font-medium text-muted"> · {l.email}</span> : null}
                    {l.userId ? <span className="ml-2 rounded-full bg-mint px-2 py-0.5 text-[11px] font-bold text-brand">Account</span> : null}
                  </p>
                  <p className="mt-1 text-[14px] text-ink-2">{leadSummary(l)}</p>
                  {l.kind === "inquiry" && l.listingId && (
                    <a href={`/listing/${l.listingId.toLowerCase()}`} target="_blank" className="mt-1 inline-block text-[13px] font-semibold text-brand underline">
                      Open listing {l.listingId}
                    </a>
                  )}
                  {listing && l.kind !== "owner" && <ListerContact listing={listing} renter={l.name} />}
                  {l.kind === "roommate" && (l.data as Record<string, unknown>).about ? <p className="mt-1 text-[13.5px] italic text-muted">“{String((l.data as Record<string, unknown>).about)}”</p> : null}
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-2 md:max-w-[52%] md:justify-end">
                  {l.phone ? (
                    <>
                      <WaButton href={wa(l.phone, reply)} onClick={() => onPatch(l.id, { action: "contacted" })} label={l.contacts ? "Follow up" : "Reply"} />
                      <Button asChild variant="outline">
                        <a href={tel(l.phone)} onClick={() => onPatch(l.id, { action: "contacted" })}>
                          Call
                        </a>
                      </Button>
                    </>
                  ) : null}
                  {l.email ? (
                    <a href={`mailto:${l.email}?subject=${encodeURIComponent("Stayshay")}&body=${encodeURIComponent(reply)}`} className="inline-flex h-9 items-center rounded-full border border-border bg-white px-4 text-[13.5px] font-semibold hover:bg-surface">
                      Email
                    </a>
                  ) : null}
                  {l.kind === "owner" &&
                    (l.listingId ? (
                      <a href={`/listing/${l.listingId.toLowerCase()}`} target="_blank" className="inline-flex h-9 items-center rounded-full bg-brand px-4 text-[13.5px] font-semibold text-white">
                        {listings.find((x) => x.id === l.listingId)?.status === "pending_review" ? "Review in Listings" : "Open listing"}
                      </a>
                    ) : (
                      <button onClick={() => onCreateListing(l)} className="h-9 rounded-full bg-brand px-4 text-[13.5px] font-semibold text-white shadow-[0_6px_16px_-8px_rgb(18_61_46/0.6)] hover:bg-brand-deep">
                        Create listing
                      </button>
                    ))}
                  {l.kind === "roommate" && (
                    <button onClick={() => onMatch(l.id)} className="h-9 rounded-full bg-brand px-4 text-[13.5px] font-semibold text-white shadow-[0_6px_16px_-8px_rgb(18_61_46/0.6)] hover:bg-brand-deep">
                      Find matches
                    </button>
                  )}
                  {l.status !== "closed" && isDue(l) && (
                    <button onClick={() => onPatch(l.id, { snoozeHours: 24 })} className="h-9 rounded-full border border-border bg-white px-3 text-[13px] font-medium hover:bg-surface" title="Push the follow-up to tomorrow">
                      Tomorrow
                    </button>
                  )}
                  <select
                    value={l.status === "closed" ? `closed:${l.closeReason ?? ""}` : l.status}
                    onChange={(e) => {
                      const [s, r] = e.target.value.split(":");
                      onPatch(l.id, s === "closed" ? { status: "closed", closeReason: r as CloseReason } : { status: s as LeadStatus });
                    }}
                    className="h-9 max-w-[200px] rounded-full border border-border bg-white px-3 text-[13px] outline-none focus:ring-[3px] focus:ring-ring/25"
                    aria-label="Lead status"
                  >
                    <option value="new">new</option>
                    <option value="contacted">contacted</option>
                    <option value="matched">viewing booked</option>
                    {l.status === "closed" && !l.closeReason && <option value="closed:">closed</option>}
                    <optgroup label="Close because…">
                      {Object.entries(CLOSE_REASONS).map(([k, v]) => (
                        <option key={k} value={`closed:${k}`}>
                          {v}
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </div>
              </div>
              <div className="mt-3 flex gap-2">
                <input
                  className={`${field} h-9 py-1.5 text-[13px]`}
                  placeholder="Note (e.g. viewing booked Thu 6pm)"
                  value={notes[l.id] ?? l.note ?? ""}
                  onChange={(e) => setNotes({ ...notes, [l.id]: e.target.value })}
                  onBlur={() => notes[l.id] != null && notes[l.id] !== (l.note ?? "") && onPatch(l.id, { note: notes[l.id] })}
                />
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

/* ================================ Listings ================================ */

/** People who've confirmed they're moving in (deposit paid / date agreed). Shown on the listing as "N people moving in". Real numbers only. */
function Committed({ listing }: { listing: Listing }) {
  const [v, setV] = useState(String(listing.demand?.committed ?? 0));
  const [saved, setSaved] = useState(false);
  const save = async () => {
    const n = Math.max(0, Math.min(50, Math.floor(Number(v) || 0)));
    setV(String(n));
    if (n === (listing.demand?.committed ?? 0)) return;
    await api("/api/admin/availability", "POST", { id: listing.id, committed: n }).catch(() => {});
    listing.demand = { interested: listing.demand?.interested ?? 0, committed: n };
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };
  return (
    <label className="flex h-9 items-center gap-1.5 rounded-full border border-line px-3 text-[12.5px] text-muted" title="People who paid a deposit or confirmed a move-in date. Shown to renters.">
      Moving in
      <input inputMode="numeric" value={v} onChange={(e) => setV(e.target.value.replace(/\D/g, ""))} onBlur={save} onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()} className="w-8 bg-transparent text-center font-semibold text-ink outline-none" aria-label={`People moving in to ${listing.id}`} />
      {saved && <span className="text-brand">saved</span>}
    </label>
  );
}

function Listings({ listings, adminIds, tenancies, onNew, onEdit, onDelete, onStatus, onAssign, onFeature, onConfirm, confirmLinks }: { listings: Listing[]; adminIds: Set<string>; tenancies: Tenancy[]; onNew: () => void; onEdit: (l: Listing) => void; onDelete: (l: Listing) => void; onStatus: (l: Listing, s: ListingStatus) => void; onAssign: (l: Listing) => void; onFeature: (l: Listing, days: number) => void; onConfirm: (l: Listing) => void; confirmLinks: Record<string, string> }) {
  const [q, setQ] = useState("");
  const stale = (l: Listing) => (l.status ?? "live") === "live" && (!l.confirmedAt || Date.now() - Date.parse(l.confirmedAt) > 72 * 3600_000);
  const [status, setStatus] = useState<"all" | "stale" | ListingStatus>(listings.some((l) => l.status === "pending_review") ? "pending_review" : "all");
  const [shown, setShown] = useState(40);
  const filtered = listings.filter(
    (l) => (status === "all" || (status === "stale" ? stale(l) : (l.status ?? "live") === status)) && (!q || `${l.id} ${l.title} ${areaName(l.areaSlug)} ${TYPE_LABEL[l.type]}`.toLowerCase().includes(q.toLowerCase())),
  );
  const counts = (s: ListingStatus) => listings.filter((l) => (l.status ?? "live") === s).length;

  return (
    <div>
      <AdminPageHeader
        title="Listings"
        description={`${counts("live")} live · ${counts("reserved")} reserved · ${counts("rented")} rented. Rented and reserved places are hidden from renters.`}
        actions={
          <Button size="lg" onClick={onNew}>
            <Plus /> New listing
          </Button>
        }
      />
      <div className="mt-5 flex flex-col gap-2 md:flex-row md:items-center">
        <Tabs value={status} onValueChange={(v) => setStatus(v as typeof status)} className="min-w-0">
          <TabsList className="w-full md:w-fit">
            {(["pending_review", "stale", "all", "live", "reserved", "rented", "draft"] as const).map((s) => (
              <TabsTrigger key={s} value={s}>
                {s === "pending_review" ? "Pending" : s === "draft" ? "Hidden" : s === "stale" ? "Reconfirm" : s}
                <span className="rounded-full bg-black/10 px-1.5 text-[10.5px] font-bold leading-4">{s === "all" ? listings.length : s === "stale" ? listings.filter(stale).length : counts(s)}</span>
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <div className="relative md:ml-auto md:w-[280px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="pl-9" placeholder="Search ref, title, area…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>

      <Card className="mt-4 overflow-hidden">
        {filtered.slice(0, shown).map((l) => {
          const st = l.status ?? "live";
          const active = tenancies.filter((t) => t.listingId === l.id && t.status === "active");
          const shared = l.type === "bed_space" || l.type === "partition";
          return (
            <div key={l.id} className="flex flex-col gap-3 border-b border-border p-3.5 transition-colors last:border-b-0 hover:bg-[#fafcfb] md:flex-row md:items-center">
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <a href={l.videos?.[0]?.src ?? l.photos[0]} target="_blank" rel="noreferrer" className="relative h-14 w-20 shrink-0 overflow-hidden rounded-[10px] bg-surface">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {l.photos[0] && <img src={l.photos[0]} alt="" className="h-full w-full object-cover" />}
                  {!!l.videos?.length && <span className="absolute bottom-1 right-1 rounded-full bg-brand px-1.5 py-px text-[9.5px] font-bold text-white">▶ {l.videos.length}</span>}
                </a>
                <div className="min-w-0">
                  <p className="truncate text-[14.5px] font-semibold">{l.title}</p>
                  <p className="truncate text-[12.5px] text-muted">
                    {l.id} · {TYPE_LABEL[l.type]} · {areaName(l.areaSlug)} · {aed(l.priceAed)}/mo
                    {shared ? ` · ${l.bedsAvailable ?? 1}/${l.bedsInRoom ?? 1} beds free` : ""}
                    {active.length ? ` · ${active.map((t) => t.tenantName).join(", ")}` : ""}
                    {adminIds.has(l.id) ? " · yours" : ""}
                  </p>
                  {st === "live" && (
                    <p className={`text-[12px] font-semibold ${stale(l) ? "text-[#a3261b]" : "text-verified"}`}>
                      {l.confirmedAt ? `Confirmed ${ago(l.confirmedAt)}` : "Never confirmed"}
                    </p>
                  )}
                  {(l.listerPhone || l.listerName) && (
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[12.5px]">
                      <span className="font-semibold text-ink">{l.listerName || "Lister"}</span>
                      {l.listerPhone && (
                        <>
                          <a href={tel(normPhone(l.listerPhone))} className="font-figure font-semibold text-brand underline underline-offset-2">
                            +{normPhone(l.listerPhone)}
                          </a>
                          <a href={wa(normPhone(l.listerPhone), `Hi ${l.listerName}, Stayshay here about "${l.title}" (${l.id}).`)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-[#128c4a] hover:underline">
                            <Icon name="whatsapp" size={13} /> WhatsApp
                          </a>
                        </>
                      )}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Pill tone={STATUS_TONE[st] ?? "bg-surface text-muted"}>{st === "pending_review" ? "pending review" : st}</Pill>
                {st === "pending_review" ? (
                  <>
                    <button onClick={() => onStatus(l, "live")} className="h-9 rounded-full bg-brand px-4 text-[13.5px] font-semibold text-white shadow-[0_6px_16px_-8px_rgb(18_61_46/0.6)] hover:bg-brand-deep">
                      Approve & publish
                    </button>
                    <button onClick={() => window.confirm(`Reject ${l.id}? It stays hidden; you can still edit and publish it later.`) && onStatus(l, "draft")} className="h-9 rounded-full border border-border bg-white px-4 text-[13.5px] font-medium hover:bg-surface">
                      Reject
                    </button>
                    {l.listerPhone && <WaButton href={wa(normPhone(l.listerPhone), `Hi ${l.listerName}, this is Stayshay about your listing "${l.title}" (${l.id}).`)} label="Ask lister" />}
                  </>
                ) : (
                  <button onClick={() => onAssign(l)} className="h-9 rounded-full bg-brand px-4 text-[13.5px] font-semibold text-white shadow-[0_6px_16px_-8px_rgb(18_61_46/0.6)] hover:bg-brand-deep">
                    Assign tenant
                  </button>
                )}
                {st === "live" && (
                  <>
                    {l.listerPhone && confirmLinks[l.id] && (
                      <WaButton href={wa(normPhone(l.listerPhone), `Hi ${l.listerName}, quick check from Stayshay: is "${l.title}" (${l.id}) still available? One tap to answer: ${confirmLinks[l.id]}`)} label="Ask lister" />
                    )}
                    {stale(l) && <button onClick={() => onConfirm(l)} className="h-9 rounded-full border border-brand px-3 text-[13px] font-semibold text-brand hover:bg-mint" title="You checked with the lister and it's still free">
                      ✓ Still available
                    </button>}
                  </>
                )}
                <Committed listing={l} />
                {l.featuredUntil && Date.parse(l.featuredUntil) > Date.now() ? (
                  <button onClick={() => window.confirm(`Stop featuring ${l.id}?`) && onFeature(l, 0)} title="Click to stop featuring" className="h-9 rounded-full bg-[#fff4d6] px-3 text-[12.5px] font-bold text-[#8a5a00] ring-1 ring-[#f5d27a]">
                    ★ Featured to {new Date(l.featuredUntil).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                  </button>
                ) : (
                  <select value="" onChange={(e) => e.target.value && onFeature(l, Number(e.target.value))} className="h-9 rounded-full border border-[#f5d27a] bg-[#fffaf0] px-3 text-[13px] font-semibold text-[#8a5a00] outline-none" aria-label="Feature this listing">
                    <option value="">★ Feature…</option>
                    <option value="7">7 days (AED 99)</option>
                    <option value="14">14 days</option>
                    <option value="30">30 days</option>
                  </select>
                )}
                <select value={st} onChange={(e) => onStatus(l, e.target.value as ListingStatus)} className="h-9 rounded-full border border-border bg-white px-3 text-[13px] outline-none focus:ring-[3px] focus:ring-ring/25" aria-label="Availability">
                  <option value="live">Available</option>
                  <option value="reserved">Reserved</option>
                  <option value="rented">Rented</option>
                  <option value="draft">Hidden</option>
                  <option value="pending_review">Pending review</option>
                </select>
                {adminIds.has(l.id) && (
                  <>
                    <button onClick={() => onEdit(l)} className="h-9 rounded-full border border-border bg-white px-4 text-[13.5px] font-medium hover:bg-surface">
                      Edit
                    </button>
                    <button onClick={() => onDelete(l)} className="h-9 rounded-full px-2 text-[13px] text-warn">
                      Delete
                    </button>
                  </>
                )}
                <a href={`/listing/${l.id.toLowerCase()}`} target="_blank" className="px-1 text-[13px] text-brand underline">
                  View
                </a>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && <p className="p-8 text-center text-[14px] text-muted">No listings match.</p>}
      </Card>
      {shown < filtered.length && (
        <button onClick={() => setShown(shown + 40)} className="mx-auto mt-4 block h-10 rounded-full border border-line bg-white px-5 text-[13.5px] font-semibold">
          Show more ({filtered.length - shown})
        </button>
      )}
    </div>
  );
}

function AssignTenant({ listing, onClose, onDone }: { listing: Listing; onClose: () => void; onDone: (t: Tenancy) => void }) {
  const [f, setF] = useState({ tenantName: "", tenantPhone: "", startDate: new Date().toISOString().slice(0, 10), months: "6", rentAed: String(listing.priceAed), beds: "1", note: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const shared = listing.type === "bed_space" || listing.type === "partition";
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 md:items-center" onClick={onClose}>
      <div className="max-h-[92vh] w-full max-w-[520px] overflow-y-auto rounded-t-[24px] bg-white p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:rounded-[24px]" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Assign tenant">
        <h2 className="text-[20px] font-bold">Assign a tenant</h2>
        <p className="mt-1 text-[13.5px] text-muted">
          {listing.id} · {listing.title}. The place (or the beds taken) stops showing as available, and the tenancy appears under Tenancies with its end date.
        </p>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <label className="col-span-2 block">
            <span className="mb-1 block text-[12.5px] font-semibold">Tenant name</span>
            <input className={field} value={f.tenantName} onChange={(e) => setF({ ...f, tenantName: e.target.value })} />
          </label>
          <label className="col-span-2 block">
            <span className="mb-1 block text-[12.5px] font-semibold">Tenant WhatsApp</span>
            <input className={field} value={f.tenantPhone} onChange={(e) => setF({ ...f, tenantPhone: e.target.value })} placeholder="050 123 4567" />
          </label>
          <label className="block">
            <span className="mb-1 block text-[12.5px] font-semibold">Start date</span>
            <input type="date" className={field} value={f.startDate} onChange={(e) => setF({ ...f, startDate: e.target.value })} />
          </label>
          <label className="block">
            <span className="mb-1 block text-[12.5px] font-semibold">Length</span>
            <select className={field} value={f.months} onChange={(e) => setF({ ...f, months: e.target.value })}>
              {[1, 2, 3, 6, 12].map((m) => (
                <option key={m} value={m}>
                  {m} month{m > 1 ? "s" : ""}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-[12.5px] font-semibold">Rent (AED / month)</span>
            <input className={field} inputMode="numeric" value={f.rentAed} onChange={(e) => setF({ ...f, rentAed: e.target.value.replace(/\D/g, "") })} />
          </label>
          {shared && (
            <label className="block">
              <span className="mb-1 block text-[12.5px] font-semibold">Beds taken</span>
              <input className={field} inputMode="numeric" value={f.beds} onChange={(e) => setF({ ...f, beds: e.target.value.replace(/\D/g, "") })} />
            </label>
          )}
          <label className="col-span-2 block">
            <span className="mb-1 block text-[12.5px] font-semibold">Note</span>
            <input className={field} value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} placeholder="Deposit paid, contract signed…" />
          </label>
        </div>
        {error && <p className="mt-3 text-[13px] font-medium text-warn">{error}</p>}
        <div className="mt-5 flex justify-end gap-2">
          <button onClick={onClose} className="h-11 px-4 text-[14px] text-muted">
            Cancel
          </button>
          <button
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              setError("");
              try {
                const j = await api("/api/admin/tenancies", "POST", { listingId: listing.id, ...f, months: Number(f.months), beds: Number(f.beds) || 1 });
                onDone(j.tenancy);
              } catch (e) {
                setError((e as Error).message);
              } finally {
                setBusy(false);
              }
            }}
            className="h-11 rounded-full bg-brand px-6 text-[14.5px] font-semibold text-white disabled:opacity-50"
          >
            {busy ? "Saving…" : "Assign"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ================================ Tenancies ================================ */

function Tenancies({ tenancies, onChange, onEnded }: { tenancies: Tenancy[]; onChange: (t: Tenancy) => void; onEnded: (t: Tenancy) => void }) {
  const active = tenancies.filter((t) => t.status === "active").sort((a, b) => a.endDate.localeCompare(b.endDate));
  const past = tenancies.filter((t) => t.status === "ended");
  const act = async (t: Tenancy, action: "end" | "renew" | "reminded", months?: number) => {
    const j = await api("/api/admin/tenancies", "PATCH", { id: t.id, action, months });
    if (action === "end") onEnded(j.tenancy);
    else onChange(j.tenancy);
  };

  return (
    <div>
      <h1 className="text-[22px] font-extrabold tracking-[-0.02em] md:text-[26px]">Tenancies</h1>
      <p className="text-[14px] text-muted">Who is living where, and when each stay ends. Send a renewal reminder about a month before.</p>
      <div className="mt-5 space-y-3">
        {active.length === 0 && (
          <div className="rounded-[22px] border border-dashed border-line-strong bg-white px-6 py-14 text-center">
            <p className="text-[17px] font-bold">No active tenancies</p>
            <p className="mt-1 text-[14px] text-muted">In Listings, use “Assign tenant” when a place is taken.</p>
          </div>
        )}
        {active.map((t) => {
          const d = daysUntil(t.endDate);
          const tone = d < 0 ? "bg-warn text-white" : d <= 14 ? "bg-[#fde2e2] text-[#9b1c1c]" : d <= 30 ? "bg-[#fbefdc] text-[#8a5a14]" : "bg-mint text-brand";
          return (
            <div key={t.id} className="flex flex-col gap-3 rounded-[20px] border border-border bg-white shadow-[0_8px_24px_-20px_rgb(18_61_46/0.35)] p-4 md:flex-row md:items-center md:justify-between md:p-5">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Pill tone={tone}>{d < 0 ? `Ended ${-d} d ago` : d === 0 ? "Ends today" : `Ends in ${d} d`}</Pill>
                  {t.lastReminderAt && <span className="text-[12.5px] text-muted">Reminder sent {ago(t.lastReminderAt)}</span>}
                </div>
                <p className="mt-2 text-[16px] font-bold">
                  {t.tenantName} <span className="font-medium text-muted">· +{t.tenantPhone}</span>
                </p>
                <p className="text-[13.5px] text-ink-2">
                  {t.listingTitle} ({t.listingId}) · {fmtDate(t.startDate)} → {fmtDate(t.endDate)} · {aed(t.rentAed)}/mo{t.beds > 1 ? ` · ${t.beds} beds` : ""}
                </p>
                {t.note && <p className="text-[13px] text-muted">{t.note}</p>}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <WaButton href={wa(t.tenantPhone, renewalReminder(t))} onClick={() => act(t, "reminded")} label="Renewal reminder" />
                <select
                  defaultValue=""
                  onChange={(e) => {
                    if (e.target.value) act(t, "renew", Number(e.target.value));
                    e.target.value = "";
                  }}
                  className="h-9 rounded-full border border-border bg-white px-3 text-[13px] outline-none focus:ring-[3px] focus:ring-ring/25"
                  aria-label="Renew"
                >
                  <option value="">Renew…</option>
                  {[1, 3, 6, 12].map((m) => (
                    <option key={m} value={m}>
                      +{m} month{m > 1 ? "s" : ""}
                    </option>
                  ))}
                </select>
                <button onClick={() => window.confirm(`End ${t.tenantName}'s tenancy and make the place available again?`) && act(t, "end")} className="h-9 rounded-full border border-border bg-white px-4 text-[13.5px] font-medium hover:bg-surface">
                  End tenancy
                </button>
              </div>
            </div>
          );
        })}
      </div>
      {past.length > 0 && (
        <details className="mt-8">
          <summary className="cursor-pointer text-[14px] font-semibold text-muted">Past tenancies ({past.length})</summary>
          <div className="mt-3 overflow-hidden rounded-[18px] border border-line bg-white">
            {past.map((t) => (
              <p key={t.id} className="border-b border-line px-4 py-3 text-[13.5px] last:border-b-0">
                <span className="font-semibold">{t.tenantName}</span> · {t.listingTitle} · {fmtDate(t.startDate)} → {fmtDate(t.endDate)}
              </p>
            ))}
          </div>
        </details>
      )}
    </div>
  );
}

/* ================================ Roommates ================================ */

function Roommates({ leads, focus, onFocus, onPatch }: { leads: LeadRecord[]; focus: string | null; onFocus: (id: string) => void; onPatch: (id: string, p: { status?: LeadStatus }) => void }) {
  const profiles = leads.filter((l) => l.kind === "roommate" && l.status !== "closed");
  const current = profiles.find((p) => p.id === focus) ?? profiles[0];
  const ranked = useMemo(() => {
    if (!current) return [];
    const me = current.data as unknown as RoommateLead;
    return profiles
      .filter((p) => p.id !== current.id)
      .map((p) => ({ p, m: roommateMatch(me, p.data as unknown as RoommateLead) }))
      .filter((x) => x.m.score > 0)
      .sort((a, b) => b.m.score - a.m.score);
  }, [current, profiles]);

  if (!profiles.length) {
    return (
      <div className="rounded-[22px] border border-dashed border-line-strong bg-white px-6 py-14 text-center">
        <p className="text-[17px] font-bold">No roommate profiles yet</p>
        <p className="mt-1 text-[14px] text-muted">Profiles sent from /roommates on the website or the app appear here, ready to match.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
      <div>
        <h1 className="text-[22px] font-extrabold tracking-[-0.02em] md:text-[26px]">Roommates</h1>
        <p className="text-[14px] text-muted">Pick a profile to see who fits best. Gender must match; then budget, area, move-in date and habits.</p>
        <div className="mt-4 space-y-2">
          {profiles.map((p) => {
            const r = p.data as unknown as RoommateLead;
            return (
              <button key={p.id} onClick={() => onFocus(p.id)} className={`w-full rounded-[18px] border bg-white p-3.5 text-left ${current?.id === p.id ? "border-brand ring-1 ring-brand" : "border-line"}`}>
                <p className="flex items-center justify-between gap-2 text-[15px] font-bold">
                  {p.name}
                  <Pill tone={STATUS_TONE[p.status]}>{p.status}</Pill>
                </p>
                <p className="mt-0.5 text-[13px] text-muted">
                  {r.mode === "has_place" ? "Has a place" : "Looking"} · {r.gender} · {aed(r.budget)} · {r.areaSlugs.map(areaName).join(", ") || "any area"}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        {current && (
          <div className="rounded-[22px] bg-brand p-5 text-white">
            <p className="text-[12px] font-bold uppercase tracking-[0.1em] text-[#8fe3bd]">Matching for</p>
            <p className="mt-1 text-[20px] font-bold">{current.name}</p>
            <p className="text-[14px] text-white/80">{leadSummary(current)}</p>
          </div>
        )}
        <div className="mt-4 space-y-3">
          {ranked.length === 0 && <p className="rounded-[18px] bg-white p-6 text-center text-[14px] text-muted">No compatible profiles yet. New profiles are scored automatically.</p>}
          {ranked.map(({ p, m }) => {
            const a = current!.data as unknown as RoommateLead;
            const b = p.data as unknown as RoommateLead;
            return (
              <div key={p.id} className="rounded-[20px] border border-border bg-white shadow-[0_8px_24px_-20px_rgb(18_61_46/0.35)] p-4">
                <div className="flex items-center gap-4">
                  <div className="relative h-14 w-14 shrink-0">
                    <svg viewBox="0 0 36 36" className="h-14 w-14 -rotate-90">
                      <circle cx="18" cy="18" r="15.5" fill="none" stroke="var(--mint)" strokeWidth="4" />
                      <circle cx="18" cy="18" r="15.5" fill="none" stroke="var(--brand)" strokeWidth="4" strokeDasharray={`${(m.score / 100) * 97.4} 97.4`} strokeLinecap="round" />
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center text-[14px] font-extrabold text-brand">{m.score}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[15.5px] font-bold">{p.name}</p>
                    <p className="text-[13px] text-muted">{leadSummary(p)}</p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {m.reasons.map((r) => (
                        <span key={r} className="rounded-full bg-mint px-2.5 py-1 text-[11.5px] font-semibold text-brand">
                          {r}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2 border-t border-line pt-3">
                  <WaButton href={wa(current!.phone, roommateIntro(current!, { ...b, name: p.name }, b.areaSlugs.map(areaName).join(", "), m.reasons))} label={`Introduce to ${current!.name.split(" ")[0]}`} />
                  <WaButton href={wa(p.phone, roommateIntro(p, { ...a, name: current!.name }, a.areaSlugs.map(areaName).join(", "), m.reasons))} label={`Introduce to ${p.name.split(" ")[0]}`} />
                  <button
                    onClick={() => {
                      onPatch(current!.id, { status: "matched" });
                      onPatch(p.id, { status: "matched" });
                    }}
                    className="h-9 rounded-full border border-border bg-white px-4 text-[13.5px] font-medium hover:bg-surface"
                  >
                    Mark both matched
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ================================ Announcements ================================ */

const AUDIENCES: [string, string][] = [
  ["all", "Everyone who contacted us"],
  ["tenant", "Room requests"],
  ["inquiry", "Viewing requests"],
  ["roommate", "Roommate profiles"],
  ["owner", "Owners"],
  ["tenants", "Current tenants"],
];

function Announcements({ list, setList, leads, tenancies, flash }: { list: Announcement[]; setList: (a: Announcement[]) => void; leads: LeadRecord[]; tenancies: Tenancy[]; flash: (m: string) => void }) {
  const blank = { title: "", message: "", link: "", expiresAt: "", active: true };
  const [f, setF] = useState<Partial<Announcement>>(blank);
  const [audience, setAudience] = useState("all");
  const [selected, setSelected] = useState<Announcement | null>(list[0] ?? null);
  const [sent, setSent] = useState<Set<string>>(new Set());

  const contacts = useMemo(() => {
    const people =
      audience === "tenants"
        ? tenancies.filter((t) => t.status === "active").map((t) => ({ name: t.tenantName, phone: t.tenantPhone }))
        : leads.filter((l) => audience === "all" || l.kind === audience).map((l) => ({ name: l.name, phone: l.phone }));
    const seen = new Map<string, { name: string; phone: string }>();
    for (const p of people) if (!seen.has(p.phone)) seen.set(p.phone, p);
    return [...seen.values()];
  }, [audience, leads, tenancies]);

  const save = async (a: Partial<Announcement>) => {
    try {
      const j = await api("/api/admin/announcements", "POST", a);
      setList(j.announcements);
      setSelected(j.announcement);
      setF(blank);
      flash(j.announcement.active ? "Announcement is live on the site and app" : "Saved");
    } catch (e) {
      flash((e as Error).message);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <div>
        <h1 className="text-[22px] font-extrabold tracking-[-0.02em] md:text-[26px]">Announcements</h1>
        <p className="text-[14px] text-muted">The live one shows as a banner on the website and in the app. You can also send it on WhatsApp.</p>
        <div className="mt-4 space-y-3 rounded-[22px] border border-border bg-white shadow-[0_8px_24px_-20px_rgb(18_61_46/0.35)] p-5">
          <input className={field} placeholder="Title, e.g. New bed spaces in Al Barsha" value={f.title ?? ""} onChange={(e) => setF({ ...f, title: e.target.value })} />
          <textarea className={`${field} min-h-[110px]`} placeholder="Message" value={f.message ?? ""} onChange={(e) => setF({ ...f, message: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <input className={field} placeholder="Link (optional)" value={f.link ?? ""} onChange={(e) => setF({ ...f, link: e.target.value })} />
            <label className="flex items-center gap-2 text-[13px] text-muted">
              Until
              <input type="date" className={field} value={f.expiresAt ?? ""} onChange={(e) => setF({ ...f, expiresAt: e.target.value })} />
            </label>
          </div>
          <label className="flex items-center gap-2 text-[14px]">
            <input type="checkbox" checked={!!f.active} onChange={(e) => setF({ ...f, active: e.target.checked })} className="h-4 w-4 accent-[var(--brand)]" />
            Show as banner on the site and app now
          </label>
          <button onClick={() => save(f)} className="h-11 rounded-full bg-brand px-6 text-[14.5px] font-semibold text-white">
            {f.id ? "Save changes" : "Publish"}
          </button>
        </div>

        <div className="mt-5 space-y-2">
          {list.map((a) => (
            <div key={a.id} className={`rounded-[18px] border bg-white p-4 ${selected?.id === a.id ? "border-brand" : "border-line"}`}>
              <div className="flex items-start justify-between gap-3">
                <button onClick={() => setSelected(a)} className="min-w-0 text-left">
                  <p className="text-[15px] font-bold">{a.title}</p>
                  <p className="line-clamp-2 text-[13px] text-muted">{a.message}</p>
                </button>
                <Pill tone={a.active ? "bg-fresh text-white" : "bg-surface text-muted"}>{a.active ? "Live" : "Off"}</Pill>
              </div>
              <div className="mt-2 flex gap-3 text-[13px]">
                <button onClick={() => save({ ...a, active: !a.active })} className="font-semibold text-brand">
                  {a.active ? "Turn off" : "Make live"}
                </button>
                <button onClick={() => setF(a)} className="text-muted">
                  Edit
                </button>
                <button
                  onClick={async () => {
                    const j = await api(`/api/admin/announcements?id=${a.id}`, "DELETE");
                    setList(j.announcements);
                  }}
                  className="text-warn"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="rounded-[22px] border border-border bg-white shadow-[0_8px_24px_-20px_rgb(18_61_46/0.35)] p-5">
          <h2 className="text-[18px] font-bold">Send on WhatsApp</h2>
          <p className="text-[13.5px] text-muted">{selected ? `“${selected.title}”` : "Pick an announcement on the left."} WhatsApp opens one chat at a time with the message ready.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {AUDIENCES.map(([k, label]) => (
              <button key={k} onClick={() => setAudience(k)} className={`h-9 rounded-full border px-3.5 text-[13px] font-medium ${audience === k ? "border-brand bg-brand text-white" : "border-line"}`}>
                {label}
              </button>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-between text-[13px] text-muted">
            <span>
              {contacts.length} contacts · {sent.size} sent
            </span>
            <button
              onClick={() => {
                navigator.clipboard?.writeText(contacts.map((c) => `+${c.phone}`).join("\n"));
                flash("Numbers copied (for a WhatsApp Business broadcast list)");
              }}
              className="font-semibold text-brand"
            >
              Copy all numbers
            </button>
          </div>
          <div className="mt-3 max-h-[520px] space-y-1.5 overflow-y-auto">
            {contacts.map((c) => (
              <div key={c.phone} className="flex items-center justify-between gap-3 rounded-[14px] bg-surface px-3.5 py-2.5">
                <span className="min-w-0 truncate text-[14px]">
                  <span className="font-semibold">{c.name}</span> <span className="text-muted">+{c.phone}</span>
                </span>
                {selected ? (
                  <a
                    href={wa(c.phone, broadcastText(selected))}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setSent((s) => new Set(s).add(c.phone))}
                    className={`inline-flex h-8 shrink-0 items-center gap-1 rounded-full px-3 text-[12.5px] font-semibold ${sent.has(c.phone) ? "bg-mint text-brand" : "bg-whatsapp text-white"}`}
                  >
                    {sent.has(c.phone) ? "Sent ✓" : "Send"}
                  </a>
                ) : null}
              </div>
            ))}
            {contacts.length === 0 && <p className="py-6 text-center text-[13.5px] text-muted">No contacts in this group yet.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ================================ Public roommate board ================================ */

function PublicBoard({ profiles, setProfiles, flash }: { profiles: RoommateProfile[]; setProfiles: (p: RoommateProfile[]) => void; flash: (m: string) => void }) {
  const [show, setShow] = useState<"pending" | "approved" | "hidden">("pending");
  const list = profiles.filter((p) => p.status === show);
  const set = async (p: RoommateProfile, status: RoommateProfile["status"]) => {
    await api("/api/admin/roommates", "PATCH", { id: p.id, status });
    setProfiles(profiles.map((x) => (x.id === p.id ? { ...x, status } : x)));
    flash(status === "approved" ? `${p.firstName} is now on the public board` : `${p.firstName} is ${status}`);
  };
  return (
    <section className="mb-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-extrabold tracking-[-0.02em] md:text-[26px]">Public roommate board</h1>
          <p className="text-[14px] text-muted">Profiles people agreed to show. Check the photo and text, then approve. Phone numbers are never shown publicly.</p>
        </div>
        <div className="flex gap-1">
          {(["pending", "approved", "hidden"] as const).map((s) => (
            <button key={s} onClick={() => setShow(s)} className={`h-9 rounded-full px-3.5 text-[13px] font-medium capitalize ${show === s ? "bg-brand text-white" : "border border-line bg-white"}`}>
              {s} ({profiles.filter((p) => p.status === s).length})
            </button>
          ))}
        </div>
      </div>
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {list.length === 0 && <p className="col-span-full rounded-[18px] bg-white p-6 text-center text-[14px] text-muted">Nothing {show}.</p>}
        {list.map((p) => (
          <div key={p.id} className="flex gap-3 rounded-[20px] border border-border bg-white shadow-[0_8px_24px_-20px_rgb(18_61_46/0.35)] p-3">
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-[14px] bg-mint">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {p.photo ? <img src={p.photo} alt="" className="h-full w-full object-cover" /> : <span className="flex h-full items-center justify-center text-[24px] font-bold text-brand">{p.firstName[0]}</span>}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-bold">
                {p.firstName}
                {p.age ? `, ${p.age}` : ""} <span className="text-[12.5px] font-medium text-muted">· {p.gender}</span>
              </p>
              <p className="truncate text-[12.5px] text-muted">
                {p.mode === "has_place" ? "Has a place" : "Looking"} · {aed(p.budget)} · {p.areaSlugs.map(areaName).join(", ") || "any area"}
              </p>
              {p.about && <p className="mt-1 line-clamp-2 text-[12.5px] italic text-ink-2">“{p.about}”</p>}
              <div className="mt-2 flex gap-2">
                {p.status !== "approved" && (
                  <button onClick={() => set(p, "approved")} className="h-8 rounded-full bg-brand px-3 text-[12.5px] font-semibold text-white">
                    Approve
                  </button>
                )}
                {p.status !== "hidden" && (
                  <button onClick={() => set(p, "hidden")} className="h-8 rounded-full border border-line px-3 text-[12.5px]">
                    Hide
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ================================ People (accounts) ================================ */

function People({ users, leads }: { users: AdminUser[]; leads: LeadRecord[] }) {
  const [q, setQ] = useState("");
  const shown = users
    .filter((u) => !q || `${u.name} ${u.email} ${u.phone ?? ""}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-extrabold tracking-[-0.02em] md:text-[26px]">People</h1>
          <p className="text-[14px] text-muted">
            {users.length} accounts · {users.filter((u) => u.provider === "google").length} with Google · {users.filter((u) => !u.phone).length} without a phone yet
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a href="/api/admin/contacts?optin=1" className="inline-flex h-10 items-center rounded-full bg-brand px-4 text-[13px] font-semibold text-white" title="Accounts and deal-alert signups who said yes to emails">Export opted-in (campaigns)</a>
          <a href="/api/admin/contacts" className="inline-flex h-10 items-center rounded-full border border-line px-4 text-[13px] font-semibold" title="Everyone who left an email or number: accounts, leads, rides, reservations">Export all contacts</a>
          <input className={`${field} max-w-[280px]`} placeholder="Search name, email, phone…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>
      <div className="mt-4 overflow-hidden rounded-[20px] border border-border bg-white shadow-[0_8px_24px_-20px_rgb(18_61_46/0.35)]">
        {shown.length === 0 && <p className="p-8 text-center text-[14px] text-muted">No accounts yet. People sign up at /login.</p>}
        {shown.map((u) => {
          const requests = leads.filter((l) => l.userId === u.id).length;
          return (
            <div key={u.id} className="flex flex-col gap-3 border-b border-line p-3.5 last:border-b-0 md:flex-row md:items-center">
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-mint">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {u.picture ? <img src={u.picture} alt="" className="h-full w-full object-cover" referrerPolicy="no-referrer" /> : <span className="flex h-full items-center justify-center font-bold text-brand">{u.name[0]}</span>}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[14.5px] font-semibold">
                    {u.name} {u.admin && <span className="ml-1 rounded-full bg-ink px-2 py-0.5 text-[10.5px] font-bold text-white">ADMIN</span>}
                  </p>
                  <p className="truncate text-[12.5px] text-muted">
                    {u.email} · {u.phone ? `+${u.phone}` : "no phone yet"} · {u.provider === "google" ? "Google" : "Email"} · joined {ago(u.createdAt)} · {requests} request{requests === 1 ? "" : "s"}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                {u.phone && <WaButton href={wa(u.phone, `Hi ${u.name.split(" ")[0]}, this is Stayshay.`)} />}
                <a href={`mailto:${u.email}`} className="inline-flex h-9 items-center rounded-[12px] border border-line px-3.5 text-[13px] font-semibold">
                  Email
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
