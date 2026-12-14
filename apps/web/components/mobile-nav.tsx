"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { label: "Home", href: "/", match: (p: string) => p === "/" },
  { label: "Rent", href: "/search", match: (p: string) => /^\/(search|rent|areas|deals)/.test(p) },
  { label: "Buy", href: "/buy", match: (p: string) => p.startsWith("/buy"), hot: true },
  { label: "Roommates", href: "/roommates", match: (p: string) => p.startsWith("/roommates") },
  { label: "Account", href: "/account", match: (p: string) => /^\/(account|login|refer)/.test(p) },
];

/** Pages with their own bottom action bar (or no public chrome) don't show the tab bar. */
export const hidesMobileNav = (p: string) => /^\/(listing|find|list|admin|login|manager|transfers|car-rental)\b/.test(p) || /^\/buy\/./.test(p);

/** App-style floating tab bar on phones: dark forest pill, the current page in pale lime, Buy in hot red. */
export function MobileNav() {
  const path = usePathname() ?? "/";
  if (hidesMobileNav(path)) return null;
  return (
    <nav aria-label="Quick navigation" className="mobile-nav fixed inset-x-3 bottom-3 z-50 md:hidden">
      <ul className="flex items-center justify-between gap-1 rounded-[22px] bg-[#0f3426]/95 p-1.5 backdrop-blur-md">
        {ITEMS.map((it) => {
          const on = it.match(path);
          if (it.hot)
            return (
              <li key={it.href} className="flex-1">
                <Link
                  href={it.href}
                  aria-current={on ? "page" : undefined}
                  className="relative flex h-11 items-center justify-center gap-1 overflow-hidden rounded-[16px] bg-[linear-gradient(120deg,#ff2e63,#ff5a36_55%,#ff8a3d)] text-[12.5px] font-extrabold text-white shadow-[0_8px_22px_-6px_rgb(255_70_70/0.9)]"
                >
                  <span aria-hidden className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 skew-x-[-20deg] bg-white/30 blur-md animate-[hotSheen_3.2s_ease-in-out_infinite]" />
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                    <path d="M12 2c1 3.5-1.6 5.3-2.8 7.3C8 11.2 8 13 9 14.5c-1.8-.4-3-2-3-4C4.2 12 3.5 14 3.5 16A8.5 8.5 0 0 0 12 24a8.5 8.5 0 0 0 8.5-8.5C20.5 9 14.5 6.5 12 2Z" />
                  </svg>
                  Buy
                  <span className="absolute right-1.5 top-1 rounded-full bg-white px-1 text-[8.5px] font-black leading-[13px] tracking-wide text-[#ff2e63]">HOT</span>
                </Link>
              </li>
            );
          return (
            <li key={it.href} className="flex-1">
              <Link href={it.href} aria-current={on ? "page" : undefined} className={`flex h-11 items-center justify-center rounded-[16px] text-[12px] font-semibold transition-colors ${on ? "bg-[#d3f0b9] text-[#0f3426]" : "text-white/75 active:bg-white/10"}`}>
                {it.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
