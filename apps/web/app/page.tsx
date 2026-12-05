import type { Metadata } from "next";
import { Testimonials } from "@/components/testimonials";
import { FamilyStrip } from "@/components/family-strip";
import { ServicesShowcase } from "@/components/services-showcase";
import { CampaignBand } from "@/components/campaign-band";
import { WorkShowcase } from "@/components/work-showcase";
import { Header } from "@/components/header";
import { Hero } from "@/components/hero";
import { RoommateFan } from "@/components/roommate-fan";
import { publicRoommates } from "@/lib/roommates";
import { Areas, Rails, TypeSpotlight, FurnishedBand } from "@/components/categories";
import { AreaTiles, CategoryTiles, ServiceBanners } from "@/components/home-visuals";
import { Faq, FinalCta, Footer, HowItWorks, ListerCta, ToolsStrip, Trust } from "@/components/sections";
import { MarketplaceProvider } from "@/components/marketplace";
import { NeighbourhoodShowcase } from "@/components/neighbourhood-showcase";
import { getAllListings, slim } from "@/lib/store";

// Admin listings appear as soon as they are saved.
export const dynamic = "force-dynamic";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const [listings, roommates] = await Promise.all([getAllListings(), publicRoommates()]);
  // Profiles with a photo first, newest first; at most 11 cards in the fan.
  const people = [...roommates].sort((a, b) => Number(!!b.photo) - Number(!!a.photo) || b.createdAt.localeCompare(a.createdAt)).slice(0, 11);
  return (
    <MarketplaceProvider listings={slim(listings)}>
      <Header />
      <main>
        <Hero />
        <CategoryTiles />
        <NeighbourhoodShowcase />
        <TypeSpotlight type="partition" />
        <TypeSpotlight type="room" tone="tint" />
        <FurnishedBand />
        <Rails />
        <RoommateFan people={people} />
        <HowItWorks />
        <AreaTiles />
        <Areas tiles={false} />
        <Trust />
        <ListerCta />
        <Testimonials />
        <ToolsStrip />
        <FamilyStrip />
        {/* Services live together near the bottom: one place, not in every section. */}
        <ServicesShowcase />
        <ServiceBanners />
        <WorkShowcase compact className="py-12" />
        <CampaignBand />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
