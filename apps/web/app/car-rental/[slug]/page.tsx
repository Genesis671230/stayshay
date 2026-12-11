import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header } from "@/components/header";
import { Footer } from "@/components/sections";
import { MarketplaceProvider } from "@/components/marketplace";
import { JsonLd } from "@/components/json-ld";
import { Faq } from "@/components/seo-blocks";
import { RideBooking } from "@/components/ride-booking";
import { RENT_HERO, RentalLinks, RideHero, RouteCard } from "@/components/rides-ui";
import { Icon } from "@/components/ui";
import { RENTALS, RENTAL_BY_SLUG, RENTAL_FAQ, ROUTES } from "@/lib/rides";
import { SITE, breadcrumbLd, faqLd } from "@/lib/seo";

export function generateStaticParams() {
  return RENTALS.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const r = RENTAL_BY_SLUG.get((await params).slug);
  if (!r) return {};
  return { title: r.title, description: r.description, keywords: r.keywords, alternates: { canonical: `/car-rental/${r.slug}` }, openGraph: { title: r.title, description: r.description, images: [RENT_HERO] } };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const r = RENTAL_BY_SLUG.get((await params).slug);
  if (!r) notFound();
  const emirate = r.city === "Abu Dhabi" ? "Abu Dhabi" : r.city === "Sharjah" ? "Sharjah" : "Dubai";
  const routes = ROUTES.filter((x) => x.from.kind === "airport" && x.from.emirate === emirate).slice(0, 6);
  return (
    <MarketplaceProvider>
      <JsonLd
        data={[
          faqLd(RENTAL_FAQ),
          breadcrumbLd([["Home", "/"], ["Car rental", "/car-rental"], [r.name, `/car-rental/${r.slug}`]]),
          { "@context": "https://schema.org", "@type": "AutoRental", name: `Stayshay · ${r.name}`, url: `${SITE}/car-rental/${r.slug}`, areaServed: r.city },
        ]}
      />
      <Header />
      <main className="bg-[#f7faf8]">
        <RideHero eyebrow={r.priceLine} h1={r.h1} answer={r.answer} photo={RENT_HERO}>
          <RideBooking mode="rental" what={r.name} city={r.city} />
        </RideHero>
        <section className="mx-auto max-w-[1180px] px-4 py-12 md:px-8">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {r.points.map((p) => (
              <div key={p} className="flex items-center gap-3 rounded-[18px] bg-white p-4 ring-1 ring-line">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-mint text-brand">
                  <Icon name="check" size={16} />
                </span>
                <span className="text-[14.5px] font-semibold">{p}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[12.5px] text-muted">Prices are typical market ranges. Your quote shows the exact car, price, deposit and mileage.</p>
        </section>
        <section className="mx-auto max-w-[1180px] px-4 pb-12 md:px-8">
          <h2 className="font-display text-[24px] md:text-[30px]">Other rentals</h2>
          <div className="mt-4">
            <RentalLinks except={r.slug} />
          </div>
          {routes.length > 0 && (
            <>
              <h2 className="font-display mt-10 text-[24px] md:text-[30px]">Just need a ride from the airport?</h2>
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {routes.map((x) => (
                  <RouteCard key={x.slug} r={x} />
                ))}
              </div>
            </>
          )}
        </section>
        <section className="mx-auto max-w-[860px] px-4 pb-16 md:px-8">
          <Faq faq={RENTAL_FAQ} />
        </section>
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
