import Image from "next/image";
import Link from "next/link";
import { WaButton } from "./wa-button";

/** "Start here": one row of icon tiles for everything a new renter needs, rooms first, then rides, then help. */

const ic = (k: string) => `/visuals/icons/${k}.webp`;

export const QUICK: { icon: string; title: string; line: string; href: string }[] = [
  { icon: "bed", title: "Bed spaces", line: "From the cheapest beds", href: "/rent/bed-space" },
  { icon: "sofa", title: "Rooms & partitions", line: "Your own door", href: "/rent/rooms" },
  { icon: "key", title: "Studios", line: "A place that's all yours", href: "/rent/studios" },
  { icon: "airport", title: "Airport pick-up", line: "Fixed price, driver in arrivals", href: "/transfers" },
  { icon: "monthly", title: "Monthly pick & drop", line: "Same driver every day", href: "/car-rental/monthly-transport-dubai" },
  { icon: "chauffeur", title: "Chauffeur & luxury", line: "S-Class, G63, Rolls-Royce", href: "/car-rental/chauffeur-service-dubai" },
  { icon: "verified", title: "Shared housing law", line: "What's legal in 2026", href: "/guides/shared-housing-law-dubai" },
];

export function QuickStart({ title = "Everything for your move, in one place", eyebrow = "Start here" }: { title?: string; eyebrow?: string }) {
  const tile = "group flex w-[148px] shrink-0 flex-col items-center rounded-[22px] bg-white p-3 pb-4 text-center ring-1 ring-line transition hover:-translate-y-1 hover:shadow-[0_22px_44px_-26px_rgb(18_61_46/0.45)] hover:ring-brand/30 md:w-auto";
  return (
    <section className="mx-auto max-w-[1240px] px-4 pt-12 md:px-8 md:pt-16">
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="font-display mt-2 text-[28px] leading-[1.08] md:text-[38px]">{title}</h2>
      <div className="roomie-scroll -mx-4 mt-6 flex gap-3 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-8 md:overflow-visible md:px-0">
        {QUICK.map((q) => (
          <Link key={q.href} href={q.href} className={tile}>
            <Image src={ic(q.icon)} alt="" width={112} height={112} className="size-[92px] object-contain transition duration-500 group-hover:scale-110 md:size-[104px]" />
            <span className="mt-1 text-[14px] font-bold leading-tight tracking-[-0.01em] text-ink">{q.title}</span>
            <span className="mt-1 text-[12px] leading-snug text-muted">{q.line}</span>
          </Link>
        ))}
        <WaButton text="Hi Patricia, I'm moving to Dubai and need help with " kind="help" label="quick_start" className={tile}>
          <Image src={ic("chat")} alt="" width={112} height={112} className="size-[92px] object-contain transition duration-500 group-hover:scale-110 md:size-[104px]" />
          <span className="mt-1 text-[14px] font-bold leading-tight tracking-[-0.01em] text-ink">Ask Patricia</span>
          <span className="mt-1 text-[12px] leading-snug text-muted">A real person on WhatsApp</span>
        </WaButton>
      </div>
    </section>
  );
}
