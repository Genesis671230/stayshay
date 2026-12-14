import type { Metadata } from "next";
import { Testimonials } from "@/components/testimonials";
import { Header } from "@/components/header";
import { Hero } from "@/components/hero";
import { Areas, Rails } from "@/components/categories";
import { ServiceBanners } from "@/components/home-visuals";
import { FeaturedTypes, OffersStrip } from "@/components/offers";
import { Faq, Footer, ListerCta } from "@/components/sections";
import { MarketplaceProvider } from "@/components/marketplace";
import { getAllListings, slim } from "@/lib/store";
import { listSales } from "@/lib/sales";
import { HomeBuyRow } from "@/components/home-buy-row";
import { RoommateFan } from "@/components/roommate-fan";
import { HomeRides } from "@/components/rides-ui";
import { QuickStart } from "@/components/quick-start";
import { publicRoommates } from "@/lib/roommates";

// Admin listings appear as soon as they are saved.
export const dynamic = "force-dynamic";

export const metadata: Metadata = { alternates: { canonical: "/" } };

/**
 * One path, no repeats: search → offers → pick a type → real places → where → buy → services → owners → proof → FAQ.
 * Every other section (spotlights, roommates fan, tools, family, work, campaign, final CTA) lives on its own page.
 */
export default async function Home() {
  const [listings, roommates, sales] = await Promise.all([getAllListings(), publicRoommates().catch(() => []), listSales().catch(() => [])]);
  const people = [...roommates].sort((a, b) => Number(!!b.photo) - Number(!!a.photo) || b.createdAt.localeCompare(a.createdAt)).slice(0, 11);
  return (
    <MarketplaceProvider listings={slim(listings)}>
      <Header />
      <main>
        <Hero saleCount={sales.length} />
        <OffersStrip />
        <QuickStart />
        <FeaturedTypes />
        <Rails />
        <RoommateFan people={people} />
        <Areas list={false} />
        <HomeBuyRow items={sales} />
        <HomeRides />
        <ServiceBanners />
        <ListerCta />
        <Testimonials />
        <Faq />
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
