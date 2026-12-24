import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AskDrawer } from "@/components/ask-drawer";
import { Areas, Rails } from "@/components/categories";
import { Header } from "@/components/header";
import { MarketplaceProvider } from "@/components/marketplace";
import { MatchRequest } from "@/components/match-request";
import { Faq, Footer } from "@/components/sections";
import { Testimonials } from "@/components/testimonials";
import { reviewStats } from "@/lib/reviews";
import { getAllListings, slim } from "@/lib/store";

// Admin listings appear as soon as they are saved.
export const dynamic = "force-dynamic";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const ALSO: { title: string; line: string; href: string; photo: string }[] = [
  { title: "Airport pick-up and car lift", line: "Rides from the airport, or to work every day", href: "/rides", photo: "/visuals/gen/door-pickup.webp" },
  { title: "Cleaning, AC and repairs", line: "Book a team for the home you live in", href: "/services", photo: "/photos/svc-handyman.jpg" },
  { title: "List your place free", line: "Reach renters looking this week", href: "/list", photo: "/photos/furnished-living.jpg" },
];

/**
 * Homes first: search and home types sit in the header, one line says what this is, and the first photos are already
 * on the first phone screen. Three rows split by type (no home twice), areas, one help strip, then everything else we do.
 */
export default async function Home() {
  const [listings, reviews] = await Promise.all([getAllListings(), reviewStats()]);
  return (
    <MarketplaceProvider listings={slim(listings)}>
      <Header />
      <main className="pb-14">
        <div className="mx-auto max-w-[1240px] px-4 pb-4 pt-4 md:px-8 md:pb-7 md:pt-8">
          <h1 className="font-display text-[26px] leading-[1.12] text-ink md:text-[42px]">Your next home in Dubai, by the month</h1>
        </div>
        <Rails />
        <Areas />
        <div className="mx-auto mt-12 max-w-[1240px] px-4 md:mt-16 md:px-8">
          <AskDrawer hash="match" title="Rather have us look for you?" line="Tell us your budget and move-in date. We’ll send homes that fit on WhatsApp.">
            <MatchRequest formId="match-form" />
          </AskDrawer>
        </div>
        <section className="mx-auto mt-12 max-w-[1240px] px-4 md:mt-16 md:px-8" data-track-section="home_also">
          <h2 className="text-[20px] font-bold text-ink md:text-[26px]">Also from Stayshay</h2>
          <div className="mt-3 grid gap-x-8 md:grid-cols-3">
            {ALSO.map((x) => (
              <Link key={x.href} href={x.href} className="group flex items-center gap-4 py-2.5">
                <span className="relative size-16 shrink-0 overflow-hidden rounded-[16px] bg-surface">
                  <Image src={x.photo} alt="" fill sizes="64px" className="object-cover" />
                </span>
                <span>
                  <span className="block text-[15.5px] font-bold text-ink group-hover:underline">{x.title}</span>
                  <span className="block text-[14px] text-ink-2">{x.line}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
        {reviews.count > 0 && <Testimonials />}
        <Faq />
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
