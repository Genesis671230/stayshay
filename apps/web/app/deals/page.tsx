import { cityMetadata } from "@/lib/city";
import Link from "next/link";
import { Header } from "@/components/header";
import { Footer } from "@/components/sections";
import { MarketplaceProvider } from "@/components/marketplace";
import { JsonLd } from "@/components/json-ld";
import { Rail } from "@/components/rail";
import { ListingCard } from "@/components/listing-card";
import { DealTile, type RowCard } from "@/components/deal-cards";
import { OfferCards } from "@/components/offer-cards";
import { Countdown } from "@/components/countdown";
import { getAllListings, slim } from "@/lib/store";
import { itemListLd } from "@/lib/seo";
import { rankDeals, type Listing } from "@stayshay/core";
import { liveDeals, type Deal } from "@/lib/deals-config";
import { liveOffers } from "@/lib/offers";
import { readFleet } from "@/lib/fleet";
import { CARE_TREATMENTS } from "@/lib/services";

export const dynamic = "force-dynamic";

export const generateMetadata = cityMetadata({
  title: "Dubai deals: homes, rides, trips and care at home",
  description: "Homes priced under similar ones nearby, private rides, day trips by car and care at home in Dubai, on one page. Offers show their real end date.",
  openGraph: { images: ["/photos/furnished-living.jpg"] },
  alternates: { canonical: "/deals" },
});

const aed = (n: number) => `AED ${n.toLocaleString("en-US")}`;
const offer = (d: Deal): RowCard => ({ key: d.key, title: d.title, line: d.line, photo: d.photo, tag: d.tag.charAt(0) + d.tag.slice(1).toLowerCase(), href: d.href, price: "See the offer" });
const lowest = (ns: number[]) => Math.min(...ns.filter((n) => n > 0));

/** One page, one row per kind of thing: homes, rooms, rides, trips, care. No tabs, and no photo twice. */
export default async function DealsPage() {
  const [all, fleet] = await Promise.all([getAllListings(), readFleet()]);
  const deals = liveDeals();
  const seen = new Set<string>();
  const pick = (test: (l: Listing) => boolean, n = 12) => {
    const pool = all.filter((l) => l.photos.length && test(l));
    // Homes with a real, checked saving first; the rest by value.
    const ranked = [...pool.filter((l) => l.usualAed).sort((a, b) => a.priceAed / a.usualAed! - b.priceAed / b.usualAed!), ...rankDeals(pool, 60).map((d) => d.listing)];
    const out: Listing[] = [];
    for (const l of ranked) {
      if (out.length >= n) break;
      if (seen.has(l.photos[0]) || seen.has(l.id)) continue;
      seen.add(l.photos[0]).add(l.id);
      out.push(l);
    }
    return out;
  };
  const studios = pick((l) => l.type === "studio");
  const rooms = pick((l) => l.type !== "studio" && l.type !== "roommate");

  const on = fleet.filter((v) => v.active);
  const day = lowest(on.filter((v) => v.services.includes("weekend-trips")).map((v) => v.day));
  const safari = lowest(on.map((v) => v.safari));
  const car = (k: string) => on.find((v) => v.key === k);
  const rides: RowCard[] = [
    ...deals.filter((d) => d.key === "ride-airport-meet").map(offer),
    ...(["e-class", "yukon", "v-class", "s-class"].map(car).filter((v) => v && v.transfer > 0) as NonNullable<ReturnType<typeof car>>[]).map((v) => ({ key: v.key, title: v.name, line: `Up to ${v.seats} people, this car or similar`, photo: v.photo, price: `A ride from ${aed(v.transfer)}`, ride: { car: v.name } })),
    { key: "car-lift", title: "Monthly car lift to work", line: "Same driver, same time, every working day", photo: "/visuals/gen/office-commute.webp", href: "/car-lift", price: "See routes" },
    { key: "rental", title: "Rent a car by the month", line: "Delivered to you, insurance included", photo: "/visuals/rides/sedan.webp", href: "/car-rental", price: "See cars" },
  ];
  const away = (key: string, title: string, line: string, photo: string): RowCard => ({ key, title, line, photo: `/visuals/${photo}.webp`, href: "/rides/weekend-trips", price: `Car and driver from ${aed(day)}` });
  const trips: RowCard[] = [
    ...deals.filter((d) => d.key === "ride-safari-photos").map((d) => ({ ...offer(d), price: `From ${aed(safari)} a car` })),
    ...deals.filter((d) => d.key === "ride-weekend-hour").map(offer),
    away("hatta", "Hatta dam and mountains", "Kayaks and cool air, about 90 minutes from Dubai", "trips/hatta"),
    away("khor-fakkan", "Khor Fakkan beach", "Sand, sea and the Hajar mountains behind", "trips/khor-fakkan"),
    away("abu-dhabi", "Abu Dhabi and the Grand Mosque", "Door to door, stops where you like", "rides/abudhabi"),
    away("al-ain", "Al Ain oasis", "Palm groves and old forts", "trips/al-ain"),
    away("yas", "Yas Island", "Theme parks and the marina in one day", "trips/yas-island"),
  ];
  const care: RowCard[] = [
    ...deals.filter((d) => d.kind === "care").map(offer),
    ...CARE_TREATMENTS.filter((s) => !deals.some((d) => d.photo === s.photo)).slice(0, 9).map((s) => ({ key: s.slug, title: s.name, line: s.hint, photo: s.photo, href: `/services/${s.slug}`, price: "See the visit" })),
  ];
  const until = deals[0] && deals.reduce((a, d) => (Date.parse(d.until) > Date.parse(a) ? d.until : a), deals[0].until);
  const chip = "inline-flex h-11 shrink-0 items-center rounded-full border border-line-strong bg-white px-4 text-[14.5px] font-semibold text-ink hover:border-ink";
  const all_ = "hidden text-[15px] font-bold text-brand underline-offset-4 hover:underline sm:block";
  return (
    <MarketplaceProvider listings={slim(all)}>
      <Header />
      <JsonLd data={itemListLd("Best rental deals on Stayshay", [...studios, ...rooms])} />
      <main className="pb-16">
        <section className="bg-[linear-gradient(180deg,#fff0eb,#fff)]" data-track-section="deals_hero">
          <div className="mx-auto max-w-[1240px] px-4 pb-4 pt-6 md:px-8 md:pt-10">
            <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
              <div>
                <h1 className="font-display text-[34px] leading-[1.04] md:text-[52px]">This month’s deals</h1>
                <p className="mt-1.5 text-[16px] text-ink-2">Homes, rides, trips and care, all on one page.</p>
              </div>
              {until && (
                <div>
                  <p className="mb-1.5 text-[14px] font-semibold text-[#c93414]">Offers end {new Date(until).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "Asia/Dubai" })}</p>
                  <Countdown until={until} />
                </div>
              )}
            </div>
            <nav aria-label="On this page" className="no-scrollbar -mx-4 mt-5 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0">
              {[["Studios", "studios"], ["Rooms", "rooms"], ["Rides", "rides"], ["Holidays and trips", "trips"], ["Care", "care"]].map(([l, h]) => <a key={h} href={`#${h}`} className={chip}>{l}</a>)}
            </nav>
          </div>
        </section>
        <OfferCards offers={liveOffers()} slot="deals_offers" className="pt-6" />
        {studios.length > 0 && (
          <Rail id="studios" className="pt-8" title="Studios and apartments" sub="No commission to pay. Homes priced under similar ones nearby come first." more={<Link href="/rent/studios" className={all_}>See all</Link>}>
            {studios.map((l) => <div key={l.id} className="w-[78vw] max-w-[300px]"><ListingCard listing={l} /></div>)}
          </Rail>
        )}
        {rooms.length > 0 && (
          <Rail id="rooms" className="pt-10" title="Rooms and bed spaces" sub="Private rooms, partitions and beds, best value first." more={<Link href="/search" className={all_}>See all</Link>}>
            {rooms.map((l) => <div key={l.id} className="w-[78vw] max-w-[300px]"><ListingCard listing={l} /></div>)}
          </Rail>
        )}
        <Rail id="rides" className="pt-10" title="Rides" sub="Salik included in every estimate." more={<Link href="/rides" className={all_}>See all</Link>}>
          {rides.map((c) => <DealTile key={c.key} c={c} slot="deals_rides" />)}
        </Rail>
        <Rail id="trips" className="pt-10" title="Holidays and day trips" sub="A private car and driver from your door. Priced per car." more={<Link href="/rides/weekend-trips" className={all_}>See all</Link>}>
          {trips.map((c) => <DealTile key={c.key} c={c} slot="deals_trips" />)}
        </Rail>
        <Rail id="care" className="pt-10" title="Care at home" sub="You get the price on WhatsApp before anyone comes." more={<Link href="/care" className={all_}>See all</Link>}>
          {care.map((c) => <DealTile key={c.key} c={c} slot="deals_care" />)}
        </Rail>
        <p className="mx-auto mt-6 max-w-[1240px] px-4 text-[13px] text-muted md:px-8">Ride and trip pictures are illustrations. Home photos come from each listing.</p>
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
