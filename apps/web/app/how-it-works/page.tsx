import type { Metadata } from "next";
import Link from "next/link";
import { Section, wrap } from "@/components/blocks";
import { Header } from "@/components/header";
import { JsonLd } from "@/components/json-ld";
import { MarketplaceProvider } from "@/components/marketplace";
import { Footer } from "@/components/sections";
import { SITE, breadcrumbLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "How Stayshay works: rent, ride or list in 30 seconds",
  description: "Three short videos: find a monthly home, book a ride, and list your place for free. Follow the steps on your own phone.",
  alternates: { canonical: "/how-it-works" },
  openGraph: { title: "How Stayshay works", description: "Find a home, book a ride or list your place. Three short videos.", url: "/how-it-works", images: ["/how-to/list.jpg"] },
};

const VIDEOS = [
  { id: "rent", title: "Find a home", secs: 30, cta: "Search homes", href: "/search", steps: ["Type the area you want", "Tap See homes", "Compare rent, bills and photos", "Open the home you like", "Look at every photo", "Ask to visit on WhatsApp"] },
  { id: "ride", title: "Book a ride", secs: 27, cta: "Book a ride", href: "/rides", steps: ["Open Rides", "Say where from and where to", "Pick the day and time", "Tap Book this ride", "Add your name and WhatsApp", "Send. Your quote comes next"] },
  { id: "list", title: "List your place", secs: 27, cta: "List for free", href: "/list", steps: ["Choose Accommodation", "Paste the ad you already have", "The form fills itself", "Add your photos", "Say who renters can contact", "Send it for review"] },
];

export default function Page() {
  return (
    <MarketplaceProvider listings={[]}>
      <JsonLd
        data={[
          breadcrumbLd([["Home", "/"], ["How it works", "/how-it-works"]]),
          ...VIDEOS.map((v) => ({ "@context": "https://schema.org", "@type": "VideoObject", name: `${v.title} on Stayshay`, description: v.steps.join(". "), thumbnailUrl: `${SITE}/how-to/${v.id}.jpg`, contentUrl: `${SITE}/how-to/${v.id}.mp4`, uploadDate: "2026-12-28T12:00:00+04:00", duration: `PT${v.secs}S` })),
        ]}
      />
      <Header />
      <main className="pb-14">
        <div className={wrap}>
          <h1 className="font-display pt-4 text-[28px] leading-[1.12] text-ink md:pt-8 md:text-[40px]">See how it works</h1>
          <p className="mt-1 text-[16px] text-ink-2">Three short videos. Follow along on your phone.</p>
        </div>
        <Section track="how_to">
          <div className="grid gap-12 md:grid-cols-3 md:gap-8">
            {VIDEOS.map((v) => (
              <div key={v.id} id={v.id} className="scroll-mt-24">
                <h2 className="mb-3 text-[20px] font-bold text-ink">{v.title}</h2>
                <video controls playsInline preload="none" poster={`/how-to/${v.id}.jpg`} src={`/how-to/${v.id}.mp4`} aria-label={`${v.title}, video`} className="aspect-[9/16] w-full rounded-[16px] bg-brand-deep object-cover" />
                <ol className="mt-4 space-y-1.5 text-[16px] leading-snug text-ink">
                  {v.steps.map((s, i) => (
                    <li key={s} className="flex gap-3"><b className="w-4 shrink-0 text-brand">{i + 1}</b>{s}</li>
                  ))}
                </ol>
                <Link href={v.href} data-track={`how_${v.id}`} className="mt-5 inline-flex h-[52px] items-center rounded-[12px] bg-brand px-7 text-[16px] font-bold text-white hover:bg-brand-deep">{v.cta}</Link>
              </div>
            ))}
          </div>
        </Section>
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
