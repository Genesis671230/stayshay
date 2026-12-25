import { CityText } from "@/components/city";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/sections";
import { MarketplaceProvider } from "@/components/marketplace";
import { JsonLd } from "@/components/json-ld";
import { Faq } from "@/components/seo-blocks";
import { Icon } from "@/components/ui";
import { RideRequest } from "@/components/ride-request";
import { areaRidePlaces, nearbyPlaces, ridePath } from "@/lib/area-rides";
import { RIDE_SERVICES, unitLabel, type RideService, type Vehicle } from "@/lib/fleet-data";
import { legs, pricedCars, ridePagePath } from "@/lib/ride-pages";
import { SITE, breadcrumbLd, faqLd } from "@/lib/seo";
import { fromOffer, type Place } from "@/lib/rides";

const wrap = "mx-auto max-w-[1180px] px-4 md:px-8";
const aed = (n: number) => `AED ${n.toLocaleString("en")}`;

export function rideServiceMetadata(s: RideService, p?: Place): Metadata {
  const where = p?.short ?? "Dubai";
  const description = s.answer(where).slice(0, 158);
  return { title: s.title(where), description, alternates: { canonical: ridePagePath(s, p) }, openGraph: { title: s.title(where), description, images: [s.photo] } };
}

/** One ride service, Dubai-wide or from one area: hero, the booking stage, published prices, drive times, checks, FAQ. */
export function RideServicePage({ s, p, fleet }: { s: RideService; p?: Place; fleet: Vehicle[] }) {
  const where = p?.short ?? "Dubai";
  const cars = pricedCars(fleet, s, p);
  const ls = legs(s, p);
  const unit = unitLabel(s.unit);
  const hourly = s.unit === "hour";
  const lead = cars[0];
  const faq: [string, string][] = [
    [`How much is ${s.name.toLowerCase()} from ${where}?`, lead ? `Starting from ${aed(hourly ? lead.price * lead.minHours : lead.price)} ${hourly ? `for ${lead.minHours} hours in a ${lead.name}` : `${unit} in a ${lead.name}`}. The table above lists the starting price of every car. The final price is confirmed in writing before you pay.` : "Send your date and group size and we quote in minutes."],
    ...s.faq(where),
    ["Who drives?", "Licensed partner operators with professional chauffeurs. You get the driver's name, the car plate and a photo before pickup. The model shown is the one we book, or a similar car of the same class."],
  ];
  const crumbs: [string, string][] = [["Home", "/"], ["Rides", "/rides"], [s.name, ridePagePath(s)], ...(p ? ([[p.short, ridePagePath(s, p)]] as [string, string][]) : [])];
  const others = RIDE_SERVICES.filter((x) => x.key !== s.key);
  const near = p ? nearbyPlaces(p, 10) : areaRidePlaces().slice(0, 40);
  const bg = s.premium ? "#0b0b0c" : "#06190f";

  return (
    <MarketplaceProvider listings={[]}>
      <Header />
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Service",
            name: s.h1(where),
            serviceType: s.name,
            url: `${SITE}${ridePagePath(s, p)}`,
            areaServed: { "@type": "Place", name: p?.name ?? "Dubai" },
            provider: { "@type": "Organization", name: "Stayshay", url: SITE },
            offers: cars.map((c) => fromOffer(`${c.name} · ${s.name}`, hourly ? c.price * c.minHours : c.price, { description: hourly ? `${c.minHours} hours minimum` : unit })),
          },
          faqLd(faq),
          breadcrumbLd(crumbs),
        ]}
      />
      <main data-track-section={`ride_${s.key}`}>
        <section className="relative overflow-hidden text-white" style={{ background: bg }}>
          <Image src={s.photo} alt="" fill priority sizes="100vw" className="no-reveal object-cover opacity-45" />
          <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, ${bg}cc 0%, ${bg}66 40%, ${bg} 100%)` }} />
          <div className={`${wrap} relative pb-24 pt-5 md:pb-36 md:pt-16`}>
            <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[12.5px] text-white/60">
              {crumbs.map(([n, h], i) => (
                <span key={h} className="flex items-center gap-1.5">
                  {i > 0 && <span>/</span>}
                  {i < crumbs.length - 1 ? <Link href={h} className="hover:text-white">{n}</Link> : <span className="text-white/90">{n}</span>}
                </span>
              ))}
            </nav>
            <p className={`mt-6 hidden items-center gap-2 rounded-full px-3 py-1 text-[11.5px] md:inline-flex font-extrabold uppercase tracking-[0.12em] ${s.premium ? "bg-[#e9cf98] text-[#0b0b0c]" : "bg-white text-brand"}`}>
              <Icon name="car" size={13} /> {s.eyebrow}
            </p>
            <h1 className="font-display mt-3 max-w-[880px] text-[28px] leading-[1.06] md:mt-4 md:leading-[1.03] md:text-[60px]">{p ? s.h1(where) : <CityText>{s.h1(where)}</CityText>}</h1>
            <p className="mt-4 hidden max-w-[680px] text-[16px] leading-relaxed text-white/85 md:block md:text-[17.5px]">{s.answer(where)}</p>
            <ul className="mt-6 hidden max-w-[820px] flex-wrap gap-2 text-[13px] md:flex">
              {s.included.slice(0, 4).map((t) => (
                <li key={t} className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 ring-1 ring-white/15">
                  <Icon name="check" size={12} /> {t}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={`${wrap} relative -mt-20 md:-mt-28`}>
          <RideRequest
            service={s.key}
            serviceName={s.name}
            unit={s.unit}
            unitLabel={unit}
            area={p?.name ?? "Dubai"}
            cars={[...cars].sort((a, b) => Number(b.key === s.lead) - Number(a.key === s.lead)).map((c) => ({ key: c.key, name: c.name, class: c.class, seats: c.seats, bags: c.bags, photo: c.photo, price: c.price, minHours: hourly ? c.minHours : 1 }))}
            destinations={ls.map((l) => l.name)}
            wa={s.wa(p?.name ?? "Dubai")}
            dark={s.premium}
          />
        </section>
        {/* Phones get the form first and the explanation right after it. */}
        <section className={`${wrap} pt-6 md:hidden`}>
          <p className="text-[15.5px] leading-relaxed text-ink-2">{s.answer(where)}</p>
        </section>

        <section className={`${wrap} mt-14`}>
          <p className="eyebrow">Published prices</p>
          <h2 className="font-display mt-2 text-[28px] leading-tight md:text-[38px]">
            {s.name}{p ? ` from ${where}` : ""}, by car
          </h2>
          <p className="mt-2 max-w-[720px] text-[14.5px] text-muted">“From” prices {p ? `from ${p.short}` : "within Dubai"}, VAT included. Fuel, Salik tolls and parking are included unless the trip needs a permit or a ticket. Confirmed in writing before you pay.</p>
          <div className="mt-6 overflow-x-auto rounded-[20px] bg-white ring-1 ring-line">
            <table className="w-full min-w-[620px] text-left text-[14px]">
              <thead className="bg-surface text-[12px] uppercase tracking-[0.08em] text-muted">
                <tr>
                  <th className="px-5 py-3">Car (or similar)</th>
                  <th className="px-3 py-3">Class</th>
                  <th className="px-3 py-3">Seats · bags</th>
                  <th className="px-5 py-3 text-right">{hourly ? "Per hour · minimum" : unit}</th>
                </tr>
              </thead>
              <tbody>
                {cars.map((c) => (
                  <tr key={c.key} className="border-t border-line">
                    <td className="px-5 py-3">
                      <span className="flex items-center gap-3">
                        <span className="relative h-10 w-14 shrink-0 overflow-hidden rounded-[8px] bg-surface">
                          <Image src={c.photo} alt="" fill sizes="56px" className="object-cover" />
                        </span>
                        <span className="font-semibold">{c.name}</span>
                      </span>
                    </td>
                    <td className="px-3 py-3 text-ink-2">{c.class}</td>
                    <td className="px-3 py-3 text-ink-2">
                      {c.seats} · {c.bags}
                    </td>
                    <td className="font-figure px-5 py-3 text-right font-bold tabular-nums">{hourly ? `from ${aed(c.price * c.minHours)} · ${c.minHours} h` : `from ${aed(c.price)}`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className={`${wrap} mt-12 grid gap-6 md:grid-cols-[1fr_1fr]`}>
          <div className="rounded-[22px] bg-white p-6 ring-1 ring-line">
            <h2 className="font-display text-[24px]">Drive times from {where}</h2>
            <ul className="mt-3 divide-y divide-line text-[14.5px]">
              {ls.map((l) => (
                <li key={l.name} className="flex items-center justify-between gap-3 py-3">
                  <span>{l.name}</span>
                  <span className="font-figure tabular-nums text-muted">
                    ~{l.km} km · {l.minutes} min
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-[22px] bg-[#f6f2ec] p-6 ring-1 ring-line">
            <h2 className="font-display text-[24px]">What’s included</h2>
            <ul className="mt-3 grid gap-2 text-[14.5px] text-ink-2">
              {s.included.map((t) => (
                <li key={t} className="flex gap-2.5">
                  <Icon name="check" size={16} className="mt-0.5 shrink-0 text-brand" /> {t}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={`${wrap} mt-6`}>
          <div className="rounded-[22px] bg-brand-deep p-6 text-white md:p-8">
            <h2 className="font-display text-[24px] md:text-[30px]">Check these before you pay anyone</h2>
            <ul className="mt-4 grid gap-x-8 gap-y-2.5 text-[14.5px] text-white/85 md:grid-cols-2">
              {s.checks.map((t) => (
                <li key={t} className="flex gap-2.5">
                  <Icon name="shield" size={16} className="mt-0.5 shrink-0 text-[#bfeed6]" /> {t}
                </li>
              ))}
            </ul>
            <p className="mt-5 text-[13px] text-white/60">We answer every one of these in writing with your quote.</p>
          </div>
        </section>


        <div className="mx-auto max-w-[820px] px-4 pt-10 md:px-8">
          <Faq faq={faq} />
        </div>

        <section className={`${wrap} mt-10 border-t border-line pt-10`}>
          <h2 className="font-display text-[24px]">More rides from {where}</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {p && (
              <Link href={ridePath("airport-pickup", p)} className="rounded-full bg-surface px-4 py-2 text-[14px] font-semibold hover:text-brand">
                Airport pick-up to {p.short}
              </Link>
            )}
            {others.map((o) => (
              <Link key={o.key} href={ridePagePath(o, p)} className="rounded-full bg-surface px-4 py-2 text-[14px] font-semibold hover:text-brand">
                {o.name}
              </Link>
            ))}
          </div>
          <h2 className="font-display mt-10 text-[24px]">{s.name} in {p ? "nearby areas" : "every area"}</h2>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[14px] text-ink-2">
            {near.map((n) => (
              <Link key={n.key} href={ridePagePath(s, n)} className="hover:text-brand">
                {s.name} from {n.short}
              </Link>
            ))}
          </div>
          {p?.area && (
            <p className="mt-8 text-[14px] text-muted">
              Moving to {p.short}?{" "}
              <Link href={`/areas/${p.area}`} className="font-semibold text-brand underline underline-offset-4">
                See furnished rooms and studios in {p.short}
              </Link>
            </p>
          )}
        </section>
        <div className="h-16" />
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
