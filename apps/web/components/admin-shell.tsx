"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  Banknote, Bell, BedDouble, Building2, CalendarCheck, Car, MapPin, ExternalLink, Flame, Gift, Handshake, Inbox, KeyRound, LogOut, Megaphone, Menu, MoreHorizontal, MousePointerClick, Star, UserRoundSearch, Users, Wallet, MessagesSquare,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { Logo } from "./ui";
import { Shay } from "./shay";

export type ConsoleTab = "inbox" | "listings" | "tenancies" | "roommates" | "people" | "announcements";
export type AdminCounts = { suppliers?: number; visits?: number; inbox: number; listings: number; tenancies: number; roommates: number };

type Item = { key: string; label: string; icon: LucideIcon; href: string; tab?: ConsoleTab; count?: keyof AdminCounts; hint?: string };

export const CONSOLE_ITEMS: Item[] = [
  { key: "inbox", label: "Inbox", icon: Inbox, href: "/admin?tab=inbox", tab: "inbox", count: "inbox", hint: "New leads and requests" },
  { key: "listings", label: "Listings", icon: BedDouble, href: "/admin?tab=listings", tab: "listings", count: "listings", hint: "Approve, edit, mark rented" },
  { key: "tenancies", label: "Tenancies", icon: KeyRound, href: "/admin?tab=tenancies", tab: "tenancies", count: "tenancies", hint: "Who lives where, renewals" },
  { key: "roommates", label: "Roommates", icon: UserRoundSearch, href: "/admin?tab=roommates", tab: "roommates", count: "roommates", hint: "Profiles and matches" },
  { key: "people", label: "People", icon: Users, href: "/admin?tab=people", tab: "people", hint: "Accounts and contacts" },
  { key: "announcements", label: "Announcements", icon: Megaphone, href: "/admin?tab=announcements", tab: "announcements", hint: "Site bar and broadcasts" },
];
const MORE_ITEMS: Item[] = [
  { key: "reservations", label: "Reservations", icon: CalendarCheck, href: "/admin/reservations", count: "visits" },
  { key: "suppliers", label: "Cars, drivers & care", icon: Car, href: "/admin/suppliers", count: "suppliers" },
  { key: "agencies", label: "Agencies", icon: Building2, href: "/admin/agencies" },
  { key: "settings", label: "City & region", icon: MapPin, href: "/admin/settings" },
  { key: "apartments", label: "Apartment manager", icon: Building2, href: "/admin/apartments" },
  { key: "referrals", label: "Referrals & partners", icon: Handshake, href: "/admin/referrals" },
  { key: "manager", label: "Owners overview", icon: Users, href: "/admin/manager" },
  { key: "community", label: "Community & passes", icon: MessagesSquare, href: "/admin/community" },
  { key: "presales", label: "Move-in presales", icon: Banknote, href: "/admin/presales" },
  { key: "rides", label: "Rides & cars", icon: Car, href: "/admin/rides" },
  { key: "sales", label: "Homes for sale", icon: Flame, href: "/admin/sales" },
  { key: "projects", label: "Partner projects", icon: Gift, href: "/admin/projects" },
  { key: "reviews", label: "Reviews", icon: Star, href: "/admin/reviews" },
  { key: "wallet", label: "Wallet", icon: Wallet, href: "/admin/wallet" },
  { key: "money", label: "Conversions & money", icon: Banknote, href: "/admin/money" },
  { key: "fleet", label: "Fleet & prices", icon: Car, href: "/admin/fleet" },
  { key: "clicks", label: "Click map", icon: MousePointerClick, href: "/admin/clicks" },
];
const ALL = [...CONSOLE_ITEMS, ...MORE_ITEMS];

const CountsCtx = createContext<(c: AdminCounts) => void>(() => {});
/** The console reports live counts (after approvals, replies…) so the sidebar badges stay current. */
export const useReportAdminCounts = () => useContext(CountsCtx);

export function useConsoleTab(): [ConsoleTab, (t: ConsoleTab) => void] {
  const params = useSearchParams();
  const t = params.get("tab") as ConsoleTab | null;
  const tab = t && CONSOLE_ITEMS.some((i) => i.tab === t) ? t : "inbox";
  // Native history keeps the console's client state; Next syncs useSearchParams with it.
  const set = (next: ConsoleTab) => window.history.pushState(null, "", `/admin?tab=${next}`);
  return [tab, set];
}

function useActiveKey() {
  const path = usePathname();
  const params = useSearchParams();
  if (path === "/admin") return params.get("tab") ?? "inbox";
  return MORE_ITEMS.find((i) => path.startsWith(i.href))?.key ?? "";
}

function NavLink({ item, active, n, onNavigate }: { item: Item; active: boolean; n?: number; onNavigate?: () => void }) {
  const path = usePathname();
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      onClick={(e) => {
        onNavigate?.();
        if (item.tab && path === "/admin") {
          e.preventDefault();
          window.history.pushState(null, "", item.href);
          window.scrollTo({ top: 0 });
        }
      }}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group relative flex h-10 items-center gap-3 rounded-[12px] px-3 text-[14px] font-medium transition-colors",
        active ? "bg-white text-brand shadow-[0_6px_18px_-10px_rgb(0_0_0/0.5)]" : "text-white/75 hover:bg-white/[0.07] hover:text-white",
      )}
    >
      <Icon className={cn("size-[18px]", active ? "text-fresh" : "text-white/55 group-hover:text-white/90")} strokeWidth={2} />
      <span className="truncate">{item.label}</span>
      {n ? (
        <span className={cn("ml-auto min-w-5 rounded-full px-1.5 py-0.5 text-center text-[11px] font-bold leading-none", active ? "bg-fresh text-white" : "bg-[#6ee7b7] text-brand-deep")}>{n}</span>
      ) : null}
    </Link>
  );
}

function SidebarBody({ counts, onNavigate }: { counts: AdminCounts; onNavigate?: () => void }) {
  const active = useActiveKey();
  const router = useRouter();
  return (
    <div className="admin-sidebar flex h-full flex-col text-white">
      <div className="flex items-center gap-2.5 px-5 pb-4 pt-5">
        <Logo light size={28} />
        <span className="rounded-full bg-white/12 px-2 py-0.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#8fe3bd]">Admin</span>
      </div>
      <nav className="flex-1 space-y-6 overflow-y-auto px-3 pb-4" aria-label="Admin sections">
        <div className="space-y-1">
          <p className="px-3 pb-1 text-[11px] font-bold uppercase tracking-[0.14em] text-white/40">Run the marketplace</p>
          {CONSOLE_ITEMS.map((i) => (
            <NavLink key={i.key} item={i} active={active === i.key} n={i.count ? counts[i.count] : undefined} onNavigate={onNavigate} />
          ))}
        </div>
        <div className="space-y-1">
          <p className="px-3 pb-1 text-[11px] font-bold uppercase tracking-[0.14em] text-white/40">Grow</p>
          {MORE_ITEMS.map((i) => (
            <NavLink key={i.key} item={i} active={active === i.key} n={i.count ? counts[i.count] : undefined} onNavigate={onNavigate} />
          ))}
        </div>
      </nav>
      <div className="m-3 rounded-[18px] border border-white/10 bg-white/[0.06] p-3.5">
        <div className="flex items-center gap-3">
          <Shay size={38} mood="happy" />
          <div className="min-w-0 leading-tight">
            <p className="text-[13px] font-semibold">Shay is on duty</p>
            <p className="text-[12px] text-white/55">Leads alert on Telegram</p>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <a href="/" target="_blank" className="flex h-8 items-center justify-center gap-1.5 rounded-full bg-white/10 text-[12.5px] font-semibold hover:bg-white/15">
            <ExternalLink className="size-3.5" /> Site
          </a>
          <button
            onClick={async () => {
              await fetch("/api/admin/login", { method: "DELETE" });
              router.refresh();
            }}
            className="flex h-8 items-center justify-center gap-1.5 rounded-full bg-white/10 text-[12.5px] font-semibold hover:bg-white/15"
          >
            <LogOut className="size-3.5" /> Sign out
          </button>
        </div>
      </div>
    </div>
  );
}

const greeting = () => {
  const h = Number(new Date().toLocaleString("en-US", { hour: "numeric", hour12: false, timeZone: "Asia/Dubai" }));
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
};

export function AdminShell({ initialCounts, children }: { initialCounts: AdminCounts; children: React.ReactNode }) {
  const [counts, setCounts] = useState(initialCounts);
  // The console only knows its own numbers: keep the others.
  const report = useCallback((c: AdminCounts) => setCounts((x) => ({ ...x, ...c })), []);
  const [open, setOpen] = useState(false);
  const [hello, setHello] = useState("");
  const active = useActiveKey();
  const current = ALL.find((i) => i.key === active);
  const [today, setToday] = useState("Dubai");
  useEffect(() => {
    setHello(greeting());
    setToday(new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "short", timeZone: "Asia/Dubai" }));
  }, []);
  const total = counts.inbox + counts.listings + counts.roommates + (counts.suppliers ?? 0);
  const bottom = CONSOLE_ITEMS.filter((i) => ["inbox", "listings", "tenancies", "roommates"].includes(i.key));

  return (
    <CountsCtx.Provider value={report}>
      <div className="admin-app min-h-screen bg-surface">
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] lg:block">
          <SidebarBody counts={counts} />
        </aside>

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetContent side="left" className="w-[86%] max-w-[300px] gap-0 border-0 p-0 [&>button]:text-white">
            <SheetTitle className="sr-only">Admin menu</SheetTitle>
            <SheetDescription className="sr-only">Every section of the Stayshay admin</SheetDescription>
            <SidebarBody counts={counts} onNavigate={() => setOpen(false)} />
          </SheetContent>
        </Sheet>

        <div className="lg:pl-[264px]">
          <header className="sticky top-0 z-30 border-b border-border/80 bg-white/85 backdrop-blur-xl">
            <div className="mx-auto flex h-14 max-w-[1240px] items-center gap-3 px-4 md:h-16 md:px-8">
              <button onClick={() => setOpen(true)} className="-ml-1 grid size-10 place-items-center rounded-full hover:bg-surface lg:hidden" aria-label="Open menu">
                <Menu className="size-5" />
              </button>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[15px] font-bold leading-tight tracking-[-0.01em] md:text-[16px]">{hello ? `${hello} 👋` : "Stayshay admin"}</p>
                <p className="truncate text-[12px] font-medium text-muted-foreground">
                  {today} · <span className="text-ink-2">{current?.label ?? "Admin"}</span>
                </p>
              </div>
              <span className="relative grid size-10 place-items-center rounded-full bg-surface text-brand" title={`${total} things need you`}>
                <Bell className="size-[18px]" />
                {total ? <span className="absolute right-1.5 top-1.5 grid min-w-4 place-items-center rounded-full bg-fresh px-1 text-[10px] font-bold leading-4 text-white">{total}</span> : null}
              </span>
            </div>
          </header>

          <div className="pb-24 lg:pb-0">{children}</div>
        </div>

        {/* Mobile bottom tab bar: the four daily jobs + everything else. */}
        <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden" aria-label="Admin quick sections">
          <div className="grid grid-cols-5">
            {bottom.map((i) => {
              const Icon = i.icon;
              const on = active === i.key;
              const n = i.count ? counts[i.count] : 0;
              return (
                <BottomLink key={i.key} item={i}>
                  <span className={cn("relative grid h-7 w-12 place-items-center rounded-full transition-colors", on ? "bg-mint text-brand" : "text-muted-foreground")}>
                    <Icon className="size-[19px]" strokeWidth={on ? 2.4 : 2} />
                    {n ? <span className="absolute -right-0.5 -top-1 min-w-4 rounded-full bg-fresh px-1 text-center text-[10px] font-bold leading-4 text-white">{n}</span> : null}
                  </span>
                  <span className={cn("text-[11px]", on ? "font-bold text-brand" : "font-medium text-muted-foreground")}>{i.label}</span>
                </BottomLink>
              );
            })}
            <button onClick={() => setOpen(true)} className="flex h-16 flex-col items-center justify-center gap-1">
              <span className={cn("grid h-7 w-12 place-items-center rounded-full", !bottom.some((b) => b.key === active) ? "bg-mint text-brand" : "text-muted-foreground")}>
                <MoreHorizontal className="size-[19px]" />
              </span>
              <span className="text-[11px] font-medium text-muted-foreground">More</span>
            </button>
          </div>
        </nav>
      </div>
    </CountsCtx.Provider>
  );
}

function BottomLink({ item, children }: { item: Item; children: React.ReactNode }) {
  const path = usePathname();
  return (
    <Link
      href={item.href}
      onClick={(e) => {
        if (item.tab && path === "/admin") {
          e.preventDefault();
          window.history.pushState(null, "", item.href);
          window.scrollTo({ top: 0 });
        }
      }}
      className="flex h-16 flex-col items-center justify-center gap-1"
    >
      {children}
    </Link>
  );
}

/** Page heading used across admin sections. */
export function AdminPageHeader({ title, description, actions }: { title: string; description?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-[22px] font-extrabold tracking-[-0.02em] md:text-[26px]">{title}</h1>
        {description ? <p className="mt-1 text-[13.5px] text-muted-foreground md:text-[14px]">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

/** KPI tile: a number, a label, an icon, optional tone. */
export function StatCard({ label, value, icon: Icon, tone = "default", hint }: { label: string; value: React.ReactNode; icon: LucideIcon; tone?: "default" | "fresh" | "warn" | "brand"; hint?: string }) {
  const tones = {
    default: "bg-white ring-1 ring-border",
    fresh: "bg-white ring-1 ring-fresh/30",
    warn: "bg-white ring-1 ring-[#f0d9b8]",
    brand: "admin-sidebar text-white",
  } as const;
  const iconTone = { default: "bg-surface text-brand", fresh: "bg-mint text-fresh", warn: "bg-warn-bg text-warn", brand: "bg-white/12 text-[#8fe3bd]" }[tone];
  return (
    <div className={cn("h-full rounded-[18px] p-4 shadow-[0_8px_24px_-20px_rgb(18_61_46/0.4)]", tones[tone])}>
      <div className="flex items-start justify-between gap-2">
        <p className={cn("text-[12.5px] font-medium", tone === "brand" ? "text-white/70" : "text-muted-foreground")}>{label}</p>
        <span className={cn("grid size-8 place-items-center rounded-full", iconTone)}>
          <Icon className="size-4" />
        </span>
      </div>
      <p className="font-figure mt-1 text-[26px] font-extrabold leading-none tracking-[-0.03em] md:text-[28px]">{value}</p>
      {hint ? <p className={cn("mt-1.5 text-[12px]", tone === "brand" ? "text-white/55" : "text-muted-foreground")}>{hint}</p> : null}
    </div>
  );
}
