import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CarLine } from "@/components/car-line";
import { Header } from "@/components/header";
import { Footer } from "@/components/sections";
import { MarketplaceProvider } from "@/components/marketplace";
import { JsonLd } from "@/components/json-ld";
import { Faq } from "@/components/seo-blocks";
import { RideBooking } from "@/components/ride-booking";
import { RideHero, RouteCard } from "@/components/rides-ui";
import { FinalCta, GuideSections, Guarantee, MoveBundle, RentalGroups, RentalPriceTable, TrustStrip } from "@/components/ride-funnel";
import { CommuteCalculator, StickyRideBar } from "@/components/ride-funnel-client";
import { Icon } from "@/components/ui";
import { RENTALS, RENTAL_BY_SLUG, RENTAL_FAQ, ROUTES, type Rental } from "@/lib/rides";
import { phrase, rentalExtra, rentalGuide } from "@/lib/ride-content";
import { RENTAL_PHOTO, RP } from "@/lib/ride-photos";
import { SupercarPage } from "@/components/supercar-page";
import { BRAND_PAGE } from "@/lib/supercars";
import { SITE, breadcrumbLd, faqLd } from "@/lib/seo";

export function generateStaticParams() {
  return RENTALS.map((r) => ({ slug: r.slug }));
}

function heroPhoto(r: Rental): string {
  return RENTAL_PHOTO[r.slug] ?? RP.sedan;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const r = RENTAL_BY_SLUG.get((await params).slug);
  if (!r) return {};
  const b = BRAND_PAGE.get(r.slug);
  if (b) return { title: b.title, description: b.description, keywords: r.keywords, alternates: { canonical: b.path }, openGraph: { title: b.title, description: b.description, images: [b.photo] } };
  return { title: r.title, description: r.description, keywords: r.keywords, alternates: { canonical: `/car-rental/${r.slug}` }, openGraph: { title: r.title, description: r.description, images: [heroPhoto(r)] } };
}

const HERO_POINTS: Record<string, string[]> = {
  commute: ["Same driver, same time", "One monthly price", "No car, no parking, no Salik", "Cancel with a month's notice"],
  monthly: ["Insurance and service included", "About 4,500 km a month", "Delivered to your building", "Low-deposit options"],
  budget: ["Licensed rental companies", "Deposit and km in writing", "Free delivery in most areas", "Quotes in minutes"],
  driver: ["Licensed, professional drivers", "Hourly, daily or monthly", "Waits between stops", "Salik included"],
  premium: ["Exact car and year in writing", "Delivered to your hotel or villa", "Chauffeur on request", "Fully insured"],
};

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const r = RENTAL_BY_SLUG.get((await params).slug);
  if (!r) notFound();
  const brand = BRAND_PAGE.get(r.slug);
  if (brand) return <SupercarPage p={brand} />;
  const x = rentalExtra(r);
  const premium = x.tier === "premium";
  const guide = rentalGuide(r);
  const emirate = r.city === "Abu Dhabi" ? "Abu Dhabi" : r.city === "Sharjah" || r.city === "Ajman" ? "Sharjah" : r.city === "Ras Al Khaimah" || r.city === "Fujairah" ? r.city : "Dubai";
  const routes = ROUTES.filter((y) => y.from.kind === "airport" && (r.city === "Al Ain" ? y.from.key === "aan" : y.from.emirate === emirate)).slice(0, 6);
  const seat = r.priceLine.match(/AED ([\d,]+)/);
  const faq: [string, string][] = [[`How much is ${phrase(r.name)}?`, r.answer], ...(x.faq ?? []), ...guide.slice(0, 3).map((b): [string, string] => [b.h, [...b.p, ...(b.list ? [b.list.join("; ") + "."] : [])].join(" ")]), ...(x.tier === "commute" ? [] : RENTAL_FAQ)];
  const wa = `Hi Stayshay, I'm interested in ${phrase(r.name)}. Dates: `;
  const priceRow = r.priceLine;

  return (
    <MarketplaceProvider>
      <JsonLd
        data={[
          faqLd(faq),
          breadcrumbLd([["Home", "/"], ["Car rental", "/car-rental"], [r.name, `/car-rental/${r.slug}`]]),
          {
            "@context": "https://schema.org",
            "@type": x.tier === "commute" || x.tier === "driver" ? "Service" : "AutoRental",
            name: `Stayshay · ${r.name}`,
            url: `${SITE}/car-rental/${r.slug}`,
            areaServed: r.city,
            description: r.description,
            provider: { "@type": "Organization", name: "Stayshay", url: SITE },
          },
        ]}
      />
      <Header tone="photo" />
      <main className="bg-[#f7faf8]">
        <RideHero eyebrow={r.priceLine} h1={r.h1} answer={r.answer} photo={heroPhoto(r)} points={HERO_POINTS[x.tier]} premium={premium}>
          {x.tier === "commute" ? (
            <RideBooking mode="monthly" what={r.name} city={r.city} school={/school/.test(r.slug)} />
          ) : (
            <RideBooking mode="rental" what={r.name} city={r.city} car={premium ? "Luxury" : /suv|range-rover/.test(r.slug) ? "SUV" : /7-seater|school/.test(r.slug) ? "7-seater / van" : undefined} driver={x.tier === "driver" || /wedding|chauffeur/.test(r.slug)} />
          )}
        </RideHero>
        <CarLine rental />
        <TrustStrip premium={premium} />

        <section className="mx-auto max-w-[1180px] px-4 py-14 md:px-8">
          <p className={`text-[12.5px] font-extrabold uppercase tracking-[0.14em] ${premium ? "text-[#a8843f]" : "text-[#e0431f]"}`}>Why people book this</p>
          <h2 className="font-display mt-2 text-[26px] leading-[1.1] md:text-[36px]">{r.name}, without the runaround</h2>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {r.points.map((p) => (
              <div key={p} className="flex items-center gap-3 rounded-[18px] bg-white p-4 ring-1 ring-line">
                <span className={`grid size-9 shrink-0 place-items-center rounded-full ${premium ? "bg-[#0b0b0c] text-[#e9cf98]" : "bg-mint text-brand"}`}>
                  <Icon name="check" size={16} />
                </span>
                <span className="text-[14.5px] font-semibold">{p}</span>
              </div>
            ))}
          </div>
        </section>

        {x.tier === "commute" && seat && (
          <section className="mx-auto max-w-[1180px] px-4 pb-14 md:px-8">
            <CommuteCalculator seatFrom={Number(seat[1].replace(/,/g, ""))} />
          </section>
        )}

        <section className="mx-auto max-w-[1180px] px-4 pb-4 md:px-8">
          <h2 className="font-display text-[26px] leading-[1.1] md:text-[36px]">{r.name} prices in 2026</h2>
          <div className="mt-6">
            <RentalPriceTable rows={x.table ?? [[r.name, priceRow]]} note="Typical market prices before 5% VAT. Your quote names the company, the exact car, the deposit and the mileage before you pay." />
          </div>
        </section>

        <Guarantee premium={premium} />
        <GuideSections title={`${r.name}: what to know before you book`} blocks={guide} />

        {premium ? (
          <section className="mx-auto max-w-[1180px] px-4 py-14 md:px-8">
            <div className="rounded-[28px] bg-[#0b0b0c] p-6 text-white md:p-10">
              <p className="text-[12.5px] font-extrabold uppercase tracking-[0.14em] text-[#e9cf98]">Arriving in style</p>
              <h2 className="font-display mt-2 text-[28px] leading-[1.1] md:text-[38px]">Start with a luxury airport pick-up</h2>
              <p className="mt-3 max-w-[560px] text-[15.5px] text-white/75">A chauffeur in a Mercedes S class waiting at arrivals with your name, and the car you rented delivered to your hotel the same day.</p>
              <div className="mt-6 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {routes.slice(0, 3).map((y) => (
                  <RouteCard key={y.slug} r={y} />
                ))}
              </div>
            </div>
          </section>
        ) : (
          <MoveBundle />
        )}

        <section className="mx-auto max-w-[1180px] px-4 pb-12 md:px-8">
          <h2 className="font-display text-[24px] md:text-[30px]">More ways to get around</h2>
          <div className="mt-5">
            <RentalGroups except={r.slug} />
          </div>
        </section>

        <section className="mx-auto max-w-[860px] px-4 pb-16 md:px-8">
          <Faq faq={faq} />
        </section>
        <FinalCta
          title={premium ? "Tell us the car. We'll make it happen." : x.tier === "commute" ? "Stop paying taxi prices to get to work." : "Your car, sorted today."}
          sub={premium ? "The exact car, delivered where you are. One person on WhatsApp from quote to return." : x.tier === "commute" ? "Send your building, office and hours. One monthly payment on WhatsApp, usually the same day." : "Send the car and the dates once. Live quotes from licensed companies, with deposit and km spelled out."}
          wa={wa}
          photo={heroPhoto(r)}
        />
        <StickyRideBar label={r.name} price={priceRow} wa={wa} />
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
