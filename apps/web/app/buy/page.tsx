import type { Metadata } from "next";
import Link from "next/link";
import { Flame, Handshake, ShieldCheck, Wallet } from "lucide-react";
import { Header } from "@/components/header";
import { Footer } from "@/components/sections";
import { MarketplaceProvider } from "@/components/marketplace";
import { BuyBrowser, HotStrip } from "@/components/sales";
import { JsonLd } from "@/components/json-ld";
import { adminAllowed } from "@/lib/admin-guard";
import { SITE, faqLd } from "@/lib/seo";
import { listSales } from "@/lib/sales";
import { aed, handoverLabel } from "@/lib/sales-format";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Buy property in Dubai: off-plan projects and ready homes",
  description: "Off-plan launches and ready apartments in Dubai, with payment plans and upfront costs. Ask Stayshay and we handle the developer and agent for you.",
  alternates: { canonical: "/buy" },
};

const FAQ: [string, string][] = [
  ["Can foreigners buy property in Dubai?", "Yes. Expats and overseas buyers can buy freehold property in designated areas such as Business Bay, Dubai Marina, Downtown, JVC, Dubai South and most new communities. A property worth AED 2 million or more can qualify the owner for a 10-year Golden Visa."],
  ["What does buying off-plan in Dubai cost upfront?", "Usually a 10–20% down payment to the developer plus the Dubai Land Department fee of 4% of the price and an Oqood registration fee. The rest is paid in stages during construction and at handover, depending on the payment plan (for example 60/40 or 50/50)."],
  ["What are the fees on a ready property?", "DLD transfer fee 4% plus about AED 580, agency fee usually 2% plus VAT, trustee fee AED 4,000 plus VAT (AED 2,000 under AED 500K), and optional conveyancing. With a mortgage, add 0.25% mortgage registration, a bank arrangement fee and valuation. Every Stayshay listing shows the full estimate."],
  ["How much down payment do I need for a mortgage?", "UAE banks lend expats up to 80% on a first home under AED 5 million, so the minimum down payment is 20%, plus fees. Above AED 5 million it is usually 30%."],
  ["Does Stayshay charge buyers?", "No. Stayshay works with the developers and licensed brokers who list the homes; buyers pay no fee to Stayshay. One advisor gets you the price list, floor plans and payment plan and arranges viewings."],
];

export default async function BuyPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const num = (v?: string) => (v && /^\d+$/.test(v) ? Number(v) : null);
  const initial = { tab: sp.status, bed: num(sp.beds), max: num(sp.max) };
  const preview = await adminAllowed().catch(() => false);
  const items = await listSales({ preview });
  const hot = items.filter((x) => x.hot).slice(0, 3);
  return (
    <MarketplaceProvider>
      <Header />
      <JsonLd
        data={[
          faqLd(FAQ),
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: "Homes for sale in Dubai on Stayshay",
            itemListElement: items.slice(0, 30).map((x, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}/buy/${x.id}`, name: x.title })),
          },
        ]}
      />
      <main className="bg-[#f7faf8]">
        <section className="relative overflow-hidden bg-[#06190f] text-white">
          <div className="absolute inset-0 bg-[radial-gradient(80%_120%_at_0%_0%,rgb(31_158_108/0.45),transparent_60%),radial-gradient(60%_90%_at_100%_100%,rgb(255_90_54/0.22),transparent_60%)]" />
          <div className="relative mx-auto max-w-[1240px] px-4 pb-12 pt-10 md:px-8 md:pb-16 md:pt-14">
            <h1 className="max-w-[760px] text-[38px] font-extrabold leading-[1.04] tracking-[-0.03em] sm:text-[54px]">
              Own in Dubai. <span className="bg-[linear-gradient(90deg,#b7f5d6,#6ee7b7)] bg-clip-text text-transparent">We do the chasing.</span>
            </h1>
            <p className="mt-4 max-w-[620px] text-[17px] leading-relaxed text-white/80">
              New launches, off-plan resales and ready homes. One message to Stayshay and we get the latest price, availability and payment plan from the developer or agent, free for buyers.
            </p>
            <div className="mt-7 grid max-w-[720px] gap-3 sm:grid-cols-3">
              {[
                [Handshake, "One contact", "We talk to agents and developers for you"],
                [Wallet, "Every fee upfront", "DLD 4%, agency, trustee, mortgage"],
                [ShieldCheck, "Checked listings", "RERA-licensed sources only"],
              ].map(([I, t, d]) => {
                const Ico = I as typeof Handshake;
                return (
                  <div key={t as string} className="rounded-[16px] bg-white/[0.07] p-3.5 ring-1 ring-white/10">
                    <Ico size={18} className="text-lime" />
                    <p className="mt-1.5 text-[14px] font-bold">{t as string}</p>
                    <p className="text-[12.5px] text-white/65">{d as string}</p>
                  </div>
                );
              })}
            </div>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <a href="/mortgage-calculator" className="rounded-full bg-white px-4 py-2.5 text-[14px] font-bold text-[#06190f] hover:bg-lime">Mortgage calculator</a>
              <a href="/sell" className="rounded-full px-4 py-2.5 text-[14px] font-semibold text-white ring-1 ring-white/30 hover:ring-white">What’s my home worth?</a>
              <a href="/news?topic=property" className="rounded-full px-4 py-2.5 text-[14px] font-semibold text-white ring-1 ring-white/30 hover:ring-white">Property news</a>
            </div>
          </div>
        </section>

        {hot.length > 0 && (
          <section className="mx-auto max-w-[1240px] px-4 pt-10 md:px-8">
            <h2 className="flex items-center gap-2 text-[22px] font-extrabold tracking-tight text-ink">
              <Flame className="text-[#ff5a36]" /> Hot right now
            </h2>
            <div className="mt-4 grid gap-4 lg:grid-cols-3">
              {hot.map((x) => (
                <Link key={x.id} href={`/buy/${x.id}`} className="group relative block h-[260px] overflow-hidden rounded-[24px] bg-ink text-white">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={x.photos[0]} alt="" className="absolute inset-0 h-full w-full object-cover opacity-80 transition duration-700 group-hover:scale-105" />
                  <span className="absolute inset-0 bg-[linear-gradient(180deg,transparent_30%,rgb(10_8_6/0.92))]" />
                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <HotStrip x={x} compact />
                    <p className="mt-2 text-[22px] font-extrabold leading-tight">{x.title}</p>
                    <p className="text-[13.5px] text-white/75">
                      {x.developer ? `${x.developer} · ` : ""}
                      {x.area}
                      {x.handover ? ` · Handover ${handoverLabel(x.handover)}` : ""}
                    </p>
                    <p className="mt-1 font-figure text-[18px] font-extrabold text-lime">{x.kind === "project" ? `from ${aed(x.price)}` : aed(x.price)}</p>
                    {x.offer && <p className="mt-1 text-[13px] font-semibold text-[#ffc7a8]">{x.offer}</p>}
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section className="mx-auto max-w-[1240px] px-4 py-10 md:px-8">
          {items.length ? (
            <BuyBrowser items={items} initial={initial} />
          ) : (
            <p className="rounded-[20px] bg-white p-10 text-center text-ink-2 ring-1 ring-line">New listings are on the way. Tell us what you want to buy on WhatsApp and we’ll send matches today.</p>
          )}
        </section>

        <section className="mx-auto max-w-[900px] px-4 pb-16 md:px-8">
          <h2 className="text-[26px] font-extrabold tracking-tight text-ink">Buying in Dubai: the short answers</h2>
          <div className="mt-5 divide-y divide-line rounded-[22px] bg-white ring-1 ring-line">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group p-5">
                <summary className="cursor-pointer list-none text-[16px] font-bold text-ink">
                  {q} <span className="float-right text-muted transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-2 text-[15px] leading-relaxed text-ink-2">{a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
