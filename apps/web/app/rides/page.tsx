import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { RideBooking } from "@/components/ride-booking";
import { CarLine } from "@/components/car-line";
import { Header } from "@/components/header";
import { Footer } from "@/components/sections";
import { MarketplaceProvider } from "@/components/marketplace";
import { JsonLd } from "@/components/json-ld";
import { readFleet } from "@/lib/fleet";
import { RIDE_SERVICES, unitLabel } from "@/lib/fleet-data";
import { pricedCars } from "@/lib/ride-pages";
import { SITE } from "@/lib/seo";

export const revalidate = 600;
export const metadata: Metadata = {
  title: "Rides in Dubai: airport pick-up, desert safari, tours, students, limousines, weddings, fleets",
  description: "Private cars with professional chauffeurs for every plan in Dubai: airport pick-up, desert safari, city tours, weekend trips, student pick & drop, graduation limousines, corporate fleets and wedding cars. Published prices by car.",
  alternates: { canonical: "/rides" },
};

const aed = (n: number) => `AED ${n.toLocaleString("en")}`;

export default async function Page() {
  const fleet = await readFleet();
  const items = [
    { href: "/transfers", name: "Airport pick-up", line: "DXB, DWC, AUH and SHJ to your door, flight tracking, driver in arrivals", photo: "/visuals/rides/arrivals.webp", from: "" },
    ...RIDE_SERVICES.map((s) => {
      const c = pricedCars(fleet, s)[0];
      return { href: `/rides/${s.key}`, name: s.name, line: s.answer("Dubai").split(". ")[0] + ".", photo: s.photo, from: c ? `from ${aed(s.unit === "hour" ? c.price * c.minHours : c.price)} ${s.unit === "hour" ? `· ${c.minHours} h` : unitLabel(s.unit)}` : "" };
    }),
  ];
  return (
    <MarketplaceProvider listings={[]}>
      <Header />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ItemList", name: "Stayshay rides in Dubai", itemListElement: items.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.name, url: `${SITE}${x.href}` })) }} />
      <main className="pb-20" data-track-section="rides_index">
        <section className="relative overflow-hidden bg-[#06190f] px-3 pb-10 pt-6 md:pb-14 md:pt-10">
          <Image src="/visuals/rides/marina.webp" alt="" fill priority sizes="100vw" className="no-reveal object-cover opacity-60" />
          <span className="absolute inset-0 bg-[linear-gradient(180deg,rgb(6_25_15/.55),rgb(6_25_15/.25)_45%,rgb(6_25_15/.85))]" aria-hidden />
          <div className="relative mx-auto max-w-[620px]">
            <h1 className="font-display text-center text-[30px] leading-[1.08] text-balance text-white md:text-[46px]">Book a ride anywhere in the UAE</h1>
            <p className="mt-2 text-center text-[16px] text-white/90">Add two places and book. Your quote follows in a moment.</p>
            <div className="mt-5">
              <RideBooking mode="transfer" />
            </div>
          </div>
        </section>
        <CarLine />
        <div className="mx-auto max-w-[1240px] px-4 md:px-8">
        <nav aria-label="Other rides" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0">
          {[["Monthly car lift", "/car-lift"], ["Car with driver", "/car-service"], ["Rent a car", "/car-rental"], ["Safari, tours and weddings", "#plans"]].map(([n, h]) => (
            <Link key={h} href={h} className="inline-flex h-11 shrink-0 items-center rounded-full border border-line-strong bg-white px-4 text-[14.5px] font-semibold text-ink-2 hover:border-ink">
              {n}
            </Link>
          ))}
        </nav>
        <h2 id="plans" className="font-display mt-12 scroll-mt-24 text-[26px] leading-[1.1] md:text-[36px]">Safari, tours, weddings and more</h2>
        <div className="mt-5 grid grid-cols-2 gap-2.5 md:mt-10 md:gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((x, i) => (
            <Link key={x.href} href={x.href} className={`group relative flex min-h-[190px] md:min-h-[320px] flex-col justify-end overflow-hidden rounded-[24px] bg-brand-deep text-white ${i === 0 ? "col-span-2 sm:col-span-1 lg:col-span-2" : ""}`}>
              <Image src={x.photo} alt="" fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover transition duration-700 group-hover:scale-105" />
              <span className="absolute inset-0 bg-[linear-gradient(180deg,rgb(6_25_15/0)_30%,rgb(6_25_15/0.92)_100%)]" />
              <span className="absolute right-4 top-4 hidden size-10 place-items-center rounded-full bg-white text-brand transition group-hover:rotate-45 md:grid">
                <ArrowUpRight className="size-5" />
              </span>
              <span className="relative p-3.5 md:p-5">
                {x.from && <span className="font-figure text-[12px] font-semibold uppercase tracking-[0.12em] text-white/70">{x.from}</span>}
                <span className="font-display mt-1 block text-[18px] leading-tight md:text-[26px]">{x.name}</span>
                <span className="mt-1 hidden text-[13.5px] text-white/80 md:block">{x.line}</span>
              </span>
            </Link>
          ))}
        </div>
        </div>
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
