import { adminAllowed } from "@/lib/admin-guard";
import { readUsers } from "@/lib/auth";
import { readLeads } from "@/lib/store";
import { readRideBookings } from "@/lib/ride-bookings";
import { readReservations } from "@/lib/reservations";

export const dynamic = "force-dynamic";

/**
 * Admin: every person we can reach again, one row per email/phone, as CSV for campaigns (email tools, WhatsApp lists).
 * Columns say what they asked for and whether they opted in to marketing emails: only mail "opted_in=yes" rows
 * with promotions; the others asked for one thing (a viewing, a ride) and may only be followed up about it.
 * ?optin=1 returns only opted-in rows.
 */
export async function GET(req: Request) {
  if (!(await adminAllowed())) return new Response("unauthorized", { status: 401 });
  const onlyOptIn = new URL(req.url).searchParams.get("optin") === "1";
  const [users, leads, rides, reservations] = await Promise.all([readUsers(), readLeads(), readRideBookings().catch(() => []), readReservations().catch(() => [])]);
  type Row = { email: string; phone: string; name: string; first_seen: string; last_seen: string; interests: Set<string>; source: string; opted_in: boolean; account: boolean };
  const rows = new Map<string, Row>();
  const keyOf = (email: string, phone: string) => (email ? `e:${email}` : phone ? `p:${phone}` : "");
  const add = (r: { email?: string | null; phone?: string | null; name?: string; at: string; interest: string; source?: string | null; optIn?: boolean; account?: boolean }) => {
    const email = (r.email ?? "").trim().toLowerCase();
    const phone = (r.phone ?? "").replace(/\D/g, "");
    if (!email && phone.length < 9) return;
    // Merge on email first, then phone.
    const k = (email && rows.has(`e:${email}`) && `e:${email}`) || (phone && rows.has(`p:${phone}`) && `p:${phone}`) || keyOf(email, phone);
    const cur = rows.get(k);
    if (!cur) {
      rows.set(k, { email, phone, name: r.name ?? "", first_seen: r.at, last_seen: r.at, interests: new Set([r.interest]), source: r.source ?? "", opted_in: !!r.optIn, account: !!r.account });
      if (email && phone) rows.set(`p:${phone}`, rows.get(k)!);
      return;
    }
    cur.email ||= email;
    cur.phone ||= phone;
    cur.name ||= r.name ?? "";
    cur.source ||= r.source ?? "";
    if (r.at < cur.first_seen) cur.first_seen = r.at;
    if (r.at > cur.last_seen) cur.last_seen = r.at;
    cur.interests.add(r.interest);
    cur.opted_in ||= !!r.optIn;
    cur.account ||= !!r.account;
  };
  for (const u of users) add({ email: u.email, phone: u.phone, name: u.name, at: u.createdAt, interest: "account", source: u.signupSrc, optIn: u.marketingOptIn, account: true });
  for (const l of leads) {
    const d = l.data as Record<string, unknown>;
    const interest = l.kind === "ride" ? "ride" : l.kind === "alert" ? `deal-alerts${d.want ? `:${d.want}` : ""}` : `${l.kind}${d.type ? `:${d.type}` : ""}`;
    add({ email: l.email ?? (typeof d.email === "string" ? d.email : null), phone: l.phone, name: l.name, at: l.createdAt, interest, source: l.src, optIn: l.kind === "alert" });
  }
  for (const b of rides) add({ email: b.email, phone: b.phone, name: b.name, at: b.createdAt, interest: `ride:${b.mode}`, source: b.src });
  for (const r of reservations) add({ email: r.email, phone: r.phone, name: r.name, at: r.createdAt, interest: `reservation:${r.type}`, source: r.src });

  const uniq = [...new Set(rows.values())].filter((r) => !onlyOptIn || r.opted_in).sort((a, b) => b.last_seen.localeCompare(a.last_seen));
  const cell = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  const csv = [
    "email,phone,name,opted_in,has_account,interests,source,first_seen,last_seen",
    ...uniq.map((r) => [r.email, r.phone ? `+${r.phone}` : "", r.name, r.opted_in ? "yes" : "no", r.account ? "yes" : "no", [...r.interests].join(" | "), r.source, r.first_seen.slice(0, 10), r.last_seen.slice(0, 10)].map(cell).join(",")),
  ].join("\n");
  return new Response(csv, { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="stayshay-contacts-${new Date().toISOString().slice(0, 10)}.csv"`, "cache-control": "no-store" } });
}
