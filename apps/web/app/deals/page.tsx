import type { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/sections";
import { MarketplaceProvider } from "@/components/marketplace";
import { Cta, DealList } from "@/components/seo-blocks";
import { JsonLd } from "@/components/json-ld";
import { DealsHub } from "@/components/deals-hub";
import { getAllListings, slim } from "@/lib/store";
import { itemListLd } from "@/lib/seo";
import { rankDeals } from "@stayshay/core";
import { liveDeals } from "@/lib/deals-config";
import { readFleet } from "@/lib/fleet";
import { SERVICE_BY_SLUG } from "@/lib/services";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dubai deals this month: studios with no commission, rides and care at home",
  description: "Time-limited deals on furnished studios, private rides and care at home in Dubai, each with its end date. Plus Shay's below-market places, ranked.",
  alternates: { canonical: "/deals" },
};

export default async function DealsPage() {
  const [all, fleet] = await Promise.all([getAllListings(), readFleet()]);
  const studios = all.filter((l) => l.type === "studio");
  const cars = fleet
    .filter((v) => v.active && v.transfer > 0)
    .map((v) => ({ key: v.key, name: v.name, class: v.class, seats: v.seats, bags: v.bags, photo: v.photo, price: v.transfer, minHours: 1 }))
    .sort((a, b) => a.price - b.price)
    .slice(0, 6);
  return (
    <MarketplaceProvider listings={slim(all)}>
      <Header />
      <JsonLd data={itemListLd("Best rental deals on Stayshay", rankDeals(all, 30).map((d) => d.listing))} />
      <main>
        <DealsHub
          deals={liveDeals()}
          cars={cars}
          careJobs={SERVICE_BY_SLUG.get("wellness-at-home")?.jobs ?? []}
          studio={
            <div>
              <h2 className="font-display text-[26px]">Studios below the going rate</h2>
              <p className="mt-1 text-[14px] text-muted">Shay compares every live studio with the typical price for its area, then adds points for bills included, no deposit and the metro.</p>
              <DealList listings={studios.length >= 6 ? studios : all} n={12} />
            </div>
          }
        />
        <section className="mx-auto max-w-[1240px] px-4 pt-14 md:px-8">
          <h2 className="font-display text-[28px] md:text-[36px]">Below-market places, ranked</h2>
          <DealList listings={all} n={30} />
          <Cta kind="ai" />
        </section>
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
