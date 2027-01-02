"use client";

import { CityPicker } from "@/components/city";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { Icon, Logo } from "./ui";
import { GROUP_LABEL, SERVICES } from "@/lib/services";
import { trackClick } from "./track";
import { AskPanel } from "./ask-panel";
import { NavSearchPill } from "./nav-search";
import { CategoryStrip, showsCategories } from "./category-strip";
import { isRidePath } from "./mobile-nav";

type Tile = { label: string; href: string; hint: string; photo: string };

const RENT: Tile[] = [
  {
    label: "Bed spaces",
    href: "/rent/bed-space",
    hint: "A bed in a shared room",
    photo: "/photos/bed-space.jpg",
  },
  {
    label: "Partitions",
    href: "/rent/partitions",
    hint: "Your own closed-off space",
    photo: "/photos/partition.jpg",
  },
  {
    label: "Private rooms",
    href: "/rent/rooms",
    hint: "A whole room in a shared flat",
    photo: "/photos/room.jpg",
  },
  {
    label: "Studios",
    href: "/rent/studios",
    hint: "Your own place, monthly",
    photo: "/photos/studio.jpg",
  },
  {
    label: "Family 1–3BHK",
    href: "/family",
    hint: "Apartments found for you",
    photo: "/photos/living.jpg",
  },
  {
    label: "Near the metro",
    href: "/metro",
    hint: "Pick your station",
    photo: "/photos/metro-station.jpg",
  },
  {
    label: "Ladies only",
    href: "/rent/bed-space/ladies",
    hint: "Female-only flats",
    photo: "/photos/ladies.jpg",
  },
  {
    label: "New in the UAE",
    href: "/move",
    hint: "Your first home, before you land",
    photo: "/photos/executive.jpg",
  },
  {
    label: "Best neighbourhoods",
    href: "/neighbourhoods",
    hint: "Marina, Downtown, Palm & more",
    photo: "/photos/areas/dubai-marina.jpg",
  },
];

const COMMUNITY: Tile[] = [
  {
    label: "Communities",
    href: "/community",
    hint: "Your neighbourhood’s group",
    photo: "/photos/roommates.jpg",
  },
  {
    label: "Roommates",
    href: "/roommates",
    hint: "People looking to share",
    photo: "/photos/couples.jpg",
  },
  {
    label: "Families",
    href: "/family",
    hint: "1–3BHK and family sharing",
    photo: "/photos/living.jpg",
  },
  {
    label: "Free tools",
    href: "/tools",
    hint: "Fair rent, budget, move-in cost",
    photo: "/photos/manager.jpg",
  },
  {
    label: "Guides",
    href: "/blog",
    hint: "Visas, schools, work, travel",
    photo: "/photos/area-deira.jpg",
  },
  {
    label: "For owners",
    href: "/manager",
    hint: "List and manage your place",
    photo: "/photos/partners.jpg",
  },
];

// Kept inline so the full portfolio data never ships in the header bundle.
const FEATURED = [
  {
    slug: "villa-velora",
    name: "Villa Velora",
    category: "Villa",
    location: "Jumeirah Islands",
    cover: "/work/villa-velora/facade.jpg",
  },
  {
    slug: "balqis-penthouse",
    name: "Balqis Penthouse",
    category: "Penthouse",
    location: "Palm Jumeirah",
    cover: "/work/balqis-penthouse/01.webp",
  },
  {
    slug: "villa-arterra",
    name: "Villa Arterra",
    category: "Villa",
    location: "Palm Jumeirah",
    cover: "/work/villa-arterra/01.webp",
  },
  {
    slug: "the-steakhouse",
    name: "The Steakhouse",
    category: "Restaurant",
    location: "Erbil, Iraq",
    cover: "/work/the-steakhouse/01.webp",
  },
];
/** Desktop Homes menu: own-door and family homes first (the business focus), shared living after. */
const HOMES_ORDER: Tile[] = ["/rent/studios", "/family", "/move", "/metro", "/neighbourhoods", "/rent/rooms", "/rent/partitions", "/rent/bed-space/ladies", "/rent/bed-space"]
  .map((h) => RENT.find((t) => t.href === h))
  .filter((t): t is Tile => !!t);

const POPULAR_SERVICES = [
  "movers",
  "pickup-truck-dubai",
  "home-cleaning",
  "ac-maintenance",
  "deep-cleaning",
  "villa-renovation",
  "plumbing",
];

type Menu = "homes" | "rides" | "care" | "acct" | null;

const TABS: { key: "homes" | "rides" | "care"; label: string; icon: string; href: string; on: string[] }[] = [
  { key: "homes", label: "Homes", icon: "/visuals/icons/key.webp", href: "/rent/studios", on: ["/", "/rent", "/search", "/family", "/metro", "/move", "/listing", "/areas", "/neighbourhoods"] },
  { key: "rides", label: "Rides", icon: "/visuals/icons/monthly.webp", href: "/rides", on: ["/rides", "/trips", "/events", "/hire", "/supercars", "/new-year", "/flights", "/transfers", "/car-rental", "/car-lift", "/airport-pickup", "/car-service"] },
  { key: "care", label: "Care", icon: "/visuals/icons/care.webp", href: "/care", on: ["/care", "/services"] },
];

const RIDES = [
  { label: "Supercars", hint: "72 cars, your total at once", href: "/supercars", icon: "/visuals/icons/chauffeur.webp" },
  { label: "Airport transfers", hint: "DXB, DWC, AUH and Sharjah", href: "/transfers", icon: "/visuals/icons/airport.webp" },
  { label: "Flight tracker", hint: "Landing time, terminal, bags", href: "/flights", icon: "/visuals/icons/airport.webp" },
  { label: "Monthly car lift", hint: "Same driver to work every day", href: "/car-lift", icon: "/visuals/icons/monthly.webp" },
  { label: "Car rental", hint: "Daily, monthly, with a driver", href: "/car-rental", icon: "/visuals/icons/chauffeur.webp" },
];

const ACCOUNT_LINKS: [string, string, string?][] = [
  ["List your place", "/list", "Free for owners and tenants"],
  ["Renters looking now", "/wanted", "For owners: who needs a home"],
  ["Landlords", "/landlords"],
  ["Buy a home", "/buy", "Off-plan and ready"],
  ["Roommates", "/roommates"],
  ["Guides", "/blog"],
  ["Win AED 500 to 5,000", "/win"],
];

const Trophy = ({ size = 15 }: { size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4ZM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4" />
  </svg>
);

function useMe() {
  const [me, setMe] = useState<{ name: string; picture: string | null } | null>(
    null,
  );
  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((j) => setMe(j.user ?? null))
      .catch(() => {});
  }, []);
  return me;
}

/** A photo tile with a slow zoom and a lime corner arrow on hover. */
function PhotoTile({
  t,
  onClick,
  size = "md",
}: {
  t: Tile;
  onClick?: () => void;
  size?: "sm" | "md";
}) {
  return (
    <Link
      href={t.href}
      onClick={onClick}
      className={`group relative block overflow-hidden rounded-[16px] bg-ink ${size === "sm" ? "h-[88px]" : "h-[118px]"}`}
    >
      <Image
        src={t.photo}
        alt=""
        fill
        sizes="200px"
        className="object-cover opacity-90 transition duration-700 group-hover:scale-110 group-hover:opacity-100"
      />
      <span className="absolute inset-0 bg-[linear-gradient(180deg,rgb(0_0_0/0.05)_20%,rgb(6_30_22/0.85)_100%)]" />
      <span className="absolute right-2 top-2 flex h-7 w-7 translate-y-1 items-center justify-center rounded-full bg-lime text-[13px] text-brand-deep opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
        ↗
      </span>
      <span className="absolute inset-x-0 bottom-0 p-2.5 text-white">
        <span className="block text-[13.5px] font-bold leading-tight">
          {t.label}
        </span>
        {size === "md" && (
          <span className="block truncate text-[11.5px] text-white/75">
            {t.hint}
          </span>
        )}
      </span>
    </Link>
  );
}

function Panel({
  children,
  wide = false,
  align = "left",
}: {
  children: React.ReactNode;
  wide?: boolean;
  align?: "left" | "center";
}) {
  return (
    <div
      className={`absolute top-full z-50 pt-3 ${align === "center" ? "left-1/2 -translate-x-1/2" : "-left-4"}`}
    >
      <div
        className={`animate-[menuIn_.22s_ease] overflow-hidden rounded-[26px] border border-white/60 bg-white p-3 shadow-[0_30px_80px_rgb(9_44_34/0.22)] ring-1 ring-black/5 backdrop-blur-xl ${wide ? "w-[880px]" : "w-[640px]"}`}
      >
        {children}
      </div>
    </div>
  );
}

/** `tone` is the phone bar on the designed pages: "photo" floats over the page's photo, "dark" sits on the green panel.
 *  Both carry only the logo and the menu, and turn white once the page is scrolled. Desktop keeps its tabs. */
export function Header({ tone }: { tone?: "dark" | "photo" } = {}) {
  const me = useMe();
  const path = usePathname() ?? "/";
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState<Menu>(null);
  const [sheet, setSheet] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [tab, setTab] = useState<"rent" | "services" | "work" | "more">("rent");
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const acctRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  /** The header's full height while unfolded. When it folds it turns fixed over a spacer this tall, so the page
   *  below never moves: no jump, and no scroll-anchoring loop that used to make it fold and unfold (flicker). */
  const fullH = useRef(0);
  const [spacer, setSpacer] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled((was) => {
        const next = was ? y > 24 : y > 90;
        if (next !== was) setSpacer(next ? fullH.current || headerRef.current?.offsetHeight || 0 : 0);
        return next;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const el = headerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => {
      if (!scrolled && !searchOpen) fullH.current = el.offsetHeight;
    });
    ro.observe(el);
    if (!scrolled && !searchOpen) fullH.current = el.offsetHeight;
    return () => ro.disconnect();
  }, [scrolled, searchOpen, path]);

  useEffect(() => {
    setMenu(null);
    setSheet(false);
    setSearchOpen(false);
  }, [path]);

  useEffect(() => {
    if (menu !== "acct") return;
    const off = (e: MouseEvent) => !acctRef.current?.contains(e.target as Node) && setMenu(null);
    document.addEventListener("mousedown", off);
    return () => document.removeEventListener("mousedown", off);
  }, [menu]);

  useEffect(() => {
    if (scrolled) setSearchOpen(false);
  }, [scrolled]);

  useEffect(() => {
    if (!sheet) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setSheet(false);
    window.addEventListener("keydown", esc);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", esc);
    };
  }, [sheet]);

  useEffect(() => {
    if (!searchOpen) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setSearchOpen(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [searchOpen]);

  const enter = (m: Menu) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setMenu(m);
  };
  const leave = () => {
    closeTimer.current = setTimeout(() => setMenu(null), 140);
  };
  const close = () => setMenu(null);

  const overlay = (tone === "dark" && path === "/") && !scrolled && !searchOpen;
  /** Homes · Rides · Care. Full size above the big search; compact (icon, label from xl) beside the folded pill,
   *  so Rides and Care never disappear when the header folds. */
  const tabLinks = (compact: boolean) =>
    TABS.map((t) => {
      const on = t.on.some((p) => (p === "/" ? path === "/" : path === p || path.startsWith(`${p}/`)));
      return (
        <div key={t.key} className="relative" onMouseEnter={() => enter(t.key)} onMouseLeave={leave}>
          <Link
            href={t.href}
            aria-label={t.label}
            onClick={() => trackClick("nav_tab", `${t.key}${compact ? "_folded" : ""}`)}
            className={`group flex items-center font-semibold transition-colors ${compact ? "h-12 px-3.5 text-[16px]" : "h-[64px] gap-2.5 px-4 text-[16px]"} ${overlay ? "text-white" : on ? "text-ink" : "text-ink-2 hover:text-ink"}`}
          >
            <span className="relative">
              {t.label}
              <span className={`absolute -bottom-1.5 left-0 h-[2px] rounded-full transition-all duration-300 ${overlay ? "bg-lime" : "bg-brand"} ${on && !overlay ? "w-full" : "w-0 group-hover:w-full"}`} />
            </span>
          </Link>
          {menu === t.key && <Panel align="center" wide={t.key === "care"}>{t.key === "homes" ? homesPanel : t.key === "rides" ? ridesPanel : carePanel}</Panel>}
        </div>
      );
    });

  /** Big search under the tabs: homepage before scrolling, or wherever the pill was opened. */
  const top = path === "/" && !scrolled && !tone;
  const bare = !!tone && !scrolled;
  /** The homepage on a computer: the bar floats over the film, and turns white once the page moves. */
  const home = tone === "dark" && path === "/";
  const expanded = top || searchOpen;
  const strip = showsCategories(path) && !tone;

  const homesPanel = (
    <>
      <div className="grid grid-cols-3 gap-2">
        {HOMES_ORDER.map((t) => (
          <PhotoTile key={t.href} t={t} onClick={close} />
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between rounded-[16px] bg-[#ecf8ee] px-4 py-3">
        <span className="text-[13.5px] text-ink-2">Moving with family? Tell us the bedrooms and budget, we shortlist homes for you.</span>
        <Link href="/family" onClick={close} className="shrink-0 rounded-full bg-brand px-4 py-2 text-[13px] font-bold text-white">
          Family desk
        </Link>
      </div>
    </>
  );

  const ridesPanel = (
    <>
    <div className="grid grid-cols-2 gap-2">
      {RIDES.map((r) => (
        <Link key={r.href} href={r.href} onClick={() => { close(); trackClick("header", r.href); }} className="flex items-center gap-3 rounded-[16px] p-3 ring-1 ring-line transition hover:bg-[#ecf8ee] hover:ring-brand/30">
          <Image src={r.icon} alt="" width={48} height={48} className="size-12 shrink-0 mix-blend-multiply" />
          <span className="min-w-0">
            <span className="block text-[14px] font-bold text-ink">{r.label}</span>
            <span className="block text-[12px] text-muted">{r.hint}</span>
          </span>
        </Link>
      ))}
    </div>
    <Link href="/rides" onClick={close} className="mt-2 flex items-center justify-between rounded-[16px] bg-[#ecf8ee] px-4 py-3 text-[13.5px] font-bold text-brand-deep">
      All rides: desert safari, tours, students, weddings <span aria-hidden>↗</span>
    </Link>
    </>
  );

  const carePanel = (
    <div className="grid grid-cols-[1fr_1fr_230px] gap-2">
      {(["maintenance", "interiors"] as const).map((g) => (
        <div key={g}>
          <p className="px-3 pb-1 pt-2 text-[11px] font-bold uppercase tracking-[0.14em] text-muted">{GROUP_LABEL[g]}</p>
          {SERVICES.filter((x) => x.group === g && !x.parent).map((x) => (
            <Link key={x.slug} href={`/services/${x.slug}`} onClick={close} className="group flex items-center gap-3 rounded-[14px] px-3 py-1.5 transition hover:bg-[#ecf8ee]">
              <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-[10px] bg-surface ring-1 ring-black/5">
                <Image src={x.photo} alt="" fill sizes="36px" className="object-cover transition duration-500 group-hover:scale-125" />
              </span>
              <span className="min-w-0">
                <span className="block text-[13.5px] font-semibold text-ink group-hover:text-brand-deep">{x.name}</span>
                <span className="block truncate text-[11.5px] text-muted">{x.hint}</span>
              </span>
            </Link>
          ))}
        </div>
      ))}
      <div className="flex flex-col gap-2">
        <Link href="/care" onClick={() => { close(); trackClick("header", "care"); }} className="group relative flex flex-1 flex-col justify-end overflow-hidden rounded-[18px] bg-brand-deep p-4 text-white">
          <Image src="/photos/salon-at-home.jpg" alt="" fill sizes="230px" className="object-cover opacity-60 transition duration-700 group-hover:scale-110" />
          <span className="absolute inset-0 bg-[linear-gradient(180deg,transparent,rgb(6_30_22/0.9))]" />
          <span className="relative text-[11px] font-bold uppercase tracking-[0.14em] text-lime">At your home</span>
          <span className="font-display relative mt-1 text-[22px] leading-tight">Beauty &amp; wellness</span>
        </Link>
        <Link href="/services" onClick={close} className="flex items-center justify-between rounded-[16px] bg-[#ecf8ee] px-4 py-3 text-[13.5px] font-bold text-brand-deep">
          All {SERVICES.length} home services <span aria-hidden>↗</span>
        </Link>
      </div>
    </div>
  );

  return (
    <div className={tone === "photo" ? "relative z-40 h-0 lg:contents" : home ? "contents lg:relative lg:z-40 lg:block lg:h-0" : "contents"}>
    {scrolled && spacer > 0 && <div aria-hidden className={tone === "photo" ? "max-lg:hidden" : home ? "lg:hidden" : ""} style={{ height: spacer }} />}
    <header
      ref={headerRef}
      className={`top-0 z-40 transition-[background-color,box-shadow] duration-300 ${scrolled ? "fixed inset-x-0 bg-white shadow-[0_10px_40px_rgb(9_44_34/0.08)] backdrop-blur-xl" : tone === "photo" ? "bg-white max-lg:absolute max-lg:inset-x-0 max-lg:bg-transparent lg:sticky" : home ? `sticky max-lg:bg-brand-deep lg:absolute lg:inset-x-0 ${overlay ? "lg:bg-transparent" : "lg:bg-white"}` : tone ? "sticky bg-white max-lg:bg-brand-deep" : "sticky bg-white"}`}
    >
      {/* thin brand gradient line */}
      <div
        aria-hidden
        className={`${tone ? "hidden" : ""} h-[3px] bg-[linear-gradient(90deg,#123d2e,#2f8f6b_40%,#d3f0b9_70%,#123d2e)]`}
      />
      {/* Above the big search (z-50 in ask-panel.tsx), so the Homes, Rides and Care menus open over it. */}
      <div className="relative z-[60] mx-auto grid h-[60px] max-w-[1240px] grid-cols-[auto_1fr_auto] items-center gap-3 px-5 md:px-8 lg:h-[80px] lg:grid-cols-[1fr_auto_1fr]">
        <Link href="/" aria-label="Stayshay home" className="shrink-0 justify-self-start text-ink transition-opacity hover:opacity-80">
          {bare ? <><Logo light className={overlay ? "" : "lg:hidden"} />{!overlay && <Logo className="max-lg:hidden" />}</> : <Logo />}
        </Link>

        {/* Desktop centre: Homes · Rides · Care tabs (Airbnb style) when the big search shows, else the folded pill. */}
        <div className="hidden justify-self-center lg:block">
          {top ? (
            <nav className="flex items-end gap-2" aria-label="Primary">
              {tabLinks(false)}
            </nav>
          ) : (
            <div className="flex items-center gap-2 xl:gap-3">
              <nav className="flex items-center" aria-label="Primary">
                {tabLinks(true)}
                <Link href="/buy" onClick={() => trackClick("nav_tab", "buy_folded")} className={`flex h-12 items-center px-3.5 text-[16px] font-semibold transition-colors ${overlay ? "text-white" : path.startsWith("/buy") ? "text-ink" : "text-ink-2 hover:text-ink"}`}>Buy</Link>
                <Link href="/deals" onClick={() => trackClick("header", "deals")} className={`flex h-12 items-center px-3.5 text-[16px] font-semibold transition-colors ${overlay ? "text-white" : path.startsWith("/deals") ? "text-ink" : "text-ink-2 hover:text-ink"}`}>Deals</Link>
              </nav>
              <span className={overlay ? "hidden" : searchOpen ? "invisible" : ""}>
                <NavSearchPill onOpen={() => { setMenu(null); setSearchOpen(true); }} />
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 justify-self-end">
          <CityPicker light={overlay} className={`lg:max-[1399px]:hidden ${bare && !overlay ? "max-lg:text-white" : ""}`} />
          <Link href="/list" className={`hidden h-11 items-center whitespace-nowrap rounded-[12px] border px-4 text-[16px] font-semibold transition xl:inline-flex ${overlay ? "border-white/60 text-white hover:bg-white hover:text-ink" : "border-line-strong text-ink hover:border-ink"}`}>
            List your place
          </Link>
          <Link
            href="/deals"
            onClick={() => trackClick("header", "deals")}
            className={`deal-btn h-10 ${tone ? "hidden" : "inline-flex max-[479px]:hidden lg:hidden"} items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-[14px] font-bold transition active:scale-95 lg:px-4`}
          >
            <Icon name="tag" size={16} className="deal-tag" /> Deals
          </Link>
          {/* Desktop account menu: one pill (menu + you), like Airbnb. */}
          <div ref={acctRef} className="relative hidden lg:block">
            <button
              onClick={() => {
                if (closeTimer.current) clearTimeout(closeTimer.current);
                setMenu(menu === "acct" ? null : "acct");
              }}
              aria-expanded={menu === "acct"}
              aria-label="Menu and account"
              className="flex h-11 items-center gap-2.5 rounded-full border border-line bg-white pl-3.5 pr-1.5 transition hover:shadow-[0_4px_14px_rgb(0_0_0/0.12)]"
            >
              <Icon name="menu" size={17} />
              <span className="grid size-8 place-items-center overflow-hidden rounded-full bg-brand-deep text-[13px] font-bold text-white">
                {me?.picture ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={me.picture} alt="" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                ) : me ? (
                  me.name[0]
                ) : (
                  <Icon name="users" size={15} />
                )}
              </span>
            </button>
            {menu === "acct" && (
              <div className="absolute right-0 top-full z-50 mt-2 w-[268px] animate-[menuIn_.18s_ease] overflow-hidden rounded-[20px] bg-white py-2 shadow-[0_18px_50px_rgb(9_44_34/0.2)] ring-1 ring-black/5">
                {(me
                  ? [["Your account", "/account", true]]
                  : [
                      ["Sign in", "/login", true],
                      ["Create an account", "/login", false],
                    ]
                ).map(([l, h, b]) => (
                  <Link key={l as string} href={h as string} onClick={close} className={`block px-5 py-2.5 text-[14.5px] hover:bg-surface ${b ? "font-semibold text-ink" : "text-ink-2"}`}>
                    {l}
                  </Link>
                ))}
                <div className="mx-3 my-2 min-[1400px]:hidden"><CityPicker row /></div>
                <div className="my-2 h-px bg-line" />
                {ACCOUNT_LINKS.map(([l, h, hint]) => (
                  <Link key={h} href={h} onClick={close} className="block px-5 py-2 hover:bg-surface">
                    <span className="block text-[14.5px] text-ink">{l}</span>
                    {hint && <span className="block text-[12px] text-muted">{hint}</span>}
                  </Link>
                ))}
              </div>
            )}
          </div>
          <button
            className={`inline-flex size-11 items-center justify-center lg:hidden ${tone ? `-mr-2.5 ${scrolled ? "text-ink" : "text-white"}` : "rounded-[12px] bg-brand-deep text-white"}`}
            onClick={() => setSheet(true)}
            aria-expanded={sheet}
            aria-label="Open menu"
          >
            <Icon name="menu" size={24} />
          </button>
        </div>
      </div>

      {/* Desktop: the big search under the tabs (homepage top, or when the pill is opened). */}
      {expanded && (
        <div className="hidden px-8 pb-5 lg:block">
          <AskPanel autoFocus={searchOpen} onDone={() => setSearchOpen(false)} />
        </div>
      )}
      {/* Phone: one search pill that opens the full search. */}
      <div className={`px-4 pb-1.5 lg:hidden ${tone || isRidePath(path) ? "hidden" : ""}`}>
        <NavSearchPill wide onOpen={() => setSearchOpen(true)} />
      </div>
      {strip && (
        <div className={scrolled ? "hidden lg:block" : ""}>
          <CategoryStrip />
        </div>
      )}
      {searchOpen &&
        createPortal(
          <>
            <button aria-label="Close search" onClick={() => setSearchOpen(false)} className="fixed inset-0 z-30 hidden animate-[fadeIn_.2s_ease] bg-black/25 lg:block" />
            <div className="fixed inset-0 z-[200] flex animate-[sheetUp_.25s_ease] flex-col bg-surface lg:hidden" role="dialog" aria-modal="true" aria-label="Search">
              <div className="flex items-center justify-between px-5 pb-2 pt-4">
                <span className="text-[18px] font-bold text-ink">What are you looking for?</span>
                <button onClick={() => setSearchOpen(false)} aria-label="Close search" className="grid size-10 place-items-center rounded-full bg-white ring-1 ring-line">
                  <Icon name="close" size={18} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-5 pb-8 pt-2">
                <AskPanel sheet autoFocus onDone={() => setSearchOpen(false)} />
              </div>
            </div>
          </>,
          document.body,
        )}
      {/* Phone: an app-style sheet. Four tabs of tiles, never a long list. */}
      {sheet &&
        createPortal(
          <div
            className="fixed inset-0 z-[200] lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
          >
            <button
              className="absolute inset-0 animate-[fadeIn_.2s_ease] bg-black/45 backdrop-blur-[2px]"
              aria-label="Close menu"
              onClick={() => setSheet(false)}
            />
            <div className="absolute inset-x-0 bottom-0 flex max-h-[88vh] animate-[sheetUp_.28s_cubic-bezier(.2,.8,.2,1)] flex-col rounded-t-[30px] bg-white shadow-[0_-30px_80px_rgb(0_0_0/0.3)]">
              <div className="flex items-center justify-between px-5 pb-2 pt-3">
                <span
                  aria-hidden
                  className="absolute left-1/2 top-2 h-1.5 w-10 -translate-x-1/2 rounded-full bg-line-strong"
                />
                <Link
                  href="/"
                  onClick={() => setSheet(false)}
                  className="mt-2 text-ink"
                >
                  <Logo />
                </Link>
                <button
                  onClick={() => setSheet(false)}
                  aria-label="Close menu"
                  className="mt-2 flex h-10 w-10 items-center justify-center rounded-full bg-surface"
                >
                  <Icon name="close" size={18} />
                </button>
              </div>

              <div className="mx-5 mb-3 mt-1"><CityPicker row /></div>
              <div className="mx-5 mt-1 grid grid-cols-4 gap-1 rounded-full bg-surface p-1">
                {(
                  [
                    ["rent", "Rent"],
                    ["services", "Services"],
                    ["work", "Our work"],
                    ["more", "More"],
                  ] as const
                ).map(([k, l]) => (
                  <button
                    key={k}
                    onClick={() => setTab(k)}
                    className={`h-9 rounded-full text-[13px] font-semibold transition ${tab === k ? "bg-brand-deep text-white shadow" : "text-ink-2"}`}
                  >
                    {l}
                  </button>
                ))}
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
                {tab === "rent" && (
                  <div className="grid grid-cols-2 gap-2">
                    {RENT.map((t) => (
                      <PhotoTile
                        key={t.href}
                        t={t}
                        size="sm"
                        onClick={() => setSheet(false)}
                      />
                    ))}
                  </div>
                )}
                {tab === "services" && (
                  <>
                    <div className="grid grid-cols-4 gap-2">
                      {POPULAR_SERVICES.map((s) =>
                        SERVICES.find((x) => x.slug === s),
                      )
                        .filter((x) => !!x)
                        .map((x) => (
                          <Link
                            key={x!.slug}
                            href={`/services/${x!.slug}`}
                            onClick={() => setSheet(false)}
                            className="flex flex-col items-center gap-1.5 text-center"
                          >
                            <span className="relative h-16 w-full overflow-hidden rounded-[16px] bg-surface ring-1 ring-black/5">
                              <Image
                                src={x!.photo}
                                alt=""
                                fill
                                sizes="90px"
                                className="object-cover"
                              />
                            </span>
                            <span className="line-clamp-2 text-[11.5px] font-semibold leading-tight text-ink">
                              {x!.name}
                            </span>
                          </Link>
                        ))}
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-2">
                      <Link href="/transfers" onClick={() => setSheet(false)} className="flex items-center gap-2 rounded-[16px] bg-[#ff5a36] px-3 py-3 text-[13.5px] font-bold text-white">
                        <Icon name="car" size={16} /> Airport transfers
                      </Link>
                      <Link href="/car-rental" onClick={() => setSheet(false)} className="flex items-center gap-2 rounded-[16px] bg-white px-3 py-3 text-[13.5px] font-bold text-ink ring-1 ring-line">
                        <Icon name="key" size={16} /> Car rental
                      </Link>
                    </div>
                    <Link
                      href="/services"
                      onClick={() => setSheet(false)}
                      className="mt-2 flex items-center justify-between rounded-[16px] bg-[#ecf8ee] px-4 py-3 text-[14px] font-semibold text-brand-deep"
                    >
                      All {SERVICES.length} home services{" "}
                      <span aria-hidden>↗</span>
                    </Link>
                  </>
                )}
                {tab === "work" && (
                  <>
                    <div className="grid grid-cols-2 gap-2">
                      {FEATURED.map((p) => (
                        <PhotoTile
                          key={p.slug}
                          t={{
                            label: p.name,
                            href: `/work/${p.slug}`,
                            hint: p.location,
                            photo: p.cover,
                          }}
                          size="sm"
                          onClick={() => setSheet(false)}
                        />
                      ))}
                    </div>
                    <Link
                      href="/work"
                      onClick={() => setSheet(false)}
                      className="mt-3 flex items-center justify-between rounded-[16px] bg-ink px-4 py-3 text-[14px] font-semibold text-white"
                    >
                      All projects, 15+ years{" "}
                      <span className="text-lime">↗</span>
                    </Link>
                  </>
                )}
                {tab === "more" && (
                  <div className="grid grid-cols-3 gap-2">
                    {COMMUNITY.map((t) => (
                      <PhotoTile
                        key={t.href}
                        t={t}
                        size="sm"
                        onClick={() => setSheet(false)}
                      />
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 border-t border-line px-5 pb-[max(16px,env(safe-area-inset-bottom))] pt-3">
                <Link
                  href="/win"
                  onClick={() => setSheet(false)}
                  className="flex h-11 items-center justify-center gap-2 rounded-[14px] bg-surface text-[14px] font-bold text-ink"
                >
                  <Trophy /> Win AED 500+
                </Link>
                <Link href="/deals" onClick={() => (setSheet(false), trackClick("menu", "deals"))} className="flex h-11 items-center justify-center gap-2 rounded-[14px] bg-lime text-[14px] font-bold text-ink">
                  <Icon name="tag" size={16} /> Deals
                </Link>
                <Link
                  href="/buy"
                  onClick={() => setSheet(false)}
                  className="col-span-2 flex h-11 items-center justify-center gap-2 rounded-[14px] bg-surface text-[14px] font-bold text-ink"
                >
                  Buy: off-plan launches & ready homes
                </Link>
                <Link
                  href="/own-a-studio"
                  onClick={() => setSheet(false)}
                  className="col-span-2 flex h-11 items-center justify-center gap-2 rounded-[14px] bg-[#0d1f17] text-[14px] font-bold text-[#b7f5d6]"
                >
                  Own a studio from AED 4,500/month
                </Link>
                <Link
                  href="/list"
                  onClick={() => setSheet(false)}
                  className="flex h-11 items-center justify-center rounded-[14px] bg-brand text-[14px] font-semibold text-white"
                >
                  List your place
                </Link>
                <Link
                  href={me ? "/account" : "/login"}
                  onClick={() => setSheet(false)}
                  className="flex h-11 items-center justify-center rounded-[14px] border border-line text-[14px] font-semibold"
                >
                  {me ? "Your account" : "Sign in"}
                </Link>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </header>
    </div>
  );
}
