"use client";

import { useMemo, useState } from "react";
import { CalendarCheck, Megaphone, MousePointerClick, MessageCircle } from "lucide-react";
import type { SlotRow, Sponsor } from "@/lib/events";
import { AdminPageHeader, StatCard } from "./admin-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

/** Where indirect money comes from: offers, upsells, rail cards, sponsors and WhatsApp taps, per slot. */

const SLOT: Record<string, string> = {
  home_offers: "Home · offers strip",
  home_types: "Home · place types",
  rail_offers: "Search rail · offers",
  rail_upsell: "Search rail · add-ons",
  rail_help: "Search rail · Patricia",
  rail_owner: "Search rail · owners",
  rail_sponsor: "Search rail · sponsor",
  strip_upsell: "Phone strip · add-ons",
  strip_sponsor: "Phone strip · sponsor",
  listing_upsell: "Listing · add-ons",
  header: "Header · Deals",
  header_m: "Phone header · Deals",
  listing: "WhatsApp · listing",
  ask: "WhatsApp · ask",
  service: "WhatsApp · service",
  help: "WhatsApp · Patricia",
};
const slotName = (s: string) => SLOT[s] ?? s.replace(/_/g, " ");
const pct = (a: number, b: number) => (b ? `${((a / b) * 100).toFixed(1)}%` : "—");

export function AdminMoney(props: { rows7: SlotRow[]; rows30: SlotRow[]; daily: { d: string; clicks: number; wa: number }[]; sponsors: Sponsor[]; reservations: { count: number; feesAed: number } }) {
  const [range, setRange] = useState<7 | 30>(7);
  const [sponsors, setSponsors] = useState(props.sponsors);
  const [msg, setMsg] = useState("");
  const rows = range === 7 ? props.rows7 : props.rows30;
  const tot = useMemo(() => rows.reduce((a, r) => ({ views: a.views + r.views, clicks: a.clicks + r.clicks, wa: a.wa + r.wa }), { views: 0, clicks: 0, wa: 0 }), [rows]);
  const max = Math.max(1, ...props.daily.map((d) => d.clicks + d.wa));
  const today = new Date().toISOString().slice(0, 10);
  const booked = sponsors.filter((s) => s.until >= today).reduce((n, s) => n + (s.priceAed ?? 0), 0);

  const save = async (body: unknown) => {
    const r = await fetch("/api/admin/sponsors", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    const j = (await r.json().catch(() => ({}))) as { sponsors?: Sponsor[]; error?: string };
    if (!r.ok) return setMsg(j.error ?? "Could not save");
    setSponsors(j.sponsors ?? []);
    setMsg("Saved");
  };

  const sponsorStats = (id: string) => {
    const rs = props.rows30.filter((r) => r.label === id && r.slot.includes("sponsor"));
    return { views: rs.reduce((n, r) => n + r.views, 0), clicks: rs.reduce((n, r) => n + r.clicks, 0) };
  };

  return (
    <main className="admin-in mx-auto max-w-[1240px] space-y-6 px-4 py-5 md:px-8 md:py-8">
      <AdminPageHeader
        title="Money"
        description="What people see and tap: offers, add-on services, sponsor cards and WhatsApp. Use it to price sponsorships and to move what works higher."
        actions={
          <div className="flex gap-1 rounded-full bg-muted p-1">
            {([7, 30] as const).map((n) => (
              <button key={n} onClick={() => setRange(n)} className={`rounded-full px-3 py-1.5 text-[13px] font-semibold ${range === n ? "bg-white shadow-sm" : "text-muted-foreground"}`}>
                {n} days
              </button>
            ))}
          </div>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label={`WhatsApp taps · ${range}d`} value={tot.wa} icon={MessageCircle} tone="brand" />
        <StatCard label={`Offer & add-on taps · ${range}d`} value={tot.clicks} icon={MousePointerClick} hint={`${pct(tot.clicks, tot.views)} of ${tot.views} views`} />
        <StatCard label="Reservations · 30d" value={props.reservations.count} icon={CalendarCheck} hint={`AED ${props.reservations.feesAed.toLocaleString()} fees paid`} tone="fresh" />
        <StatCard label="Sponsors booked / month" value={`AED ${booked.toLocaleString()}`} icon={Megaphone} hint={`${sponsors.filter((s) => s.until >= today).length} live`} tone="warn" />
      </div>

      <Card className="p-5">
        <p className="text-[14px] font-bold">Last 14 days</p>
        <div className="mt-4 flex h-[120px] items-end gap-1.5">
          {props.daily.map((d) => (
            <div key={d.d} className="flex flex-1 flex-col items-center gap-1" title={`${d.d}: ${d.clicks} taps, ${d.wa} WhatsApp`}>
              <div className="flex w-full flex-col justify-end" style={{ height: 100 }}>
                <div className="w-full rounded-t bg-[#25D366]" style={{ height: `${(d.wa / max) * 100}%` }} />
                <div className="w-full bg-[#ff5a36]" style={{ height: `${(d.clicks / max) * 100}%` }} />
              </div>
              <span className="text-[10px] text-muted-foreground">{d.d.slice(8)}</span>
            </div>
          ))}
        </div>
        <p className="mt-3 flex gap-4 text-[12px] text-muted-foreground">
          <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-[#ff5a36]" /> Offer / add-on taps</span>
          <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-[#25D366]" /> WhatsApp taps</span>
        </p>
      </Card>

      <Card className="overflow-hidden p-0">
        <p className="px-5 pt-5 text-[14px] font-bold">Where taps come from</p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-[13.5px]">
            <thead className="bg-muted/50 text-left text-[12px] uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-5 py-2.5">Place on site</th>
                <th className="px-3 py-2.5">What</th>
                <th className="px-3 py-2.5 text-right">Seen</th>
                <th className="px-3 py-2.5 text-right">Taps</th>
                <th className="px-3 py-2.5 text-right">Tap rate</th>
                <th className="px-5 py-2.5 text-right">WhatsApp</th>
              </tr>
            </thead>
            <tbody>
              {rows.slice(0, 60).map((r) => (
                <tr key={`${r.slot}|${r.label}`} className="border-t">
                  <td className="px-5 py-2.5 font-medium">{slotName(r.slot)}</td>
                  <td className="max-w-[320px] truncate px-3 py-2.5 text-muted-foreground">{r.label}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums">{r.views || "—"}</td>
                  <td className="px-3 py-2.5 text-right font-semibold tabular-nums">{r.clicks || "—"}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums">{r.views ? pct(r.clicks, r.views) : "—"}</td>
                  <td className="px-5 py-2.5 text-right tabular-nums">{r.wa || "—"}</td>
                </tr>
              ))}
              {!rows.length && (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-muted-foreground">No events yet. They start as soon as people see offers and add-ons.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="p-5">
        <p className="text-[14px] font-bold">Sponsors</p>
        <p className="mt-1 text-[13px] text-muted-foreground">Other brands that pay a fixed monthly fee for a labelled card in the search rail and the phone add-on strip. Pick brands a new renter needs (SIM, movers, furniture rental, cleaning, remittance), never other rental sites.</p>
        <div className="mt-4 space-y-2">
          {sponsors.map((s) => {
            const st = sponsorStats(s.id);
            const report = `${s.name} on Stayshay, last 30 days: ${st.views} views, ${st.clicks} clicks (${pct(st.clicks, st.views)}). Live until ${s.until}.`;
            return (
              <div key={s.id} className="flex flex-wrap items-center gap-3 rounded-xl border p-3">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{s.name} · {s.title}</p>
                  <p className="text-[12.5px] text-muted-foreground">
                    {s.until >= today ? `Live until ${s.until}` : `Ended ${s.until}`} · {s.priceAed ? `AED ${s.priceAed}/mo · ` : ""}30d: {st.views} views, {st.clicks} clicks
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={() => void navigator.clipboard.writeText(report).then(() => setMsg("Report copied"))}>Copy report</Button>
                <Button variant="outline" size="sm" onClick={() => void save({ remove: s.id })}>Remove</Button>
              </div>
            );
          })}
        </div>
        <form
          className="mt-4 grid gap-2 md:grid-cols-3"
          onSubmit={(e) => {
            e.preventDefault();
            const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
            void save({ sponsor: f }).then(() => (e.target as HTMLFormElement).reset());
          }}
        >
          <Input name="name" placeholder="Brand (e.g. du)" required />
          <Input name="title" placeholder="Headline (e.g. Free SIM for new movers)" required />
          <Input name="line" placeholder="One line" />
          <Input name="href" placeholder="https:// link" required />
          <Input name="photo" placeholder="Image (https:// or /photos/…)" />
          <Input name="tag" placeholder="Badge (e.g. 10% OFF)" />
          <Input name="until" type="date" required />
          <Input name="priceAed" type="number" placeholder="AED per month" />
          <Button type="submit">Add sponsor</Button>
        </form>
        {msg && <p className="mt-2 text-[13px] text-muted-foreground">{msg}</p>}
      </Card>
    </main>
  );
}
