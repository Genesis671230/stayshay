import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, Camera, Rocket, Star } from "lucide-react";
import { Header } from "@/components/header";
import { Footer } from "@/components/sections";
import { MarketplaceProvider } from "@/components/marketplace";
import { JsonLd } from "@/components/json-ld";
import { faqLd } from "@/lib/seo";
import { stayshayWhatsapp } from "@/lib/contact";

export const metadata: Metadata = {
  title: "Advertise your room, partition or bed space in Dubai | Featured listings",
  description: "List free on Stayshay. Want tenants faster? Feature your listing at the top of search and the homepage for AED 99 a week, or get photos and a video tour done for you.",
  alternates: { canonical: "/advertise" },
};

/** Payment links come from env (Stripe Payment Links); without one the button opens WhatsApp. */
const PLANS = [
  { key: "FEATURED", icon: Star, name: "Featured week", price: "AED 99", per: "7 days", points: ["★ Featured badge on your listing", "Top of search and area pages", "In the homepage “Featured places” row", "Live within 12 hours or full refund"], hot: true },
  { key: "FEATURED3", icon: Rocket, name: "Featured 3-pack", price: "AED 249", per: "3 listings · 7 days", points: ["For agents and main tenants with several spaces", "Everything in Featured week, on 3 listings", "Swap a listing once if it rents"] },
  { key: "FILL", icon: BadgeCheck, name: "7-day fill guarantee", price: "AED 199", per: "7 days", points: ["Featured for 7 days", "Shared in our WhatsApp renter lists", "No renter enquiries in 7 days? Full refund"] },
  { key: "DFY", icon: Camera, name: "Done-for-you listing", price: "AED 149", per: "one visit", points: ["We visit and shoot photos and a video tour", "We write the listing and publish it", "Remote option AED 79: send us your clips"] },
] as const;

const FAQ: [string, string][] = [
  ["Is listing on Stayshay free?", "Yes. Listing is free and renters pay 0% commission. Featuring is optional and only changes where your listing appears."],
  ["How fast does featuring start?", "Within 12 hours of payment, usually much sooner. If it isn't live in 12 hours, you get a full refund."],
  ["Do I need landlord consent?", "Yes. Shared housing needs the landlord's consent, and partitions need a permit. We don't feature listings we know break the rules."],
  ["How do I pay?", "By card through a secure Stripe link, or by bank transfer. Message us on WhatsApp with your listing link."],
];

export default function Advertise() {
  const link = (k: string) => process.env[`STRIPE_LINK_${k}`] || null;
  return (
    <MarketplaceProvider>
      <Header />
      <JsonLd data={faqLd(FAQ)} />
      <main className="bg-[#f7faf8]">
        <section className="bg-[#06190f] text-white">
          <div className="mx-auto max-w-[1180px] px-4 pb-14 pt-12 md:px-8 md:pb-20 md:pt-16">
            <span className="inline-flex rounded-full bg-white/10 px-3 py-1 text-[12px] font-bold uppercase tracking-[0.12em] text-[#b7f5d6] ring-1 ring-white/15">For owners, main tenants and agents</span>
            <h1 className="mt-4 max-w-[760px] text-[38px] font-extrabold leading-[1.05] tracking-[-0.03em] md:text-[54px]">
              Fill your empty bed this week. <span className="text-[#6ee7b7]">List free, feature from AED 99.</span>
            </h1>
            <p className="mt-4 max-w-[620px] text-[17px] text-white/75">Thousands of renters search Stayshay and ask ChatGPT for rooms in Dubai. Featured listings show first, with a gold badge, everywhere they look.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/list" className="inline-flex h-12 items-center rounded-[14px] bg-white px-5 text-[15px] font-bold text-brand">List free</Link>
              <Link href="/landlords" className="inline-flex h-12 items-center rounded-[14px] px-5 text-[15px] font-bold text-white ring-1 ring-white/30">Own a studio or apartment?</Link>
              <a href={stayshayWhatsapp("Hi Stayshay, I want to feature my listing. Link: ")} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center rounded-[14px] bg-[#25d366] px-5 text-[15px] font-bold text-[#06190f]">Feature on WhatsApp</a>
            </div>
          </div>
        </section>
        <section className="mx-auto grid max-w-[1180px] gap-4 px-4 py-12 sm:grid-cols-2 md:px-8 lg:grid-cols-4">
          {PLANS.map((p) => {
            const pay = link(p.key);
            return (
              <div key={p.key} className={`relative flex flex-col rounded-[24px] bg-white p-6 ring-1 ${"hot" in p && p.hot ? "ring-2 ring-[#f5c542]" : "ring-line"}`}>
                {"hot" in p && p.hot && <span className="absolute -top-3 left-6 rounded-full bg-[#f5c542] px-2.5 py-0.5 text-[11px] font-extrabold uppercase text-[#3d2c00]">Most popular</span>}
                <p.icon className="size-6 text-brand" />
                <p className="mt-3 text-[17px] font-bold">{p.name}</p>
                <p className="mt-1">
                  <span className="text-[28px] font-extrabold tracking-[-0.02em]">{p.price}</span> <span className="text-[13px] text-muted">/ {p.per}</span>
                </p>
                <ul className="mt-4 flex-1 space-y-2 text-[14px] text-ink-2">
                  {p.points.map((t) => (
                    <li key={t} className="flex gap-2"><span className="text-brand">✓</span>{t}</li>
                  ))}
                </ul>
                <a href={pay ?? stayshayWhatsapp(`Hi Stayshay, I want the ${p.name} (${p.price}). My listing: `)} target="_blank" rel="noopener noreferrer" className="mt-5 flex h-11 items-center justify-center rounded-[12px] bg-brand text-[14.5px] font-bold text-white hover:bg-brand-deep">
                  {pay ? `Pay ${p.price}` : "Get it on WhatsApp"}
                </a>
              </div>
            );
          })}
        </section>
        <section className="mx-auto max-w-[1180px] px-4 pb-12 md:px-8">
          <div className="grid gap-6 rounded-[26px] bg-white p-6 ring-1 ring-line md:grid-cols-[1.3fr_1fr] md:p-8">
            <div>
              <p className="text-[12px] font-extrabold uppercase tracking-[0.16em] text-[#e0431f]">For brands</p>
              <h2 className="font-display mt-2 text-[26px] leading-tight md:text-[32px]">Reach people the week they move in</h2>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-2">
                Stayshay renters are new to a room, often new to Dubai. They need a SIM, a mover, a cleaner, furniture, a gym and a way to send money home. One labelled card in our search rail and the phone add-on strip, a fixed monthly fee, and a monthly report of views and clicks. One brand per category. No other rental sites.
              </p>
            </div>
            <div className="flex flex-col justify-center gap-3">
              <ul className="space-y-1.5 text-[14px] text-ink-2">
                <li>• Search rail card on desktop</li>
                <li>• Card in the phone add-on strip</li>
                <li>• Monthly views and clicks report</li>
              </ul>
              <a href={stayshayWhatsapp("Hi Stayshay, I'd like to sponsor a card for new renters. Brand: ")} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 w-fit items-center gap-2 rounded-full bg-[#ff5a36] px-5 text-[14px] font-bold text-white hover:brightness-105">
                Ask about a sponsor slot
              </a>
            </div>
          </div>
        </section>
        <section className="mx-auto max-w-[820px] px-4 pb-16 md:px-8">
          <h2 className="text-[24px] font-bold">Questions</h2>
          <div className="mt-4 space-y-3">
            {FAQ.map(([q, a]) => (
              <details key={q} className="rounded-[16px] bg-white p-4 ring-1 ring-line">
                <summary className="cursor-pointer text-[15px] font-semibold">{q}</summary>
                <p className="mt-2 text-[14.5px] text-ink-2">{a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
