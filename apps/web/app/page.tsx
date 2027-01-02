import { Clip } from "@/components/clip";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AskCard } from "@/components/ask-card";
import { AskDrawer } from "@/components/ask-drawer";
import { Band, PhotoCard, PhotoRail, Section, WaLine, h2, wrap } from "@/components/blocks";
import { Areas, Rails } from "@/components/categories";
import { ExplorePanels, type Panel } from "@/components/explore-panels";
import { CareSlider } from "@/components/care-slider";
import { Header } from "@/components/header";
import { HomePanel } from "@/components/home-panel";
import { MarketplaceProvider } from "@/components/marketplace";
import { OfferCards } from "@/components/offer-cards";
import { MatchRequest } from "@/components/match-request";
import { Faq, Footer } from "@/components/sections";
import { Testimonials } from "@/components/testimonials";
import { SupercarRail } from "@/components/supercar-rail";
import { GETAWAYS, inSeason, nyeOpen } from "@/lib/getaways";
import { SUPERCARS_FIRST } from "@/lib/supercars";
import { liveOffers } from "@/lib/offers";
import { reviewStats } from "@/lib/reviews";
import { drive, placeNamed } from "@/lib/geo";
import { listSales, type PublicSale } from "@/lib/sales";
import { aed } from "@/lib/sales-format";
import { CARE_TREATMENTS } from "@/lib/services";
import { forHome, getAllListings } from "@/lib/store";

// Admin listings appear as soon as they are saved.
export const dynamic = "force-dynamic";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const ALSO: { title: string; line: string; href: string; photo: string }[] = [
  { title: "Movers and pickups", line: "One room, a flat or a single sofa", href: "/services/movers", photo: "/visuals/services/movers.webp" },
  { title: "Home cleaning", line: "By the hour, once or every week", href: "/services/home-cleaning", photo: "/visuals/services/home-cleaning.webp" },
  { title: "AC and repairs", line: "Book a team for the home you live in", href: "/services", photo: "/photos/svc-handyman.jpg" },
  { title: "List your place free", line: "Reach renters looking this week", href: "/list", photo: "/photos/furnished-living.jpg" },
];

const CARE = ["hair-salon-at-home", "physiotherapy-at-home", "massage-at-home", "manicure-at-home"];
const CARE_NAME: Record<string, string> = { "hair-salon-at-home": "Hair", "physiotherapy-at-home": "Physiotherapy", "massage-at-home": "Massage", "manicure-at-home": "Nails" };

/** The project on the homepage: a featured one if the team set it, else Binghatti Cullinan, else the first with a price. */
function toInvest(items: PublicSale[]) {
  const ok = items.filter((x) => x.isPublic && x.kind === "project" && x.price && x.photos[0]);
  const x = ok.find((i) => i.hot) ?? ok.find((i) => i.id === "P3343") ?? ok[0];
  if (!x) return null;
  const tower = placeNamed("Burj Khalifa");
  const road = x.geo && tower ? drive(x.geo, tower) : null;
  return { photo: x.photos[0], title: x.title, line: `${[x.area, `From ${aed(x.price)}`, road && `${road.km} km to Burj Khalifa`].filter(Boolean).join(". ")}.`, href: `/buy/${x.id}` };
}

/**
 * Pick what you need at the top and the form follows (home-panel.tsx). Then homes, before anything else we do, and one
 * photo for each of the rest.
 */
export default async function Home() {
  const [listings, reviews, sales] = await Promise.all([getAllListings(), reviewStats(), listSales()]);
  const invest = toInvest(sales);
  const panels: Panel[] = [
    { key: "rides", name: "Rides", title: "A car for every reason", line: "Airports, evenings, meetings and long roads, for one person or the whole family.", photo: "/visuals/film/ride.jpg", film: "/visuals/film/ride.mp4", cta: "Book a ride", href: "/rides", links: [["Airport pick-up", "/airport-pickup"], ["Car with driver", "/car-service"], ["Car lift", "/car-lift"]] },
    { key: "supercars", name: "Supercars", title: "A supercar for the day", line: "Lamborghini, Ferrari or Rolls-Royce, brought to your door.", photo: "/visuals/cars/lamborghini-huracan-evo-spyder.webp", cta: "See the cars", href: "/supercars", links: [["Surprise someone", "/supercars/surprise-ride"], ["Convertibles", "/supercars/convertible-rental-dubai"]] },
    { key: "flights", name: "Flights", title: "See when it really lands", line: "Look up a flight anywhere in the world, or watch a whole airport.", photo: "/visuals/gen/departures-curb.webp", cta: "Track a flight", href: "/flights", links: [["Dubai arrivals", "/flights/dxb"]] },
    { key: "trips", name: "Days out", title: inSeason() ? "New Year days out" : "Days out", line: "Mountains, beaches and the desert, with a driver for the day.", photo: "/visuals/trips/hatta.webp", cta: "Plan a trip", href: inSeason() ? "/new-year" : "/trips", links: [["Desert safari", "/rides/desert-safari"], ["City tours", "/rides/city-tours"]] },
    ...(invest ? [{ key: "invest", name: "Invest", ...invest, remote: true, cta: "See the project", links: [["All homes for sale", "/buy"]] as [string, string][] }] : []),
  ];
  return (
    <MarketplaceProvider listings={forHome(listings)}>
      <Header tone="dark" />
      <main className="pb-14">
        <HomePanel care={CARE_TREATMENTS.map((t) => ({ slug: t.slug, name: t.name }))} cars={SUPERCARS_FIRST.map(({ slug, name, day, photo }) => ({ slug, name, day, photo }))} tours={GETAWAYS.map(({ slug, name }) => ({ slug, name }))} eve={nyeOpen()} />
        <Rails first />
        <Band tone="mint"><Areas /></Band>
        <Rails />
        <Clip name="aptour" title="Your own door, by the month" text="See the price, the bills and the photos before you ask." />
        <Band tone="night"><SupercarRail track="home_supercars" /></Band>
        <OfferCards offers={liveOffers()} slot="home_offers" className="pt-11 md:pt-16" />
        <div className={`${wrap} pt-11 md:pt-16`}>
          <AskDrawer hash="match" title="Rather have us look for you?" line="Tell us your budget and move-in date. We’ll send homes that fit on WhatsApp.">
            <MatchRequest formId="match-form" />
          </AskDrawer>
        </div>
        {/* A computer gets the panels; a phone keeps one photo at a time. Hidden photos are never fetched. */}
        <Section title="Everything else you need" track="home_panels" className="max-lg:hidden">
          <ExplorePanels items={panels} />
        </Section>
        <div className={`${wrap} grid gap-10 pt-11 md:grid-cols-2 md:gap-6 md:pt-16 lg:hidden`} data-track-section="home_rides">
          <PhotoCard photo="/visuals/gen/family-van.webp" title="Rides for one or a whole family" line="From the airport, across the city or to another emirate." cta="Book a ride" href="/rides" />
          <PhotoCard photo="/visuals/gen/sharjah-commute.webp" title="A seat to work, every working day" line="Give us home and work. We plan the route." cta="Book a car lift" href="/car-lift" />
        </div>
        <Band tone="sand">
        <Section title="Care at home" more={["See all", "/care"]} track="home_care">
          <div className="lg:hidden"><PhotoRail items={CARE.flatMap((slug) => { const t = CARE_TREATMENTS.find((x) => x.slug === slug); return t ? [{ photo: t.photo, title: CARE_NAME[slug], line: t.hint, href: `/services/${slug}` }] : []; })} /></div>
          <div className="max-lg:hidden"><CareSlider items={CARE_TREATMENTS.map((t) => ({ slug: t.slug, name: t.name.replace(/ at home$/i, ""), line: t.hint, photo: t.photo }))} /></div>
        </Section>
        </Band>
        <div className="mx-auto max-w-[1240px] md:grid md:grid-cols-2 md:gap-x-6 md:px-8 lg:hidden">
          {invest && (
            <section className="px-5 pt-11 md:px-0 md:pt-16" data-track-section="home_invest">
              <div className="mb-4 flex items-baseline justify-between gap-4">
                <h2 className={h2}>Invest</h2>
                <Link href="/buy" aria-label="See all homes for sale" className="-my-3 py-3 text-[14px] font-semibold underline underline-offset-4 md:text-[16px]">See all</Link>
              </div>
              <PhotoCard remote {...invest} cta="See the project" />
            </section>
          )}
          <section className="px-5 pt-11 md:px-0 md:pt-16" data-track-section="home_trips">
            <h2 className={`${h2} mb-4 max-md:sr-only`}>Weekends</h2>
            <PhotoCard photo="/visuals/trips/hatta.webp" title={inSeason() ? "New Year days out" : "Days out"} line="Hatta, Jebel Jais, Khor Fakkan and the desert." cta="Plan a trip" href={inSeason() ? "/new-year" : "/trips"} />
          </section>
        </div>
        <Section title="More from Stayshay" track="home_also">
          <div className="mt-3 grid gap-x-8 md:grid-cols-2">
            {ALSO.map((x) => (
              <Link key={x.href} href={x.href} className="group flex items-center gap-4 py-2.5">
                <span className="relative size-16 shrink-0 overflow-hidden rounded-[12px] bg-surface">
                  <Image src={x.photo} alt="" fill sizes="64px" className="object-cover" />
                </span>
                <span>
                  <span className="block text-[16px] font-bold text-ink group-hover:underline">{x.title}</span>
                  <span className="block text-[14px] text-ink-2">{x.line}</span>
                </span>
              </Link>
            ))}
          </div>
        </Section>
        {reviews.count > 0 && <Testimonials />}
        <Faq />
        <AskCard title="Not sure where to start?" />
        <WaLine text="Hi Stayshay, I have a question: " />
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
