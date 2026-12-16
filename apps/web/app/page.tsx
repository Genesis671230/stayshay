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
import { ThreeWays } from "@/components/three-ways";
import { existsSync } from "node:fs";
import path from "node:path";
import { publicRoommates } from "@/lib/roommates";

// Admin listings appear as soon as they are saved.
export const dynamic = "force-dynamic";

// The Stayshay film plays in the hero once the file is in public/visuals/film/.
const FILM_SRC = "/visuals/film/stayshay-film.mp4";
const FILM = ["public", "apps/web/public"].some((d) => existsSync(path.join(process.cwd(), d, FILM_SRC))) ? { src: FILM_SRC, poster: "/visuals/film/stayshay-film.jpg", length: "0:20" } : undefined;

export const metadata: Metadata = { alternates: { canonical: "/" } };

/**
 * One path, no repeats: hero (search + quick icons + film) → rent / ride / wellness → real places → roommates → where → buy → offers → rides → types → services → owners → proof → FAQ.
 * Every other section (spotlights, roommates fan, tools, family, work, campaign, final CTA) lives on its own page.
 */
export default async function Home() {
  const [listings, roommates, sales] = await Promise.all([getAllListings(), publicRoommates().catch(() => []), listSales().catch(() => [])]);
  const people = [...roommates].sort((a, b) => Number(!!b.photo) - Number(!!a.photo) || b.createdAt.localeCompare(a.createdAt)).slice(0, 11);
  return (
    <MarketplaceProvider listings={slim(listings)}>
      <Header />
      <main>
        <Hero saleCount={sales.length} film={FILM} />
        <ThreeWays />
        <Rails />
        <RoommateFan people={people} />
        <Areas list={false} />
        <HomeBuyRow items={sales} />
        <OffersStrip />
        <HomeRides />
        <FeaturedTypes />
        <ServiceBanners />
        <ListerCta />
        <Testimonials />
        <Faq />
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
