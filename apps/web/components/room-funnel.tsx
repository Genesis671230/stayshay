import Image from "next/image";
import Link from "next/link";
import { PHOTOS, TYPE_LABEL, TYPE_LABEL_PLURAL, type Area, type Listing, type ListingType } from "@stayshay/core/src/client.ts";
import { ROUTES, routeFare, routeTitle } from "@/lib/rides";
import { RENT_TYPES, priceStats, rentPath } from "@/lib/seo";
import { FACTS_CHECKED, leaseCost } from "@/lib/market-facts";
import { RP } from "@/lib/ride-photos";
import { WaButton } from "./wa-button";
import { Icon, aed } from "./ui";

/**
 * Sales sections under the listings on every /rent and /areas page: the full cost up front, a ladder from the
 * cheapest bed to a private studio (down-sell and up-sell on the same page), why book here, the move-in bundle
 * (room + airport pick-up + monthly transport) and the reservation promise. Only real numbers from live listings.
 */

const FEE: Record<string, string> = { bed_space: "Free", partition: "AED 200", room: "AED 200", studio: "10% of one month" };
const LADDER_NOTE: Record<string, string> = {
  bed_space: "Cheapest way to live in the city. Shared room, your own bed and locker.",
  partition: "Your own walled space in a shared flat. Privacy at near bed-space prices.",
  room: "A real room with a door that locks. Share the kitchen, not the bedroom.",
  studio: "Your own front door, kitchen and bathroom. Furnished, often bills included.",
};

export function RoomFunnel({ all, listings, type, area }: { all: Listing[]; listings: Listing[]; type?: ListingType; area?: Area }) {
  const scope = area ? all.filter((l) => l.areaSlug === area.slug) : all;
  const ladder = RENT_TYPES.map((t) => ({ t, s: priceStats(scope.filter((l) => l.type === t)) }));
  const stats = priceStats(listings);
  const route = area ? ROUTES.find((r) => r.from.key === "dxb" && r.to.area === area.slug) ?? ROUTES.find((r) => r.to.area === area.slug) : undefined;
  const place = area?.name ?? "Dubai";
  const label = type ? TYPE_LABEL[type].toLowerCase() : "place";
  const lease = type === "studio" ? leaseCost(place, area?.slug) : null;
  const wrap = "mt-14";
  const h2 = "font-display text-[26px] leading-[1.1] md:text-[34px]";

  return (
    <div>
      {/* 1. Full cost, answer-first */}
      {type && type !== "roommate" && (
        <section className={wrap}>
          <h2 className={h2}>
            What a {label} in {place} really costs
          </h2>
          <p className="mt-3 max-w-[760px] text-[15.5px] leading-relaxed text-ink-2">
            {stats
              ? `Right now ${stats.count} ${TYPE_LABEL_PLURAL[type].toLowerCase()} in ${place} are live on Stayshay, from ${aed(stats.min)} a month (typical ${aed(stats.median)}). Every listing shows the rent, the deposit and whether bills are included, so the first month has no surprises.`
              : `Tell us your budget and move-in date and we send matching ${TYPE_LABEL_PLURAL[type].toLowerCase()} in and around ${place} within 24 hours, with the rent, deposit and bills spelled out.`}
          </p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {(
              [
                ["Monthly rent", stats ? `from ${aed(stats.min)}` : "Your budget"],
                ["Reservation fee", FEE[type] ?? "—"],
                ["Stayshay commission", "AED 0 for renters"],
                ["If it falls through", "Fee refunded"],
              ] as [string, string][]
            ).map(([k, v]) => (
              <div key={k} className="rounded-[18px] bg-white p-4 ring-1 ring-line">
                <p className="text-[12.5px] font-semibold uppercase tracking-wider text-muted">{k}</p>
                <p className="font-figure mt-1 text-[19px] font-bold text-ink">{v}</p>
              </div>
            ))}
          </div>
          <p className="mt-2 text-[12.5px] text-muted">The reservation fee counts toward your first month and is refunded if the place isn’t available.</p>
        </section>
      )}

      {/* Studios: what a normal yearly lease asks for on day one, from published market figures */}
      {lease && (
        <section className={wrap}>
          <h2 className={h2}>Monthly {lease.studio ? "studio" : "1BHK"} or a yearly lease in {place}?</h2>
          <p className="mt-3 max-w-[760px] text-[15.5px] leading-relaxed text-ink-2">
            A yearly lease is cheaper per month if you stay the full year. The catch is day one: with four cheques you need about <b>{aed(lease.total ?? 0)}</b> before you get the keys, and the place usually comes empty. Renting by the month suits you when you are new, between jobs or not sure of the area yet.
          </p>
          <div className="mt-5 max-w-[760px] overflow-hidden rounded-[18px] bg-white ring-1 ring-line">
            {lease.rows.map(([k, v]) => (
              <div key={k} className="flex items-baseline justify-between gap-4 border-b border-line px-4 py-3 text-[14.5px]">
                <span className="text-ink-2">{k}</span>
                <span className="font-figure shrink-0 font-bold">{v}</span>
              </div>
            ))}
            <div className="flex items-baseline justify-between gap-4 bg-mint px-4 py-3 text-[15px] font-bold text-brand">
              <span>Yearly lease, day one</span>
              <span className="font-figure shrink-0">about {aed(lease.total ?? 0)}</span>
            </div>
          </div>
          <p className="mt-2 max-w-[760px] text-[13px] text-muted">Rent figure: {lease.src}. Fees vary by landlord and agent. Checked {FACTS_CHECKED}.</p>
        </section>
      )}

      {/* 2. Ladder: cheapest to most private, with live prices */}
      <section className={wrap}>
        <h2 className={h2}>From the cheapest bed to your own studio{area ? ` in ${area.name}` : ""}</h2>
        <div className="mt-6 grid gap-3 md:grid-cols-4">
          {ladder.map(({ t, s }, i) => (
            <Link
              key={t}
              href={rentPath(t, area?.slug)}
              className={`group relative flex flex-col overflow-hidden rounded-[22px] p-5 pt-0 ring-1 transition hover:-translate-y-1 hover:shadow-[0_20px_44px_-26px_rgb(18_61_46/0.5)] ${t === type ? "bg-brand-deep text-white ring-brand-deep" : i === 3 ? "bg-[#0b0b0c] text-white ring-[#e9cf98]/30" : "bg-white ring-line"}`}
            >
              <span className="relative -mx-5 mb-4 block aspect-[16/10] overflow-hidden">
                <Image src={t === "bed_space" ? RP.sharedRoom : t === "studio" ? (area && /marina|downtown|business-bay|palm|jbr/.test(area.slug) ? RP.luxuryApartment : RP.studio) : PHOTOS.categories[t] ?? RP.studio} alt={TYPE_LABEL_PLURAL[t]} fill sizes="(min-width:768px) 280px, 100vw" className="object-cover transition duration-500 group-hover:scale-105" />
              </span>
              <span className={`text-[11.5px] font-extrabold uppercase tracking-[0.12em] ${t === type ? "text-[#6ee7b7]" : i === 3 ? "text-[#e9cf98]" : "text-[#e0431f]"}`}>
                {i === 0 ? "Lowest price" : i === 3 ? "Most private" : t === type ? "You are here" : `Step ${i + 1}`}
              </span>
              <span className="mt-2 text-[19px] font-bold">{TYPE_LABEL_PLURAL[t]}</span>
              <span className={`mt-1 flex-1 text-[13.5px] leading-relaxed ${t === type || i === 3 ? "text-white/75" : "text-ink-2"}`}>{LADDER_NOTE[t]}</span>
              <span className="font-figure mt-4 text-[20px] font-bold">{s ? `from ${aed(s.min)}` : "Ask for a match"}</span>
              {s && <span className={`text-[12px] ${t === type || i === 3 ? "text-white/60" : "text-muted"}`}>{s.count} live</span>}
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Why here vs classifieds vs brokers */}
      <section className={wrap}>
        <h2 className={h2}>Stayshay vs classified ads vs a broker</h2>
        <div className="mt-6 overflow-x-auto rounded-[22px] bg-white ring-1 ring-line">
          <table className="w-full min-w-[560px] text-[14px]">
            <thead>
              <tr className="border-b border-line text-left">
                <th className="px-4 py-3.5"> </th>
                <th className="bg-[#f0faf4] px-4 py-3.5 text-center font-bold text-brand">Stayshay</th>
                <th className="px-4 py-3.5 text-center font-semibold">Classified ads</th>
                <th className="px-4 py-3.5 text-center font-semibold">Broker</th>
              </tr>
            </thead>
            <tbody>
              {(
                [
                  ["Fee for renters", "AED 0", "AED 0", "Often a fee"],
                  ["Rent, deposit and bills shown up front", "Yes", "Sometimes", "On request"],
                  ["Listings checked before they go live", "Yes", "No", "Varies"],
                  ["Pay to a secure link, not to a stranger", "Yes", "No", "Varies"],
                  ["Reservation refunded if it falls through", "Yes", "No", "Rarely"],
                  ["Airport pick-up and monthly transport", "Yes", "No", "No"],
                ] as [string, string, string, string][]
              ).map(([k, a, b, c]) => (
                <tr key={k} className="border-b border-line last:border-0">
                  <td className="px-4 py-3 font-medium">{k}</td>
                  <td className="bg-[#f0faf4] px-4 py-3 text-center font-semibold text-brand">{a}</td>
                  <td className="px-4 py-3 text-center text-ink-2">{b}</td>
                  <td className="px-4 py-3 text-center text-ink-2">{c}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 4. Move-in bundle */}
      <section className={wrap}>
        <div className="grid gap-4 rounded-[28px] bg-[#06190f] p-6 text-white md:grid-cols-[1.3fr_1fr] md:items-center md:p-10">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-[#ff5a36] px-3 py-1 text-[11.5px] font-extrabold uppercase tracking-[0.12em]">
              <Icon name="gift" size={13} /> Land & settle
            </p>
            <h2 className="font-display mt-3 text-[28px] leading-[1.1] md:text-[38px]">Room, airport pick-up and the ride to work, sorted on one chat</h2>
            <p className="mt-3 max-w-[520px] text-[15px] text-white/75">
              Reserve your {label}, and we book the driver who meets you at arrivals{route ? ` (${routeTitle(route)}, from AED ${routeFare(route)})` : ""} and a monthly pick & drop seat to your office if you need one.
            </p>
          </div>
          <div className="grid gap-2.5">
            {route && (
              <Link href={`/transfers/${route.slug}`} className="flex h-12 items-center justify-between rounded-full bg-white/10 px-5 text-[14.5px] font-semibold ring-1 ring-white/20 hover:bg-white/15">
                <span className="flex items-center gap-2">
                  <Icon name="car" size={16} /> {routeTitle(route)}
                </span>
                <span className="font-figure">from AED {routeFare(route)}</span>
              </Link>
            )}
            <Link href="/car-rental/monthly-transport-dubai" className="flex h-12 items-center justify-between rounded-full bg-white/10 px-5 text-[14.5px] font-semibold ring-1 ring-white/20 hover:bg-white/15">
              <span className="flex items-center gap-2">
                <Icon name="calendar" size={16} /> Monthly pick & drop
              </span>
              <span className="font-figure">from AED 450</span>
            </Link>
            <WaButton
              text={`Hi Patricia, I'm moving${area ? ` to ${area.name}` : ""}. I need a ${label}, an airport pick-up and maybe monthly transport. Budget: … Move-in: …`}
              kind="ask"
              label={`bundle ${place}`}
              areaSlug={area?.slug}
              className="flex h-12 items-center justify-center gap-2 rounded-full bg-[#25D366] text-[15px] font-bold text-white"
            >
              <Icon name="whatsapp" size={18} /> Plan my move
            </WaButton>
          </div>
        </div>
      </section>

      {/* 5. Promise */}
      <section className={wrap}>
        <div className="grid gap-5 rounded-[24px] bg-[#fff6ef] p-6 ring-1 ring-[#ffd9c7] md:grid-cols-3 md:p-8">
          {(
            [
              ["See it before you pay rent", "Book a viewing on WhatsApp first. Never pay an owner before you've seen the place."],
              ["Reservation refunded", "If the place isn't available, your reservation fee comes back in full."],
              ["A real person", "Patricia answers on WhatsApp, not a bot or a call centre."],
            ] as [string, string][]
          ).map(([t, d]) => (
            <div key={t}>
              <p className="flex items-center gap-2 text-[16px] font-bold">
                <Icon name="shield" size={18} className="text-[#e0431f]" /> {t}
              </p>
              <p className="mt-1 text-[14.5px] leading-relaxed text-ink-2">{d}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
