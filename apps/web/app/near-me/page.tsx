import type { Metadata } from "next";
import { PhotoRail, Section, wrap } from "@/components/blocks";
import { Header } from "@/components/header";
import { JsonLd } from "@/components/json-ld";
import { MarketplaceProvider } from "@/components/marketplace";
import { Footer } from "@/components/sections";
import { NEAR_ME, homesFor, nearMePath } from "@/lib/near-me";
import { breadcrumbLd } from "@/lib/seo";
import { getAllListings } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Near me: homes, rides, salon, spa and home help in the UAE",
  description: "Find a bed space, partition, room or studio close to you, or have a salon, spa, cleaner or car come to your door. Dubai first, other emirates on request.",
  alternates: { canonical: "/near-me" },
};

export default async function Page() {
  const all = await getAllListings();
  const items = (kind: "home" | "care" | "ride") =>
    NEAR_ME.filter((n) => n.kind === kind).map((n) => ({ photo: n.photo, title: n.name, line: n.kind === "home" ? `${homesFor(n, all).length} live now` : n.sub, href: nearMePath(n.slug) }));
  return (
    <MarketplaceProvider listings={[]}>
      <JsonLd data={[breadcrumbLd([["Home", "/"], ["Near me", "/near-me"]])]} />
      <Header />
      <main className="pb-14">
        <div className={wrap}>
          <h1 className="font-display pt-4 text-[28px] leading-[1.12] text-ink md:pt-8 md:text-[40px]">What do you need near you?</h1>
        </div>
        <Section title="Homes, the closest first"><PhotoRail items={items("home")} /></Section>
        <Section title="They come to you"><PhotoRail items={items("care")} /></Section>
        <Section title="Cars and rides"><PhotoRail items={items("ride")} /></Section>
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
