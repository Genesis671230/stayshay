"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { openHelp } from "@/lib/shay-bus";
import { Icon, type IconName } from "./ui";

const ITEMS: { label: string; href?: string; icon?: IconName; match?: (p: string) => boolean }[] = [
  { label: "Homes", href: "/", icon: "home", match: (p) => p === "/" || /^\/(search|rent|areas|deals|family|metro|move)\b/.test(p) },
  { label: "Rides", href: "/rides", icon: "car", match: (p) => isRidePath(p) },
  { label: "Ask" },
  { label: "Buy", href: "/buy", icon: "key", match: (p) => p.startsWith("/buy") },
  { label: "Account", href: "/account", icon: "users", match: (p) => /^\/(account|login|refer)/.test(p) },
];

/** Ride pages: the booking form is the page, so home search and tabs stay out of its way on phones. */
export const isRidePath = (p: string) => /^\/(rides|supercars|trips|new-year|flights|transfers|car-rental|airport-pickup|car-lift|car-service)\b/.test(p);

/** Pages with their own bottom action bar (or no public chrome) don't show the tab bar. */
export const hidesMobileNav = (p: string) => /^\/(listing|find|list|admin|login|manager|transfers|car-rental|airport-pickup|car-lift|car-service)\b/.test(p) || /^\/(rides|trips|new-year)\b/.test(p) || /^\/buy\/./.test(p);

/** Phone tab bar. Flat and quiet so the photos stay the loudest thing on the screen. */
export function MobileNav() {
  const path = usePathname() ?? "/";
  if (hidesMobileNav(path)) return null;
  const tab = "flex h-[58px] w-full flex-col items-center justify-center gap-1 text-[12px] font-semibold";
  return (
    <nav aria-label="Quick navigation" className="mobile-nav fixed inset-x-0 bottom-0 z-50 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
      <ul className="flex">
        {ITEMS.map((it) => {
          const on = !!it.match?.(path);
          return (
            <li key={it.label} className="flex-1">
              {it.href ? (
                <Link href={it.href} aria-current={on ? "page" : undefined} className={`${tab} ${on ? "text-brand" : "text-ink-2"}`}>
                  <Icon name={it.icon!} size={22} strokeWidth={on ? 2.2 : 1.7} />
                  {it.label}
                </Link>
              ) : (
                <button type="button" onClick={openHelp} aria-label="Search or ask anything" className={`${tab} text-ink-2`}>
                  <span className="grid size-[26px] place-items-center rounded-full bg-brand text-white"><Icon name="sparkle" size={15} /></span>
                  {it.label}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
