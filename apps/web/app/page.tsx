import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AskCard } from "@/components/ask-card";
import { AskDrawer } from "@/components/ask-drawer";
import { PhotoCard, PhotoRail, Section, WaLine, h2, wrap } from "@/components/blocks";
import { Areas, Rails } from "@/components/categories";
import { Header } from "@/components/header";
import { HomePanel } from "@/components/home-panel";
import { MarketplaceProvider } from "@/components/marketplace";
import { MatchRequest } from "@/components/match-request";
import { Faq, Footer } from "@/components/sections";
import { Testimonials } from "@/components/testimonials";
import { reviewStats } from "@/lib/reviews";
import { drive, placeNamed } from "@/lib/geo";
import { listSales, type PublicSale } from "@/lib/sales";
import { aed, saleAreas, saleYears } from "@/lib/sales-format";
import { CARE_TREATMENTS } from "@/lib/services";
import { getAllListings, slim } from "@/lib/store";

// Admin listings appear as soon as they are saved.
export const dynamic = "force-dynamic";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const ALSO: { title: string; line: string; href: string; photo: string }[] = [
  { title: "Cleaning, AC and repairs", line: "Book a team for the home you live in", href: "/services", photo: "/photos/svc-handyman.jpg" },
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
  return (
    <MarketplaceProvider listings={slim(listings)}>
      <Header tone="dark" />
      <main className="pb-14">
        <HomePanel care={CARE_TREATMENTS.map((t) => ({ slug: t.slug, name: t.name }))} buyAreas={saleAreas(sales)} handovers={saleYears(sales)} />
        <Rails first />
        <div className={`${wrap} grid gap-10 pt-11 md:grid-cols-2 md:gap-6 md:pt-16`} data-track-section="home_rides">
          <PhotoCard photo="/visuals/gen/family-van.webp" title="Rides for one or a whole family" line="From the airport, across the city or to another emirate." cta="Book a ride" href="/rides" />
          <PhotoCard photo="/visuals/gen/sharjah-commute.webp" title="A seat to work, every working day" line="Give us home and work. We plan the route." cta="Book a car lift" href="/car-lift" />
        </div>
        <Section title="Care at home" more={["See all", "/care"]} track="home_care">
          <PhotoRail items={CARE.flatMap((slug) => { const t = CARE_TREATMENTS.find((x) => x.slug === slug); return t ? [{ photo: t.photo, title: CARE_NAME[slug], line: t.hint, href: `/services/${slug}` }] : []; })} />
        </Section>
        <div className="mx-auto max-w-[1240px] md:grid md:grid-cols-2 md:gap-x-6 md:px-8">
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
            <PhotoCard photo="/visuals/trips/hatta.webp" title="Days out" line="Hatta, Jebel Jais, Khor Fakkan and the desert." cta="Plan a trip" href="/rides/weekend-trips" />
          </section>
        </div>
        <Areas />
        <Rails />
        <div className={`${wrap} pt-11 md:pt-16`}>
          <AskDrawer hash="match" title="Rather have us look for you?" line="Tell us your budget and move-in date. We’ll send homes that fit on WhatsApp.">
            <MatchRequest formId="match-form" />
          </AskDrawer>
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
