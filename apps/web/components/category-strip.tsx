"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "./ui";
import { trackClick } from "./track";

/** One line of home types, own-door homes first. Each opens a page that starts with live homes. */
const CATS: { label: string; href: string; icon: IconName }[] = [
  { label: "All", href: "/search", icon: "grid" },
  { label: "Studios", href: "/rent/studios", icon: "home" },
  { label: "1–3BHK", href: "/family", icon: "key" },
  { label: "Rooms", href: "/rent/rooms", icon: "lock" },
  { label: "Partitions", href: "/rent/partitions", icon: "sliders" },
  { label: "Bed spaces", href: "/rent/bed-space", icon: "bed" },
  { label: "Ladies only", href: "/rent/bed-space/ladies", icon: "shield" },
  { label: "Family rooms", href: "/family/family-sharing-apartment-dubai", icon: "users" },
  { label: "Near metro", href: "/metro", icon: "train" },
];

/** Pages where the strip helps: anywhere someone is choosing a home. /search has its own type tabs. */
export const showsCategories = (path: string) =>
  path === "/" || ["/rent", "/family", "/metro", "/move", "/areas", "/neighbourhoods"].some((p) => path === p || path.startsWith(`${p}/`));

export function CategoryStrip() {
  const path = usePathname() ?? "/";
  return (
    <nav aria-label="Home types" className="border-t border-line/70">
      <div className="no-scrollbar mx-auto flex max-w-[1240px] gap-6 overflow-x-auto px-4 md:gap-10 md:px-8">
        {CATS.map((c) => {
          const on = path === c.href;
          return (
            <Link
              key={c.href}
              href={c.href}
              onClick={() => trackClick("category_strip", c.label)}
              className={`group flex shrink-0 min-w-11 flex-col items-center gap-1 border-b-2 pb-2 pt-2 transition ${on ? "border-ink text-ink" : "border-transparent text-ink-2 hover:border-line-strong hover:text-ink"}`}
            >
              <Icon name={c.icon} size={22} className="transition group-hover:scale-110" />
              <span className="whitespace-nowrap text-[12.5px] font-semibold">{c.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
