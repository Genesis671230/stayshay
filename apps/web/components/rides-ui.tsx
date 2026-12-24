import Image from "next/image";
import Link from "next/link";
import { ROUTES, ROUTE_GROUPS, RENTALS, fromAed, routeFare, routeTitle, type Route } from "@/lib/rides";
import { Icon } from "./ui";

/** Server-rendered pieces shared by /transfers and /car-rental pages. */

export const RIDE_HERO = "/visuals/gen/chauffeur-arrivals.webp";
export const RENT_HERO = "/visuals/rides/sedan.webp";

export function RideHero({ eyebrow, h1, answer, photo, children, points, premium = false }: { eyebrow: string; h1: string; answer: string; photo: string; children: React.ReactNode; points?: string[]; premium?: boolean }) {
  const bg = premium ? "#0b0b0c" : "#06190f";
  return (
    <section className="relative overflow-hidden text-white" style={{ background: bg }}>
      <Image src={photo} alt="" fill priority sizes="100vw" className="no-reveal object-cover opacity-50" />
      <div className="absolute inset-0" style={{ background: premium ? "linear-gradient(180deg,rgb(11 11 12/0.6),#0b0b0c 85%)" : "linear-gradient(180deg,rgb(6 25 15/0.6),#06190f 85%)" }} />
      {/* Title, booking card, explanation: one centred column at every size, so the form is always the next thing. */}
      <div className="relative mx-auto max-w-[760px] px-3 pb-10 pt-5 sm:px-4 md:pb-14 md:pt-10">
        <div className="px-1 md:text-center">
          <p className={`hidden items-center gap-2 rounded-full px-3 py-1 text-[12px] font-extrabold uppercase tracking-[0.12em] md:inline-flex ${premium ? "bg-[#e9cf98] text-[#0b0b0c]" : "bg-[#ff5a36]"}`}>
            <Icon name="car" size={13} /> {eyebrow}
          </p>
          <h1 className="font-display text-[27px] leading-[1.08] text-balance md:mt-4 md:text-[42px]">{h1}</h1>
        </div>
        <div className="mt-4 min-w-0 text-ink md:mt-6">{children}</div>
        <div className="px-1 pt-6">
          <p className="text-[15.5px] leading-relaxed text-white/85 md:text-[16px]">{answer}</p>
          <ul className="mt-5 grid grid-cols-2 gap-2.5 md:grid-cols-4 text-[14px] text-white/90">
            {(points ?? ["Fixed price, no meter", "Flight tracking", "60 min free waiting", "Pay cash or card"]).map((t) => (
              <li key={t} className="flex items-center gap-2">
                <span className={`grid size-5 shrink-0 place-items-center rounded-full ${premium ? "bg-[#e9cf98]" : "bg-[#6ee7b7]"} text-[#06190f]`}>
                  <Icon name="check" size={12} />
                </span>
                {t}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function RouteCard({ r }: { r: Route }) {
  return (
    <Link href={`/transfers/${r.slug}`} className="group flex min-w-0 items-center gap-3 rounded-[16px] bg-white p-3.5 ring-1 ring-line transition hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-18px_rgb(18_61_46/0.4)] hover:ring-brand/30 active:scale-[.98]">
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#fff0eb] text-[#e0431f]">
        <Icon name="car" size={17} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[14px] font-semibold text-ink group-hover:text-brand">{routeTitle(r)}</span>
        <span className="block text-[12px] text-muted">{r.minutes} min · {r.km} km</span>
      </span>
      <span className="font-figure shrink-0 text-right text-[13.5px] font-bold text-brand">
        <span className="block text-[10.5px] font-semibold text-muted">from</span>AED {routeFare(r)}
      </span>
    </Link>
  );
}

export function RouteDirectory({ only }: { only?: (r: Route) => boolean }) {
  return (
    <div className="space-y-10">
      {ROUTE_GROUPS.map((g) => {
        const rs = ROUTES.filter((r) => g.pick(r) && (!only || only(r)));
        if (!rs.length) return null;
        return (
          <div key={g.title}>
            <h2 className="font-display text-[24px] md:text-[30px]">{g.title}</h2>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {rs.slice(0, 9).map((r) => (
                <RouteCard key={r.slug} r={r} />
              ))}
            </div>
            {rs.length > 9 && (
              // The rest as a compact ruled list, closed by default but in the HTML so crawlers follow every route.
              <details className="group mt-3 rounded-[16px] bg-white ring-1 ring-line">
                <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-[14px] font-semibold text-brand">
                  All {rs.length} routes <Icon name="chevron-down" size={16} className="transition group-open:rotate-180" />
                </summary>
                <ul className="grid gap-x-6 px-4 pb-3 sm:grid-cols-2 lg:grid-cols-3">
                  {rs.slice(9).map((r) => (
                    <li key={r.slug} className="border-t border-line/70">
                      <Link href={`/transfers/${r.slug}`} className="flex items-center justify-between gap-3 py-2 text-[13.5px] text-ink-2 hover:text-brand">
                        <span className="truncate">{routeTitle(r)}</span>
                        <span className="font-figure shrink-0 tabular-nums">{fromAed(routeFare(r))}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function RentalLinks({ except }: { except?: string }) {
  return (
    <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
      {RENTALS.filter((r) => r.slug !== except).map((r) => (
        <Link key={r.slug} href={`/car-rental/${r.slug}`} className="group flex min-w-0 items-center justify-between gap-3 rounded-[16px] bg-white p-4 ring-1 ring-line transition hover:ring-brand/30 active:scale-[.98]">
          <span>
            <span className="block text-[14px] font-semibold text-ink group-hover:text-brand">{r.name}</span>
            <span className="block text-[12px] text-muted">{r.priceLine}</span>
          </span>
          <Icon name="arrow-right" size={15} className="text-muted group-hover:text-brand" />
        </Link>
      ))}
    </div>
  );
}

export function RideSteps() {
  const steps: [string, string][] = [
    ["Book in 30 seconds", "Pick-up, drop-off, date and your WhatsApp. No payment now."],
    ["Get a fixed price", "We confirm the car, the driver and one price on WhatsApp, usually within minutes."],
    ["Ride", "Your driver waits with your name. Pay cash or card, or by link before the ride."],
  ];
  return (
    <div className="grid gap-3 md:grid-cols-3">
      {steps.map(([t, d], i) => (
        <div key={t} className="rounded-[20px] bg-white p-5 ring-1 ring-line">
          <span className="font-figure grid size-9 place-items-center rounded-full bg-brand text-[15px] font-bold text-white">{i + 1}</span>
          <p className="mt-3 text-[16px] font-bold">{t}</p>
          <p className="mt-1 text-[14px] leading-relaxed text-ink-2">{d}</p>
        </div>
      ))}
    </div>
  );
}

/** Homepage band: the most-searched routes, one tap to book. */
export function HomeRides() {
  const pick = ["dxb-airport-to-marina", "dxb-airport-to-downtown", "dxb-airport-to-deira", "dubai-to-abu-dhabi", "auh-airport-to-dubai", "auh-airport-to-abu-dhabi"];
  const rs = pick.map((s) => ROUTES.find((r) => r.slug === s)).filter((r): r is Route => !!r);
  return (
    <section className="mx-auto max-w-[1240px] px-4 pt-14 md:px-8 md:pt-20">
      <div className="relative overflow-hidden rounded-[28px] bg-[#06190f] p-6 text-white md:p-10">
        <Image src={RIDE_HERO} alt="" fill sizes="100vw" className="no-reveal object-cover opacity-35" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,#06190f_40%,rgb(6_25_15/0.6))]" />
        <div className="relative grid gap-8 lg:grid-cols-[1fr_1.15fr] lg:items-center">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-[#ff5a36] px-3 py-1 text-[11.5px] font-extrabold uppercase tracking-[0.12em]">
              <Icon name="car" size={13} /> Fixed price rides
            </p>
            <h2 className="font-display mt-3 text-[30px] leading-[1.08] md:text-[44px]">Landing in the UAE? Your driver is waiting.</h2>
            <p className="mt-3 max-w-[460px] text-[15px] text-white/80">DXB, Abu Dhabi, Al Maktoum and Sharjah airports to your room, Dubai ↔ Abu Dhabi, and car rental by the day or month.</p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link href="/transfers" className="inline-flex h-12 items-center gap-2 rounded-full bg-[#ff5a36] px-6 text-[15px] font-bold text-white shadow-[0_14px_30px_-14px_rgb(255_90_54/0.9)] transition hover:brightness-105 active:scale-[.98]">
                Book a transfer <Icon name="arrow-right" size={16} />
              </Link>
              <Link href="/car-rental" className="inline-flex h-12 items-center gap-2 rounded-full bg-white/10 px-5 text-[15px] font-semibold text-white ring-1 ring-white/25 transition hover:bg-white/15 active:scale-[.98]">
                <Icon name="key" size={16} /> Rent a car
              </Link>
            </div>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {rs.map((r) => (
              <RouteCard key={r.slug} r={r} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
