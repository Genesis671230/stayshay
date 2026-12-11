import Link from "next/link";
import { Building2, Flame } from "lucide-react";
import { SaleCard } from "./sales";
import type { PublicSale } from "@/lib/sales";

/** Homepage row for the Buy section: Hot projects first (real admin-set offers only), then the top-ranked homes. */
export function HomeBuyRow({ items }: { items: PublicSale[] }) {
  if (!items.length) return null;
  const hot = items.filter((x) => x.hot);
  const picks = [...hot, ...items.filter((x) => !x.hot)].slice(0, 3);
  return (
    <section className="mx-auto max-w-[1240px] px-4 py-14 md:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.14em] text-[#ff2e63]">
            <Flame size={13} strokeWidth={2.6} /> {hot.length ? "Hot right now" : "Buy in Dubai"}
          </p>
          <h2 className="font-display mt-2 text-[32px] leading-[1.05] tracking-[-0.01em] text-ink md:text-[44px]">Own your place in Dubai.</h2>
          <p className="mt-2 max-w-[560px] text-[15.5px] text-ink-2">Off-plan launches and ready homes with payment plans and full upfront costs. No fee to Stayshay.</p>
        </div>
        <Link href="/buy" className="inline-flex h-11 items-center gap-2 rounded-full bg-brand-deep px-5 text-[14px] font-semibold text-white hover:brightness-110">
          <Building2 className="size-4" /> See all {items.length} homes
        </Link>
      </div>
      <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {picks.map((x) => (
          <SaleCard key={x.id} x={x} />
        ))}
      </div>
    </section>
  );
}
