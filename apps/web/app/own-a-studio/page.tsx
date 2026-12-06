import type { Metadata } from "next";
import Image from "next/image";
import { BadgePercent, Building2, CalendarClock, KeyRound } from "lucide-react";
import { Header } from "@/components/header";
import { Footer } from "@/components/sections";
import { MarketplaceProvider } from "@/components/marketplace";
import { JsonLd } from "@/components/json-ld";
import { BuyerForm, PlanCalculator } from "@/components/own-studio";
import { BRAND } from "@stayshay/core";
import { faqLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Own a studio in Dubai from AED 4,500 a month | Payment plans",
  description: "Stop paying rent forever. Own a studio in Dubai on a developer payment plan from about AED 4,500 a month. Free shortlist of projects from licensed developers.",
  keywords: ["own a studio in Dubai", "buy studio Dubai payment plan", "1% monthly payment plan Dubai", "off-plan studio Dubai", "rent to own Dubai", "cheapest studio to buy in Dubai"],
  alternates: { canonical: "/own-a-studio" },
};

const FAQ: [string, string][] = [
  [
    "Can I really own a studio in Dubai for about AED 4,500 a month?",
    "On some off-plan projects, yes. Several Dubai developers sell studios on payment plans where you pay a down payment (often 10–20%) and then around 1% of the price each month during construction. On a AED 450,000 studio, 1% is AED 4,500 a month. Plans, prices and handover dates vary by project, so check each one.",
  ],
  ["What else do I pay when buying?", "The Dubai Land Department charges a 4% transfer fee on the price. Off-plan purchases are also registered (Oqood) for a small admin fee, and some plans have a larger payment at handover. Ask for the full schedule before you sign."],
  ["Can expats buy property in Dubai?", "Yes. Foreigners can buy freehold property in designated areas of Dubai, which include most of the newer communities where studios on payment plans are sold."],
  ["Do I need a mortgage?", "Not for a developer payment plan: you pay the developer directly in instalments. If a plan has a big payment at handover, many buyers use a mortgage for that part; UAE banks usually ask expats for at least 20% down on a first home."],
  ["Is Stayshay a developer or broker?", "No. Stayshay is a rental marketplace. We introduce people who want to own to licensed developers and RERA-registered brokers with matching projects, free of charge to you."],
];

const STEPS = [
  { icon: BadgePercent, title: "Tell us your monthly", text: "What you pay in rent today is a good start. AED 4,500, 6,000 or more." },
  { icon: Building2, title: "Get a shortlist", text: "Studios from licensed developers with plans that fit, with location and handover date." },
  { icon: CalendarClock, title: "Check the plan", text: "Down payment, monthly %, handover payment, 4% DLD fee. All of it, upfront." },
  { icon: KeyRound, title: "Own it", text: "Pay the developer in instalments and get the keys at handover." },
];

export default function OwnAStudio() {
  return (
    <MarketplaceProvider>
      <Header />
      <JsonLd data={faqLd(FAQ)} />
      <main>
        <section className="relative overflow-hidden bg-[#06190f] text-white">
          <Image src="/photos/furnished-studio.jpg" alt="" fill priority sizes="100vw" className="object-cover opacity-35" />
          <div className="absolute inset-0 bg-[radial-gradient(90%_120%_at_0%_0%,rgb(31_158_108/0.55),transparent_60%),linear-gradient(180deg,rgb(6_25_15/0.2),rgb(6_25_15/0.95))]" />
          <div className="relative mx-auto grid max-w-[1180px] items-center gap-10 px-4 pb-16 pt-12 lg:grid-cols-[1.1fr_1fr] lg:pb-24 lg:pt-20">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-[12.5px] font-bold uppercase tracking-[0.1em] text-[#b7f5d6] ring-1 ring-white/20">
                <span className="size-1.5 rounded-full bg-[#6ee7b7] shadow-[0_0_8px_#6ee7b7]" /> Stop renting. Start owning.
              </span>
              <h1 className="mt-5 text-[44px] font-extrabold leading-[1.02] tracking-[-0.035em] sm:text-[60px]">
                Own a studio in Dubai from <span className="bg-[linear-gradient(90deg,#b7f5d6,#6ee7b7)] bg-clip-text text-transparent">AED 4,500</span> a month.
              </h1>
              <p className="mt-5 max-w-[540px] text-[17px] leading-relaxed text-white/80">
                About what a studio costs to rent, but every payment goes into a home that’s yours. Developer payment plans, no mortgage needed to start. We shortlist the projects that fit your monthly, free.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <a href="#shortlist" className="inline-flex h-13 items-center rounded-[14px] bg-[#1f9e6c] px-6 py-3.5 text-[16px] font-bold text-white shadow-[0_14px_40px_-10px_rgb(31_158_108/0.8)] hover:brightness-110">
                  Get my free shortlist
                </a>
                <a href={`https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent("Hi Stayshay, I want to own a studio in Dubai. My monthly budget is AED …")}`} target="_blank" rel="noopener noreferrer" className="inline-flex h-13 items-center rounded-[14px] bg-white/10 px-6 py-3.5 text-[16px] font-semibold text-white ring-1 ring-white/25 hover:bg-white/15">
                  Ask on WhatsApp
                </a>
              </div>
              <div className="mt-8 grid max-w-[520px] grid-cols-3 gap-3 text-center">
                {[
                  ["1%", "a month on some plans"],
                  ["10–20%", "typical down payment"],
                  ["0", "fees to you from us"],
                ].map(([n, t]) => (
                  <div key={t} className="rounded-[16px] bg-white/[0.07] px-2 py-3 ring-1 ring-white/10">
                    <span className="block font-figure text-[24px] font-extrabold">{n}</span>
                    <span className="block text-[11.5px] text-white/65">{t}</span>
                  </div>
                ))}
              </div>
            </div>
            <PlanCalculator />
          </div>
        </section>

        <section className="mx-auto max-w-[1180px] px-4 py-14">
          <h2 className="text-[30px] font-extrabold tracking-[-0.03em]">How it works</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(({ icon: I, title, text }, i) => (
              <div key={title} className="rounded-[22px] border border-line bg-white p-5">
                <span className="grid size-11 place-items-center rounded-[14px] bg-mint text-brand">
                  <I className="size-5" />
                </span>
                <p className="mt-3 text-[12px] font-bold text-muted">Step {i + 1}</p>
                <p className="text-[17px] font-bold">{title}</p>
                <p className="mt-1 text-[14px] text-muted">{text}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="shortlist" className="scroll-mt-20 bg-surface">
          <div className="mx-auto grid max-w-[1180px] gap-10 px-4 py-14 lg:grid-cols-[1fr_1.1fr]">
            <div>
              <h2 className="text-[30px] font-extrabold leading-tight tracking-[-0.03em]">Get studios you can own, matched to your monthly</h2>
              <p className="mt-3 text-[16px] text-muted">Tell us what you can pay each month and what you have for a down payment. We send you a shortlist on WhatsApp with each project’s full payment schedule.</p>
              <div className="mt-6 rounded-[20px] bg-white p-5 ring-1 ring-line">
                <p className="text-[13px] font-bold uppercase tracking-[0.08em] text-[#158256]">Example</p>
                <p className="mt-1 text-[15px]">
                  Studio at <b>AED 450,000</b>, 10% down (<b>AED 45,000</b>), then 1% a month: <b>AED 4,500/month</b>, plus the 4% DLD fee. Real plans differ by project.
                </p>
              </div>
              <div className="mt-6 rounded-[20px] bg-[#0d1f17] p-5 text-white">
                <p className="text-[16px] font-bold">Developers and brokers</p>
                <p className="mt-1 text-[14px] text-white/70">Have studios or 1-bed units on payment plans? Get introduced to renters who are ready to buy.</p>
                <a href={`https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent("Hi Stayshay, we're a developer/brokerage and want to list projects for your buyers.")}`} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex h-10 items-center rounded-full bg-[#1f9e6c] px-4 text-[13.5px] font-bold">
                  Partner with Stayshay
                </a>
              </div>
            </div>
            <BuyerForm />
          </div>
        </section>

        <section className="mx-auto max-w-[820px] px-4 py-14">
          <h2 className="text-[28px] font-extrabold tracking-[-0.03em]">Questions people ask</h2>
          <div className="mt-5 divide-y divide-line rounded-[22px] border border-line bg-white">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group p-5">
                <summary className="cursor-pointer list-none text-[16px] font-semibold marker:hidden">{q}</summary>
                <p className="mt-2 text-[14.5px] leading-relaxed text-muted">{a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
