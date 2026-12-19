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
import { ThreeWays } from "@/components/three-ways";
import { existsSync } from "node:fs";
import path from "node:path";

// Admin listings appear as soon as they are saved.
export const dynamic = "force-dynamic";

// The Stayshay film plays in the hero once the file is in public/visuals/film/.
const FILM_SRC = "/visuals/film/stayshay-film.mp4";
const FILM = ["public", "apps/web/public"].some((d) => existsSync(path.join(process.cwd(), d, FILM_SRC))) ? { src: FILM_SRC, poster: "/visuals/film/stayshay-film.jpg", length: "0:16" } : undefined;

export const metadata: Metadata = { alternates: { canonical: "/" } };

/**
 * Rent first (Dec 19 click data: rentals are where leads come from): hero → types (partitions, studios, rooms) → real places by type
 * → where → rent / ride / care → offers → proof → services → owners → FAQ. Roommates, buy and rides live on their own pages.
 */
export default async function Home() {
  const [listings, sales] = await Promise.all([getAllListings(), listSales().catch(() => [])]);
  return (
    <MarketplaceProvider listings={slim(listings)}>
      <Header />
      <main>
        <Hero saleCount={sales.length} film={FILM} />
        <FeaturedTypes />
        <Rails />
        <Areas list={false} />
        <ThreeWays />
        <OffersStrip />
        <Testimonials />
        <ServiceBanners />
        <ListerCta />
        <Faq />
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
