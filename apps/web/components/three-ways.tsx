import Image from "next/image";
import Link from "next/link";

/** Right after the hero: the three things only Stayshay puts in one place. Each card goes straight to its page. */

const WAYS: { title: string; line: string; photo: string; href: string; cta: string; chips: [string, string][] }[] = [
  {
    title: "Rent an apartment",
    line: "Furnished studios, rooms and bed spaces by the month. Real photos, bills often included.",
    photo: "/visuals/gen/studio-marina.webp",
    href: "/rent/studios",
    cta: "See places",
    chips: [
      ["Studios", "/rent/studios"],
      ["Rooms", "/rent/rooms"],
      ["Bed spaces", "/rent/bed-space"],
    ],
  },
  {
    title: "Book your ride",
    line: "Airport pick-up at a fixed price, a monthly pick & drop to work, or a car with a driver.",
    photo: "/visuals/gen/terminal-arrivals.webp",
    href: "/transfers",
    cta: "Book a ride",
    chips: [
      ["Airport", "/transfers"],
      ["Monthly", "/car-rental/monthly-transport-dubai"],
      ["Chauffeur", "/car-rental/chauffeur-service-dubai"],
    ],
  },
  {
    title: "Wellness at home",
    line: "Manicure, pedicure, massage and physiotherapy in your own room. Ask for a woman professional.",
    photo: "/photos/salon-at-home.jpg",
    href: "/services/wellness-at-home",
    cta: "Book a visit",
    chips: [
      ["Mani & pedi", "/services/salon-at-home"],
      ["Massage", "/services/wellness-at-home"],
      ["Physio", "/services/wellness-at-home"],
    ],
  },
];

export function ThreeWays() {
  return (
    <section className="mx-auto max-w-[1240px] px-4 pt-10 md:px-8 md:pt-14">
      <p className="eyebrow">Only on Stayshay</p>
      <h2 className="font-display mt-2 text-[28px] leading-[1.08] md:text-[38px]">Your home, your ride, your care</h2>
      <div className="snap-x-strip -mx-4 mt-6 flex gap-3 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:px-0">
        {WAYS.map((w) => (
          <article key={w.title} className="group relative flex h-[380px] w-[82%] shrink-0 snap-start flex-col justify-end overflow-hidden rounded-[26px] bg-brand-deep md:h-[420px] md:w-auto">
            <Image src={w.photo} alt="" fill sizes="(min-width: 768px) 33vw, 82vw" className="object-cover transition duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(9_44_34/0)_30%,rgb(9_44_34/0.92)_100%)]" aria-hidden />
            <div className="relative p-5 md:p-6">
              <h3 className="font-display text-[26px] leading-tight text-white md:text-[30px]">
                <Link href={w.href} className="after:absolute after:inset-0">
                  {w.title}
                </Link>
              </h3>
              <p className="mt-1.5 text-[14px] leading-snug text-white/80">{w.line}</p>
              <div className="relative z-10 mt-4 flex flex-wrap items-center gap-2">
                {w.chips.map(([label, href]) => (
                  <Link key={label} href={href} className="rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[12.5px] font-semibold text-white backdrop-blur hover:bg-white/20">
                    {label}
                  </Link>
                ))}
                <span className="ml-auto rounded-full bg-white px-4 py-1.5 text-[13px] font-bold text-brand">{w.cta} →</span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
