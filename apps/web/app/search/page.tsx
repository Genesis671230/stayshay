import type { Metadata } from "next";
import Link from "next/link";
import { TYPE_LABEL_PLURAL } from "@stayshay/core/src/client.ts";
import { Header } from "@/components/header";
import { Footer } from "@/components/sections";
import { Explorer } from "@/components/explorer";
import { MarketplaceProvider } from "@/components/marketplace";
import { JsonLd } from "@/components/json-ld";
import { Faq } from "@/components/seo-blocks";
import { getAllListings, slim } from "@/lib/store";
import { RENT_TYPES, faqLd, landingFaq, liveAreas, rentPath } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Search monthly rooms, bed spaces and studios", description: "Search every live monthly bed space, partition, private room and studio on Stayshay by area, budget, metro and more.", openGraph: { images: ["/photos/room.jpg"] },
  alternates: { canonical: "/search" } };

const GUIDES: [string, string][] = [
  ["/blog/cheap-bed-space-dubai", "Cheap bed space in Dubai: real prices"],
  ["/blog/partition-rooms-dubai-guide", "Partition rooms in Dubai: rules and costs"],
  ["/blog/avoid-rental-scams-uae", "How to avoid rental scams in the UAE"],
  ["/blog/moving-to-dubai-first-month-housing", "Moving to Dubai: your first month of housing"],
  ["/blog/female-only-bed-space-dubai", "Female-only bed spaces in Dubai"],
  ["/blog/bed-space-near-metro-dubai", "Bed spaces near the metro"],
];

export default async function SearchPage() {
  const listings = await getAllListings();
  const areas = liveAreas(listings).slice(0, 18);
  const faq = landingFaq(listings);
  return (
    <MarketplaceProvider listings={slim(listings)}>
      <Header />
      <main>
        <Explorer variant="search" />
        {/* Server-rendered, so crawlers and answer engines get links and answers even without running the app. */}
        <section className="mx-auto max-w-[1240px] border-t border-line px-4 py-14 md:px-8">
          <h2 className="font-display text-[26px]">Browse by area</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {areas.map(({ area, count }) => (
              <li key={area.slug}>
                <Link href={`/areas/${area.slug}`} className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line px-3.5 text-[13.5px] text-ink-2 hover:border-brand hover:text-ink">
                  {area.name} <span className="text-muted">{count}</span>
                </Link>
              </li>
            ))}
          </ul>
          <h2 className="font-display mt-10 text-[26px]">Browse by type</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {RENT_TYPES.map((t) => (
              <li key={t}>
                <Link href={rentPath(t)} className="inline-flex h-9 items-center rounded-full border border-line px-3.5 text-[13.5px] text-ink-2 hover:border-brand hover:text-ink">
                  {TYPE_LABEL_PLURAL[t]}
                </Link>
              </li>
            ))}
          </ul>
          <h2 className="font-display mt-10 text-[26px]">Renting guides</h2>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {GUIDES.map(([href, label]) => (
              <li key={href}>
                <Link href={href} className="block rounded-[14px] border border-line px-4 py-3 text-[14.5px] text-ink hover:border-brand">
                  {label} →
                </Link>
              </li>
            ))}
          </ul>
          <Faq faq={faq} />
        </section>
      </main>
      <Footer />
      <JsonLd data={[faqLd(faq)]} />
    </MarketplaceProvider>
  );
}
