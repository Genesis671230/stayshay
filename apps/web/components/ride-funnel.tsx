import Image from "next/image";
import Link from "next/link";
import { RENTALS, VEHICLES, routeFare, type Route } from "@/lib/rides";
import { MOVE_BUNDLE, rentalExtra, type GuideBlock, type RentalTier } from "@/lib/ride-content";
import { RENTAL_PHOTO, RP, VEHICLE_PHOTO } from "@/lib/ride-photos";
import { PickCar } from "./ride-funnel-client";
import { WaButton } from "./wa-button";
import { Icon } from "./ui";

/**
 * Long-form sales sections for ride and car pages, in the order a buyer thinks:
 * trust → pick a car → why us vs the alternatives → everything included → no-risk promise → the full guide →
 * bundle → last call. Server-rendered so search engines and AI crawlers read every word.
 */

const wrap = "mx-auto max-w-[1180px] px-4 md:px-8";
const h2 = "font-display text-[26px] leading-[1.1] md:text-[36px]";

export function TrustStrip({ premium = false }: { premium?: boolean }) {
  const items: [Parameters<typeof Icon>[0]["name"], string][] = premium
    ? [["shield", "Fully insured, licensed companies"], ["key", "Exact car confirmed in writing"], ["calendar", "Delivered to your door"], ["chat", "One WhatsApp, a real person"]]
    : [["lock", "Fixed price before you go"], ["shield", "Full refund if no car is confirmed"], ["calendar", "Free cancellation up to 6 h"], ["chat", "WhatsApp, a real person replies"]];
  return (
    <div className="border-b border-line bg-white">
      <div className={`${wrap} grid grid-cols-2 gap-x-4 gap-y-3 py-4 md:grid-cols-4`}>
        {items.map(([i, t]) => (
          <p key={t} className="flex items-center gap-2.5 text-[13.5px] font-semibold text-ink-2">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-mint text-brand">
              <Icon name={i} size={15} />
            </span>
            {t}
          </p>
        ))}
      </div>
    </div>
  );
}

/** Photo cards per car class with the route price. Tapping one picks it in the booking card. */
export function VehicleShowcase({ r }: { r?: Route }) {
  return (
    <section className={`${wrap} py-14`}>
      <p className="text-[12.5px] font-extrabold uppercase tracking-[0.14em] text-[#e0431f]">Choose your car</p>
      <h2 className={`${h2} mt-2`}>{r ? `${r.from.short} to ${r.to.short}: one fixed price per car` : "One fixed price per car, whatever the traffic"}</h2>
      <div className="mt-7 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        {VEHICLES.map((v) => (
          <div key={v.key} className="group overflow-hidden rounded-[22px] bg-white ring-1 ring-line transition hover:-translate-y-1 hover:shadow-[0_24px_50px_-28px_rgb(18_61_46/0.5)]">
            <div className="relative aspect-[4/3] overflow-hidden bg-[#06190f]">
              <Image src={VEHICLE_PHOTO[v.key]} alt={`${v.name}: ${v.examples}`} fill sizes="(min-width:1024px) 280px, 50vw" className="object-cover transition duration-500 group-hover:scale-105" />
              {v.key === "luxury" && <span className="absolute left-3 top-3 rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#e9cf98]">Business & VIP</span>}
              {v.key === "van" && <span className="absolute left-3 top-3 rounded-full bg-[#ff5a36] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">Best per person</span>}
            </div>
            <div className="p-3 md:p-4">
              <p className="text-[15.5px] font-bold md:text-[17px]">{v.name}</p>
              <p className="text-[13px] text-muted">{v.seats} · {v.bags}</p>
              <p className="hidden text-[12.5px] text-muted md:block">{v.examples}</p>
              <div className="mt-3 flex flex-wrap items-end justify-between gap-2">
                {r ? (
                  <p className="font-figure text-[19px] font-bold leading-none text-brand md:text-[22px]">
                    <span className="block text-[11px] font-semibold text-muted">starting from</span>AED {routeFare(r, v.key)}
                  </p>
                ) : (
                  <p className="text-[13px] font-semibold text-ink-2">Priced per route</p>
                )}
                <PickCar vehicle={v.key} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-ink px-3.5 text-[13px] font-bold text-white md:h-10 md:px-4 md:text-[13.5px] transition hover:bg-brand active:scale-[.97]">
                  Book <Icon name="arrow-right" size={14} />
                </PickCar>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/** Honest comparison: what each option gives you. No competitor prices. */
export function CompareTable({ airport }: { airport: boolean }) {
  const rows: [string, boolean | string, boolean | string, boolean | string][] = [
    ["Price known before you travel", true, false, "Changes with demand"],
    ["Price stays the same in traffic", true, false, false],
    [airport ? "Driver waits at arrivals with your name" : "Driver confirmed in advance", true, false, false],
    [airport ? "Flight tracked, waits if you're late" : "Waiting time included", true, false, false],
    ["7-seat van or luxury car on request", true, "Sometimes", "Sometimes"],
    ["Tolls and parking included", true, false, true],
    ["Book the night before for a 4am ride", true, false, false],
  ];
  const cell = (v: boolean | string) =>
    v === true ? <Icon name="check" size={18} className="mx-auto text-brand" /> : v === false ? <span className="block text-center text-muted">–</span> : <span className="block text-center text-[12.5px] text-ink-2">{v}</span>;
  return (
    <section className={`${wrap} pb-14`}>
      <h2 className={h2}>Booked car vs taxi rank vs ride app</h2>
      <div className="mt-6 overflow-x-auto rounded-[22px] bg-white ring-1 ring-line">
        <table className="w-full min-w-[560px] text-[14px]">
          <thead>
            <tr className="border-b border-line text-left">
              <th className="px-4 py-3.5 font-semibold text-muted"> </th>
              <th className="bg-[#f0faf4] px-4 py-3.5 text-center font-bold text-brand">Stayshay car</th>
              <th className="px-4 py-3.5 text-center font-semibold">{airport ? "Airport taxi rank" : "Street taxi"}</th>
              <th className="px-4 py-3.5 text-center font-semibold">Ride app</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([k, a, b, c]) => (
              <tr key={k} className="border-b border-line last:border-0">
                <td className="px-4 py-3 font-medium">{k}</td>
                <td className="bg-[#f0faf4] px-4 py-3">{cell(a)}</td>
                <td className="px-4 py-3">{cell(b)}</td>
                <td className="px-4 py-3">{cell(c)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/** "Everything included in one price" offer stack. */
export function OfferStack({ price, airport }: { price?: number; airport: boolean }) {
  const items: [string, string][] = [
    [airport ? "Meet & greet at arrivals" : "Door-to-door pick-up", airport ? "A driver with your name on a sign, who helps with your bags." : "From your building lobby to the exact door you're going to."],
    [airport ? "Flight tracking + 60 free minutes" : "Waiting time included", airport ? "Delayed? The driver adjusts. The clock starts when you land." : "15 minutes of free waiting at pick-up."],
    ["Salik tolls and parking", "Already in the price. Nothing extra at the end."],
    ["Child seat on request", "Free. Tell us the child's age in the note."],
    ["Driver details on WhatsApp", "Name, car and plate before pick-up, and a real person if anything changes."],
    ["Pay how you like", "Card now by secure link, or pay the driver in cash or by card."],
  ];
  return (
    <section className="bg-[#06190f] py-16 text-white">
      <div className={`${wrap} grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-center`}>
        <div>
          <p className="text-[12.5px] font-extrabold uppercase tracking-[0.14em] text-[#ff8a6b]">One price. Everything in it.</p>
          <h2 className="font-display mt-2 text-[30px] leading-[1.08] md:text-[42px]">{price ? `From AED ${price}, and that's the whole bill` : "The price you agree is the price you pay"}</h2>
          <p className="mt-4 max-w-[440px] text-[15.5px] leading-relaxed text-white/75">No meter running in traffic, no airport surcharge, no toll added at the end, no surge at 2am.</p>
          <PickCar className="mt-7 inline-flex h-[52px] items-center gap-2 rounded-full bg-[#ff5a36] px-7 text-[16px] font-bold shadow-[0_14px_30px_-14px_rgb(255_90_54/0.9)] transition hover:brightness-105 active:scale-[.98]">
            Lock my price <Icon name="arrow-right" size={17} />
          </PickCar>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {items.map(([t, d]) => (
            <div key={t} className="rounded-[18px] bg-white/[0.06] p-4 ring-1 ring-white/10">
              <p className="flex items-center gap-2 text-[15px] font-bold">
                <span className="grid size-6 place-items-center rounded-full bg-[#6ee7b7] text-[#06190f]">
                  <Icon name="check" size={13} />
                </span>
                {t}
              </p>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-white/70">{d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Guarantee({ premium = false }: { premium?: boolean }) {
  const p: [string, string][] = premium
    ? [
        ["The car you booked", "Exact make, model and year in writing. If it isn't the car you were promised, you don't pay."],
        ["Every cost up front", "Deposit, insurance excess and mileage limit in the quote before you pay anything."],
        ["One person on WhatsApp", "One contact from quote to return, not a call centre."],
      ]
    : [
        ["Price locked", "The fixed price we confirm is the price you pay. Traffic, delays and tolls are our problem."],
        ["Car confirmed or money back", "Paid by card and we can't confirm a car? Full refund, no questions."],
        ["Free cancellation", "Plans change. Cancel up to 6 hours before pick-up and pay nothing."],
      ];
  return (
    <section className={`${wrap} py-14`}>
      <div className="rounded-[28px] bg-[#fff6ef] p-6 ring-1 ring-[#ffd9c7] md:p-10">
        <div className="flex items-center gap-3">
          <span className="grid size-12 place-items-center rounded-full bg-[#ff5a36] text-white">
            <Icon name="shield" size={22} />
          </span>
          <h2 className="font-display text-[26px] leading-tight md:text-[34px]">The no-risk promise</h2>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {p.map(([t, d]) => (
            <div key={t}>
              <p className="text-[16.5px] font-bold">{t}</p>
              <p className="mt-1 text-[14.5px] leading-relaxed text-ink-2">{d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Answer-first long guide: each block is one question a person (or ChatGPT) asks. */
export function GuideSections({ title, blocks }: { title: string; blocks: GuideBlock[] }) {
  return (
    <section className="mx-auto max-w-[860px] px-4 pb-6 md:px-8">
      <h2 className={h2}>{title}</h2>
      <div className="mt-6 space-y-9">
        {blocks.map((b) => (
          <article key={b.h}>
            <h3 className="text-[20px] font-bold leading-snug md:text-[22px]">{b.h}</h3>
            {b.p.map((t) => (
              <p key={t} className="mt-2.5 text-[15.5px] leading-[1.7] text-ink-2">{t}</p>
            ))}
            {b.list && (
              <ul className="mt-3 space-y-1.5">
                {b.list.map((t) => (
                  <li key={t} className="flex gap-2.5 text-[15px] text-ink-2">
                    <Icon name="check" size={16} className="mt-1 shrink-0 text-brand" />
                    {t}
                  </li>
                ))}
              </ul>
            )}
            {b.table && (
              <div className="mt-4 overflow-hidden rounded-[16px] ring-1 ring-line">
                <table className="w-full text-[14px]">
                  <tbody>
                    {b.table.map(([k, v]) => (
                      <tr key={k} className="border-b border-line bg-white last:border-0">
                        <td className="px-4 py-3">{k}</td>
                        <td className="font-figure px-4 py-3 text-right font-bold text-brand">{v}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}

/** Rooms + ride bundle: the cross-sell into the core business. */
export function MoveBundle({ areaSlug, areaName }: { areaSlug?: string; areaName?: string }) {
  return (
    <section className={`${wrap} py-14`}>
      <div className="relative overflow-hidden rounded-[28px] bg-brand-deep text-white">
        <Image src={RP.studio} alt="" fill sizes="100vw" className="object-cover opacity-30" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(18_61_46)_35%,rgb(18_61_46/0.5))]" />
        <div className="relative grid gap-6 p-6 md:grid-cols-[1.4fr_1fr] md:items-center md:p-10">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-[11.5px] font-extrabold uppercase tracking-[0.12em]">
              <Icon name="gift" size={13} /> Move-in bundle
            </p>
            <h2 className="font-display mt-3 text-[28px] leading-[1.1] md:text-[38px]">{MOVE_BUNDLE.title}</h2>
            <p className="mt-3 max-w-[520px] text-[15.5px] text-white/80">{MOVE_BUNDLE.body}</p>
          </div>
          <div className="grid gap-2.5">
            <Link href={areaSlug ? `/areas/${areaSlug}` : "/search"} className="flex h-[52px] items-center justify-center gap-2 rounded-full bg-white text-[15.5px] font-bold text-brand-deep transition active:scale-[.98]">
              <Icon name="bed" size={18} /> {areaName ? `See rooms in ${areaName}` : "See rooms and studios"}
            </Link>
            <WaButton
              text={`Hi Patricia, I'm moving to the UAE${areaName ? ` (${areaName})` : ""}. I need a room and an airport pick-up.`}
              kind="ride"
              label={`bundle ${areaName ?? ""}`}
              className="flex h-[52px] items-center justify-center gap-2 rounded-full bg-[#25D366] text-[15.5px] font-bold text-white"
            >
              <Icon name="whatsapp" size={18} /> Plan my move on WhatsApp
            </WaButton>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Last call at the bottom of every long page. */
export function FinalCta({ title, sub, wa, photo = RP.night }: { title: string; sub: string; wa: string; photo?: string }) {
  return (
    <section className="relative overflow-hidden bg-[#06190f] text-white">
      <Image src={photo} alt="" fill sizes="100vw" className="object-cover opacity-40" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(6_25_15/0.5),#06190f)]" />
      <div className="relative mx-auto max-w-[760px] px-4 py-20 text-center md:py-24">
        <h2 className="font-display text-[32px] leading-[1.06] md:text-[48px]">{title}</h2>
        <p className="mx-auto mt-4 max-w-[520px] text-[16px] text-white/80">{sub}</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <PickCar className="flex h-14 items-center justify-center gap-2 rounded-full bg-[#ff5a36] px-8 text-[16.5px] font-bold shadow-[0_14px_30px_-14px_rgb(255_90_54/0.9)] transition hover:brightness-105 active:scale-[.98]">
            <Icon name="car" size={19} /> Book now
          </PickCar>
          <WaButton text={wa} kind="ride" label={`final ${title}`.slice(0, 80)} className="flex h-14 items-center justify-center gap-2 rounded-full bg-white/10 px-8 text-[16.5px] font-bold ring-1 ring-white/30 transition hover:bg-white/15">
            <Icon name="whatsapp" size={19} /> Ask on WhatsApp
          </WaButton>
        </div>
      </div>
    </section>
  );
}

/** Price table for rental pages. */
export function RentalPriceTable({ rows, note }: { rows: [string, string][]; note: string }) {
  return (
    <div className="overflow-hidden rounded-[20px] bg-white ring-1 ring-line">
      {rows.map(([k, v]) => (
        <div key={k} className="flex flex-col gap-1 border-b border-line px-5 py-4 last:border-0 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-[15px] font-semibold">{k}</span>
          <span className="font-figure text-[15px] font-bold text-brand">{v}</span>
        </div>
      ))}
      <p className="bg-surface px-5 py-3 text-[12.5px] text-muted">{note}</p>
    </div>
  );
}

const TIER_TITLES: [RentalTier, string][] = [
  ["commute", "Monthly pick & drop and car lift"],
  ["monthly", "Monthly car rental"],
  ["budget", "Cheap daily and weekly cars"],
  ["driver", "Car with driver"],
  ["premium", "Luxury, chauffeur and supercars"],
];

/** All rentals, grouped by what the buyer is after: budget at the top, premium at the bottom. */
export function RentalGroups({ except, only }: { except?: string; only?: RentalTier[] }) {
  return (
    <div className="space-y-9">
      {TIER_TITLES.filter(([t]) => !only || only.includes(t)).map(([t, title]) => {
        const list = RENTALS.filter((r) => r.slug !== except && rentalExtra(r).tier === t);
        if (!list.length) return null;
        return (
          <div key={t}>
            <h3 className="text-[19px] font-bold">{title}</h3>
            <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-3">
              {list.map((r) => {
                const dark = t === "premium";
                return (
                  <Link
                    key={r.slug}
                    href={`/car-rental/${r.slug}`}
                    className={`group flex min-w-0 flex-col overflow-hidden rounded-[18px] ring-1 transition active:scale-[.98] ${dark ? "bg-[#0b0b0c] text-white ring-[#e9cf98]/30 hover:ring-[#e9cf98]" : "bg-white ring-line hover:ring-brand/30 hover:shadow-[0_14px_30px_-18px_rgb(0_0_0/0.35)]"}`}
                  >
                    <span className="relative block aspect-[16/10] w-full overflow-hidden bg-[#eef2ef]">
                      <Image src={RENTAL_PHOTO[r.slug] ?? RP.sedan} alt={r.name} fill sizes="(min-width: 1024px) 360px, 50vw" className="object-cover transition duration-500 group-hover:scale-[1.04]" />
                    </span>
                    <span className="flex min-w-0 flex-1 items-end justify-between gap-2 p-3 md:p-4">
                      <span className="min-w-0">
                        <span className={`block text-[13.5px] font-semibold leading-snug md:text-[14.5px] ${dark ? "" : "text-ink group-hover:text-brand"}`}>{r.name}</span>
                        <span className={`mt-0.5 block text-[11.5px] md:text-[12.5px] ${dark ? "text-[#e9cf98]" : "text-muted"}`}>{r.priceLine}</span>
                      </span>
                      <Icon name="arrow-right" size={15} className="mb-0.5 shrink-0 opacity-60" />
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
