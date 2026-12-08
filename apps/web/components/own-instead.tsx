import Link from "next/link";
import { KeyRound } from "lucide-react";
import { SaleCard } from "./sales";
import { listSales } from "@/lib/sales";

export const OWN_FROM_RENT = 5000;
const fmt = (n: number) => `AED ${Math.round(n).toLocaleString("en-US")}`;

/**
 * "Own instead": on rentals of AED 5,000+ a month, shows real homes for sale whose price fits a 1%-a-month
 * developer plan at the same monthly (price ≤ rent × 100). Honest about the down payment and fees.
 */
export async function OwnInstead({ rent, areaName }: { rent: number; areaName?: string }) {
  if (rent < OWN_FROM_RENT) return null;
  const budget = rent * 100;
  const homes = (await listSales().catch(() => []))
    .filter((x) => x.price && x.price <= budget && x.price >= budget * 0.4 && x.photos.length)
    .sort((a, b) => Number(b.hot) - Number(a.hot) || Number(!!b.paymentPlan) - Number(!!a.paymentPlan) || (b.price ?? 0) - (a.price ?? 0))
    .slice(0, 3);
  return (
    <section data-own-rent={rent} className="mt-10 overflow-hidden rounded-[28px] bg-[#06190f] text-white">
      <div className="relative p-6 md:p-9">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_120%_at_0%_0%,rgb(31_158_108/0.45),transparent_60%),radial-gradient(50%_80%_at_100%_100%,rgb(217_249_157/0.14),transparent_60%)]" />
        <div className="relative grid gap-6 lg:grid-cols-[1.1fr_1fr] lg:items-end">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[12px] font-bold uppercase tracking-[0.12em] text-[#b7f5d6] ring-1 ring-white/15">
              <KeyRound className="size-3.5" /> Own at this cost
            </span>
            <h2 className="mt-4 text-[28px] font-extrabold leading-[1.08] tracking-[-0.02em] md:text-[36px]">
              Paying {fmt(rent)} a month? <span className="text-[#6ee7b7]">You could be paying for your own home.</span>
            </h2>
            <p className="mt-3 max-w-[560px] text-[15.5px] leading-relaxed text-white/75">
              That’s {fmt(rent * 12)} of rent a year{areaName ? ` in ${areaName}` : ""}. On a 1%-a-month developer payment plan, the same monthly goes into a home worth up to {fmt(budget)}, plus a down payment (usually 10–20%) and the 4% DLD fee.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:justify-end">
            <Link href={`/buy?max=${budget}`} className="inline-flex h-12 items-center rounded-[14px] bg-[#1f9e6c] px-5 text-[15px] font-bold text-white hover:brightness-110">
              See homes up to {fmt(budget)}
            </Link>
            <Link href="/own-a-studio#shortlist" className="inline-flex h-12 items-center rounded-[14px] bg-white/10 px-5 text-[15px] font-semibold text-white ring-1 ring-white/20 hover:bg-white/15">
              Free shortlist
            </Link>
          </div>
        </div>
        {homes.length > 0 && (
          <div className="relative mt-7 grid grid-cols-1 gap-4 text-ink sm:grid-cols-2 lg:grid-cols-3">
            {homes.map((x) => (
              <SaleCard key={x.id} x={x} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
