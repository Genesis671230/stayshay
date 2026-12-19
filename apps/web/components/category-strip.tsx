"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "./ui";
import { trackClick } from "./track";

/** Ordered by what the business focuses on: own-door homes and families first, shared living after. */
const CATS: { label: string; href: string; icon: IconName }[] = [
  { label: "Studios", href: "/rent/studios", icon: "home" },
  { label: "1BHK", href: "/family/1bhk-apartment-dubai", icon: "key" },
  { label: "2BHK", href: "/family/2bhk-apartment-dubai", icon: "users" },
  { label: "3BHK", href: "/family/3bhk-apartment-dubai", icon: "users" },
  { label: "Families", href: "/family", icon: "heart" },
  { label: "Couples", href: "/rent/studios/couples", icon: "heart" },
  { label: "Bills included", href: "/rent/studios/all-inclusive", icon: "check" },
  { label: "Near the metro", href: "/metro", icon: "train" },
  { label: "Moving to Dubai", href: "/move", icon: "sparkle" },
  { label: "Private rooms", href: "/rent/rooms", icon: "bed" },
  { label: "Partitions", href: "/rent/partitions", icon: "grid" },
  { label: "Bed spaces", href: "/rent/bed-space", icon: "bed" },
  { label: "Ladies only", href: "/rent/bed-space/ladies", icon: "shield" },
];

/** Pages where the strip helps: anywhere someone is choosing a home. */
export const showsCategories = (path: string) =>
  path === "/" || ["/rent", "/search", "/family", "/metro", "/move", "/areas", "/neighbourhoods"].some((p) => path === p || path.startsWith(`${p}/`));

export function CategoryStrip() {
  const path = usePathname() ?? "/";
  return (
    <nav aria-label="Home types" className="border-t border-line/70">
      <div className="no-scrollbar mx-auto flex max-w-[1240px] gap-7 overflow-x-auto px-4 md:gap-9 md:px-8">
        {CATS.map((c) => {
          const on = path === c.href;
          return (
            <Link
              key={c.href}
              href={c.href}
              onClick={() => trackClick("category_strip", c.label)}
              className={`group flex shrink-0 flex-col items-center gap-1.5 border-b-2 pb-2.5 pt-3 transition ${on ? "border-ink text-ink" : "border-transparent text-muted hover:border-line-strong hover:text-ink"}`}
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
