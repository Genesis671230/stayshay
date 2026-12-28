import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, CalendarCheck, Gift, Home, Inbox, MessageCircle, Plus, Shield, Users, Wallet } from "lucide-react";
import { AREA_BY_SLUG, LAYOUT_LABEL, SPACE_LABEL, TYPE_LABEL, portfolioReport, type SpaceKind } from "@stayshay/core";
import { walletEnabled } from "@/lib/wallet";
import { Header } from "@/components/header";
import { Footer } from "@/components/sections";
import { bookingPath } from "@/lib/booking-link";
import { AccountHome, type MyRequest, type MyRide } from "@/components/account-home";
import { MarketplaceProvider } from "@/components/marketplace";
import { ProfileCard, SignOut } from "@/components/account-profile";
import { currentUser, toPublic } from "@/lib/auth";
import { ownerData } from "@/lib/owner";
import { readRideBookings } from "@/lib/ride-bookings";
import { rideLive } from "@/lib/ride-format";
import { getAllListings, readLeads, slim, type LeadRecord } from "@/lib/store";
import { ownerData as managerData } from "@/lib/manager";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your account", robots: { index: false, follow: false } };

const STATUS: Record<string, [string, string]> = {
  live: ["Live", "bg-[#dff6ea] text-[#0f6b3c]"],
  pending_review: ["In review", "bg-[#fff4d6] text-[#8a5a14]"],
  draft: ["Draft", "bg-surface text-muted"],
  reserved: ["Reserved", "bg-[#e7effc] text-[#24508f]"],
  rented: ["Rented", "bg-[#e7effc] text-[#24508f]"],
  expired: ["Expired", "bg-surface text-muted"],
  reported: ["Paused", "bg-[#fde8e4] text-[#9a3412]"],
};
const RES: Record<string, string> = { pending_payment: "Awaiting payment", reserved: "Reserved (free)", paid: "Paid · reserved", cancelled: "Cancelled", refunded: "Refunded" };
const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
const area = (s: string) => AREA_BY_SLUG.get(s)?.name ?? s;

function Section({ id, title, action, children }: { id?: string; title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-[20px] font-bold tracking-[-0.01em] md:text-[28px]">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ complete?: string }> }) {
  const u = await currentUser();
  if (!u) redirect("/login?next=/account");
  const { complete } = await searchParams;
  const me = toPublic(u);
  const [{ listings, requests, reservations, reservedOnMine }, mgr, allRides, leads, homes] = await Promise.all([ownerData(u.id, u.email), managerData(u.id), readRideBookings(), readLeads(), getAllListings()]);
  const today = new Date().toISOString().slice(0, 10);
  const apts = portfolioReport(mgr.properties, mgr.tenants, mgr.payments, today.slice(0, 7), today);
  const links = [
    { href: "/messages", label: "Messages", icon: MessageCircle },
    { href: "/swipe", label: "Roommate Swipe", icon: Users },
    { href: "/deals", label: "Today’s deals", icon: Home },
    ...(walletEnabled() ? [{ href: "/wallet", label: "Wallet", icon: Wallet }] : []),
    { href: "/account/referrals", label: "Refer & earn", icon: Gift },
    ...(me.admin ? [{ href: "/admin", label: "Admin", icon: Shield }] : []),
  ];

  const rides: MyRide[] = allRides.filter((b) => b.userId === u.id && b.key).slice(0, 20).map((b) => ({ ride: rideLive(b), k: b.key! }));
  const text = (l: LeadRecord, k: string) => (typeof l.data[k] === "string" ? (l.data[k] as string) : "");
  const asked: MyRequest[] = leads
    .filter((l) => l.userId === u.id && (l.kind === "service" || (l.kind === "inquiry" && l.listingId)))
    .slice(0, 30)
    .map((l) =>
      l.kind === "service"
        ? { id: l.id, title: text(l, "serviceName") || "Home visit", line: [text(l, "area"), text(l, "date") && `for ${day(text(l, "date"))}`, text(l, "time")].filter(Boolean).join(" "), at: day(l.createdAt), status: l.status, href: `/services/${text(l, "service")}` }
        : { id: l.id, title: l.listingTitle || "Home viewing", line: "Viewing", at: day(l.createdAt), status: l.status, href: `/listing/${l.listingId!.toLowerCase()}` },
    );
  const places = (
    <>
        <Section
          id="listings"
          title="My listings"
          action={
            <Link href="/list?new=1" className="inline-flex h-10 items-center gap-1.5 rounded-full bg-brand px-4 text-[13.5px] font-semibold text-white">
              <Plus className="size-4" /> List a place
            </Link>
          }
        >
          {listings.length ? (
            <ul className="grid gap-3 sm:grid-cols-2">
              {listings.map((l) => {
                const [label, tone] = STATUS[l.status ?? "live"] ?? STATUS.live;
                const asks = requests.filter((r) => r.listingId === l.id).length;
                return (
                  <li key={l.id}>
                    <Link href={`/listing/${l.id.toLowerCase()}`} className="flex gap-3 rounded-[16px] border border-line bg-white p-3 hover:border-ink/40">
                      <span className="relative size-20 shrink-0 overflow-hidden rounded-[14px] bg-surface">
                        {l.photos[0] && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={l.photos[0]} alt="" className="h-full w-full object-cover" />
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-bold ${tone}`}>{label}</span>
                        <span className="mt-1 block truncate text-[14.5px] font-semibold">{l.title}</span>
                        <span className="block text-[12.5px] text-muted">
                          {TYPE_LABEL[l.type]} · {area(l.areaSlug)} · AED {l.priceAed.toLocaleString("en-US")}/mo
                        </span>
                        {asks > 0 && <span className="mt-0.5 block text-[12.5px] font-semibold text-brand">{asks} renter request{asks > 1 ? "s" : ""}</span>}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <Link href="/list" className="flex items-center justify-between gap-4 rounded-[16px] border border-dashed border-line-strong bg-white p-5 hover:border-ink/40">
              <span>
                <span className="block text-[15.5px] font-bold">Have a room, bed space or studio?</span>
                <span className="block text-[13.5px] text-muted">List it free in two minutes. Renters’ requests come straight to you here.</span>
              </span>
              <ArrowRight className="size-5 shrink-0" />
            </Link>
          )}
        </Section>

        <Section
          id="apartments"
          title="My apartments"
          action={
            <Link href="/manager" className="inline-flex h-10 items-center gap-1.5 rounded-full border border-line bg-white px-4 text-[13.5px] font-semibold">
              Open manager <ArrowRight className="size-4" />
            </Link>
          }
        >
          <p className="-mt-1 mb-3 text-[13.5px] text-muted">Run a 1BHK, 2BHK or 3BHK as bed spaces, partitions or rooms? Track every space, tenant, rent payment, DEWA and the landlord’s cheques. Free and private.</p>
          {apts.properties.length > 0 && (
            <ul className="mb-3 grid gap-3 sm:grid-cols-2">
              {apts.properties.map((r) => {
                const kinds = r.property.spaces.reduce<Record<string, number>>((a, sp) => ((a[sp.kind] = (a[sp.kind] ?? 0) + 1), a), {});
                return (
                  <li key={r.property.id}>
                    <Link href={`/manager#p=${r.property.id}`} className="block rounded-[16px] border border-line bg-white p-4 hover:border-ink/40">
                      <span className="flex items-center justify-between gap-2">
                        <span className="truncate text-[15px] font-bold">{r.property.name || `${LAYOUT_LABEL[r.property.layout]} in ${area(r.property.areaSlug)}`}</span>
                        <span className="shrink-0 rounded-full bg-mint px-2 py-0.5 text-[11px] font-bold text-brand">{LAYOUT_LABEL[r.property.layout]}</span>
                      </span>
                      <span className="mt-1 block text-[12.5px] text-muted">
                        {Object.entries(kinds).map(([k, n]) => `${n} ${SPACE_LABEL[k as SpaceKind].toLowerCase()}${n > 1 ? "s" : ""}`).join(" · ") || "No spaces yet"}
                      </span>
                      <span className="mt-2 flex gap-4 text-[13px]">
                        <span><b>{r.occupied}</b>/{r.spaces} filled</span>
                        <span>AED <b>{Math.round(r.collected).toLocaleString("en-US")}</b> of {Math.round(r.expected).toLocaleString("en-US")} collected</span>
                      </span>
                      {r.vacant.length > 0 && <span className="mt-1 block text-[12.5px] font-semibold text-[#b4400b]">{r.vacant.length} empty — list it on Stayshay</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
          <div className="flex flex-wrap gap-2">
            {(["1bhk", "2bhk", "3bhk", "studio", "villa"] as const).map((k) => (
              <Link key={k} href={`/manager#new=${k}`} className="inline-flex h-10 items-center gap-1.5 rounded-full bg-brand px-4 text-[13.5px] font-semibold text-white hover:brightness-110">
                <Plus className="size-4" /> {LAYOUT_LABEL[k]}
              </Link>
            ))}
          </div>
        </Section>

    </>
  );
  const incoming = (
    <>
        {(listings.length > 0 || requests.length > 0) && (
          <Section id="requests" title="Requests from renters">
            {requests.length + reservedOnMine.length ? (
              <ul className="divide-y divide-line rounded-[16px] border border-line bg-white">
                {reservedOnMine.map((r) => (
                  <li key={r.id} className="flex items-center gap-3 p-4">
                    <CalendarCheck className="size-5 shrink-0 text-brand" />
                    <span className="min-w-0 flex-1 text-[14px]">
                      <b>{r.name}</b> reserved <span className="text-muted">{r.listingTitle}</span>
                      <span className="block text-[12.5px] text-muted">
                        Move-in {r.moveIn} · {RES[r.status]} · {day(r.createdAt)}
                      </span>
                    </span>
                    <a href={`https://wa.me/${r.phone}`} target="_blank" rel="noopener noreferrer" className="h-9 shrink-0 rounded-full bg-whatsapp px-3.5 text-[13px] font-semibold leading-9 text-white">
                      WhatsApp
                    </a>
                  </li>
                ))}
                {requests.map((r) => (
                  <li key={r.id} className="flex items-center gap-3 p-4">
                    <Inbox className="size-5 shrink-0 text-muted" />
                    <span className="min-w-0 flex-1 text-[14px]">
                      <b>{r.name}</b> {r.kind === "reservation" ? "started a reservation for" : "wants to view"} <span className="text-muted">{r.listingTitle}</span>
                      <span className="block truncate text-[12.5px] text-muted">
                        {r.moveIn && `Move-in ${r.moveIn} · `}
                        {day(r.at)}
                        {r.message && ` · “${r.message}”`}
                      </span>
                    </span>
                    {r.phone && (
                      <a href={`https://wa.me/${r.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="h-9 shrink-0 rounded-full bg-whatsapp px-3.5 text-[13px] font-semibold leading-9 text-white">
                        Reply
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-[16px] border border-line bg-white p-5 text-[14px] text-muted">No requests yet. When a renter asks about or reserves one of your places, it shows up here with their WhatsApp.</p>
            )}
          </Section>
        )}

    </>
  );
  const held = (
    <>
        <Section id="reservations" title="My reservations">
          {reservations.length ? (
            <ul className="divide-y divide-line rounded-[16px] border border-line bg-white">
              {reservations.map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-3 p-4 text-[14px]">
                  <Link href={bookingPath(r.id)} className="min-w-0">
                    <b className="block truncate">{r.listingTitle}</b>
                    <span className="text-[12.5px] text-muted">
                      Ref {r.id} · move-in {r.moveIn} · {r.feeAed ? `AED ${r.feeAed}` : "free"}
                    </span>
                  </Link>
                  {r.status === "pending_payment" && r.checkoutUrl ? (
                    <a href={r.checkoutUrl} className="h-9 shrink-0 rounded-full bg-brand px-3.5 text-[13px] font-semibold leading-9 text-white">
                      Pay to reserve
                    </a>
                  ) : (
                    <span className="shrink-0 rounded-full bg-surface px-3 py-1 text-[12px] font-semibold">{RES[r.status]}</span>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <Link href="/deals" className="flex items-center justify-between rounded-[16px] border border-line bg-white p-5 text-[14px] hover:border-ink/40">
              <span>
                <b className="block text-[15px]">No reservations yet</b>
                <span className="text-muted">Found a place you like? Tap “Reserve now” on it to hold it before someone else does.</span>
              </span>
              <ArrowRight className="size-5 shrink-0" />
            </Link>
          )}
        </Section>

    </>
  );
  const more = (
    <div className="border-t border-line pt-4">
      {links.map(({ href, label, icon: I }) => (
        <Link key={href} href={href} className="flex h-11 items-center gap-3 rounded-[12px] px-4 text-[16px] text-ink-2 transition hover:bg-surface hover:text-ink">
          <I className="size-5" aria-hidden /> {label}
        </Link>
      ))}
      <div className="px-4 pt-3"><SignOut /></div>
    </div>
  );

  return (
    <MarketplaceProvider listings={slim(homes)} syncUrl={false}>
      <Header />
      <main>
        <AccountHome
          name={me.name.split(" ")[0]}
          profile={<ProfileCard user={me} complete={complete === "1"} />}
          rides={rides}
          requests={asked}
          count={{ reservations: reservations.length, incoming: requests.length + reservedOnMine.length, places: listings.length + apts.properties.length }}
          reservations={held}
          incoming={incoming}
          places={places}
          more={more}
        />
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
