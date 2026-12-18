import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

/**
 * Right after the hero: the three things only Stayshay puts in one place, as an asymmetric bento.
 * Geometry over decoration: one tall card and two stacked ones, a notched corner that holds the arrow,
 * a hairline grid in the gutters and a numbered index. Real photos only. Each card goes straight to its page.
 */

type Way = { n: string; kicker: string; title: string; line: string; price: string; photo: string; href: string; chips: [string, string][] };

const WAYS: Way[] = [
  {
    n: "01",
    kicker: "Homes",
    title: "Rent a furnished home by the month",
    line: "Studios, rooms, partitions and bed spaces. Real photos, bills often included, no agent commission.",
    price: "Real photos · no commission",
    photo: "/visuals/gen/studio-marina.webp",
    href: "/rent/studios",
    chips: [
      ["Studios", "/rent/studios"],
      ["Rooms", "/rent/rooms"],
      ["Partitions", "/rent/partitions"],
      ["Bed spaces", "/rent/bed-space"],
    ],
  },
  {
    n: "02",
    kicker: "Rides",
    title: "Book your ride",
    line: "Airport pick-up at a fixed price, or a monthly pick & drop to work.",
    price: "Fixed price · chauffeur-driven",
    photo: "/visuals/gen/terminal-arrivals.webp",
    href: "/transfers",
    chips: [
      ["Airport", "/transfers"],
      ["Monthly", "/car-rental/monthly-transport-dubai"],
    ],
  },
  {
    n: "03",
    kicker: "Care",
    title: "Wellness at home",
    line: "Hair salon, manicure, pedicure, massage, bridal makeup and physio in your own room.",
    price: "Women professionals on request",
    photo: "/photos/salon-at-home.jpg",
    href: "/care",
    chips: [
      ["Hair salon", "/services/hair-salon-at-home"],
      ["Mani & pedi", "/services/manicure-at-home"],
      ["Massage", "/services/massage-at-home"],
      ["Bridal makeup", "/services/bridal-makeup"],
    ],
  },
];

/** A card with its top-right corner cut out; the arrow sits in the notch. */
function Card({ w, big = false }: { w: Way; big?: boolean }) {
  return (
    <article className={`group relative ${big ? "md:row-span-2" : ""}`}>
      <div className={`bento-notch relative flex h-full flex-col justify-end overflow-hidden rounded-[26px] bg-brand-deep ${big ? "min-h-[420px] md:min-h-[560px]" : "min-h-[260px]"}`}>
        <Image src={w.photo} alt="" fill sizes={big ? "(min-width: 768px) 58vw, 100vw" : "(min-width: 768px) 40vw, 100vw"} className="object-cover transition duration-[1.2s] ease-out group-hover:scale-[1.04]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(9_44_34/0.05)_25%,rgb(9_44_34/0.94)_100%)]" aria-hidden />
        <span className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-[12px] font-bold text-ink md:left-6 md:top-6">
          <span className="font-figure tabular-nums text-muted">{w.n}</span> {w.kicker}
        </span>
        <div className="relative p-5 md:p-7">
          <p className="font-figure text-[12.5px] font-semibold uppercase tracking-[0.14em] text-white/70">{w.price}</p>
          <h3 className={`font-display mt-1.5 leading-[1.05] text-white ${big ? "text-[30px] md:text-[44px]" : "text-[24px] md:text-[28px]"}`}>
            <Link href={w.href} className="after:absolute after:inset-0">
              {w.title}
            </Link>
          </h3>
          <p className={`mt-2 max-w-[460px] text-[14px] leading-snug text-white/80 ${big ? "md:text-[15.5px]" : ""}`}>{w.line}</p>
          <div className="relative z-10 mt-4 flex flex-wrap gap-1.5">
            {w.chips.map(([label, href]) => (
              <Link key={label} href={href} className="rounded-full border border-white/30 px-3 py-1 text-[12.5px] font-semibold text-white transition hover:bg-white hover:text-brand">
                {label}
              </Link>
            ))}
          </div>
        </div>
      </div>
      {/* The notch: the page background shows through; the arrow lives in it. */}
      <span className="pointer-events-none absolute right-0 top-0 grid size-[58px] place-items-center" aria-hidden>
        <span className="grid size-11 place-items-center rounded-full bg-brand text-white transition duration-300 group-hover:rotate-45">
          <ArrowUpRight className="size-5" strokeWidth={2} />
        </span>
      </span>
    </article>
  );
}

export function ThreeWays() {
  return (
    <section className="mx-auto max-w-[1240px] px-4 pt-12 md:px-8 md:pt-16" data-track-section="three_ways">
      <div className="flex items-end justify-between gap-6 border-b border-line pb-5">
        <div>
          <p className="eyebrow">Only on Stayshay</p>
          <h2 className="font-display mt-2 text-[30px] leading-[1.05] md:text-[44px]">
            Your home, your ride, <span className="text-brand">your care.</span>
          </h2>
        </div>
        <p className="hidden max-w-[330px] text-[14.5px] text-muted md:block">One place for the first month in Dubai: the room, the car from the airport, and someone to look after you at home.</p>
      </div>
      <div className="bento-grid mt-6 grid grid-cols-1 gap-3 md:grid-cols-[1.4fr_1fr] md:grid-rows-2 md:gap-4">
        <Card w={WAYS[0]} big />
        <Card w={WAYS[1]} />
        <Card w={WAYS[2]} />
      </div>
    </section>
  );
}
