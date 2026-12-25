import { CityText } from "@/components/city";
import { cityMetadata } from "@/lib/city";
import Image from "next/image";
import Link from "next/link";
import { fromPriceByType } from "@stayshay/core/src/client.ts";
import { Header } from "@/components/header";
import { Footer } from "@/components/sections";
import { MarketplaceProvider } from "@/components/marketplace";
import { JsonLd } from "@/components/json-ld";
import { Faq } from "@/components/seo-blocks";
import { WaButton } from "@/components/wa-button";
import { PresaleForm } from "@/components/presale-form";
import { PRESALE_PACKAGES } from "@/lib/presale-packages";
import { getAllListings } from "@/lib/store";
import { SITE, breadcrumbLd, faqLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

const PATH = "/move-in";
export const generateMetadata = cityMetadata({
  title: "Move-in Match: we find your room or studio in Dubai in 24 hours, or you pay nothing",
  description: "Tell us your budget, work area and move-in date. A real person sends checked rooms, partitions, bed spaces or studios in 24 hours, books the viewings and checks the contract. Full refund if you don't find a place you accept.",
  alternates: { canonical: PATH },
  openGraph: { images: ["/visuals/gen/chauffeur-arrivals.webp"] },
});

const aed = (n: number) => `AED ${n.toLocaleString("en-US")}`;

const PRINCIPLES: [string, string][] = [
  ["Checked before you see it", "Every place we send is reviewed by our team: real owner, real photos, permit for shared housing. Bait listings never reach you."],
  ["The full price, upfront", "Rent, deposit, DEWA, internet and fees shown before you view. No surprise “agent fee” on move-in day."],
  ["Matched to your commute", "Cheap rent next to a 90-minute commute isn't cheap. We match the room to where you work, or add a monthly ride."],
];

const PROCESS: [string, string][] = [
  ["Answer 6 quick questions", "Budget, area or office, move-in date, and what's gone wrong so far. Two minutes."],
  ["Get your shortlist in 24 hours", "Checked options on WhatsApp with photos, full cost and the commute time to your work."],
  ["View, on video or in person", "We book the viewings with the owners and join on video if you're not in the UAE yet."],
  ["Move in", "We check the contract and permit, negotiate the rent and deposit, and stay on WhatsApp until you have the keys."],
];

const FAQ: [string, string][] = [
  ["What exactly am I paying for?", "A person who does the search for you: shortlists checked places in 24 hours, books viewings with owners, checks the permit and contract and negotiates the rent and deposit. You pay rent and deposit to the owner as usual; our fee is only for the search."],
  ["What if you don't find anything I like?", "You get your money back. If we can't find you a place you accept within 14 days (7 days for Priority Bed), we refund 100% to your card. Just tell us on WhatsApp."],
  ["Is it cheaper than an agent?", "Yes. Agents in Dubai usually charge 5% of a year's rent, often AED 2,500 or more for a studio. Move-in Match is AED 299 and Stayshay never takes commission from renters."],
  ["Can I do this before I arrive in Dubai?", "Yes, that's the best time. We send options and do video viewings while you're still abroad, so you land with a place lined up."],
  ["Is my payment safe?", "Payments are processed by Stripe and your card details never touch our servers. You get an email receipt with your reference."],
  ["I just want to browse first.", "That's fine. Ask for 3 free options and we'll WhatsApp you today. You can upgrade any time."],
];

export default async function Page({ searchParams }: { searchParams: Promise<{ pay?: string }> }) {
  const { pay } = await searchParams;
  const all = await getAllListings().catch(() => []);
  const from = fromPriceByType(all);
  const live = all.length;

  const service = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Stayshay Move-in Match",
    serviceType: "Done-for-you rental search: rooms, partitions, bed spaces and studios",
    areaServed: ["Dubai", "Sharjah", "Abu Dhabi", "Ajman"],
    provider: { "@type": "Organization", name: "Stayshay", url: SITE },
    url: `${SITE}${PATH}`,
    offers: PRESALE_PACKAGES.map((p) => ({ "@type": "Offer", name: p.name, price: p.priceAed, priceCurrency: "AED", description: p.items.join("; "), url: `${SITE}${PATH}#start` })),
  };

  return (
    <MarketplaceProvider>
      <JsonLd data={[service, faqLd(FAQ), breadcrumbLd([["Home", "/"], ["Move-in Match", PATH]])]} />
      <Header />
      <main className="bg-[#f7faf8]">
        <section className="px-2 pt-2 md:px-4 md:pt-3">
          <div className="relative overflow-hidden rounded-[28px] bg-[#06190f] text-white">
            <Image src="/visuals/gen/chauffeur-arrivals.webp" alt="" fill priority sizes="100vw" className="object-cover object-[70%_30%] opacity-45" />
            <div className="absolute inset-0 bg-[linear-gradient(90deg,#06190f_40%,rgb(6_25_15/0.3))]" />
            <div className="relative mx-auto max-w-[1180px] px-5 py-14 md:px-10 md:py-20">
              <p className="inline-flex items-center gap-2 rounded-full bg-[#ff5a36] px-3 py-1 text-[11.5px] font-extrabold uppercase tracking-[0.12em]">Move-in Match</p>
              <h1 className="font-display mt-4 max-w-[680px] text-[36px] leading-[1.04] md:text-[58px]"><CityText>{"Your next room in Dubai, found for you in 24 hours."}</CityText></h1>
              <p className="mt-4 max-w-[580px] text-[17px] leading-relaxed text-white/85">
                Tell us your budget, where you work and when you move. A real person sends checked places, books the viewings and checks the contract. If you don&apos;t find a place you accept, you get every dirham back.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <a href="#start" className="inline-flex h-13 items-center rounded-full bg-[#ff5a36] px-7 py-3.5 text-[16px] font-bold text-white shadow-lg">Start in 2 minutes</a>
                <a href="#packages" className="inline-flex items-center rounded-full bg-white/10 px-6 py-3.5 text-[15px] font-semibold ring-1 ring-white/30 hover:bg-white/20">See prices</a>
              </div>
              <p className="mt-5 text-[13px] text-white/60">
                {live > 0 ? `${live.toLocaleString("en-US")} places on Stayshay today · ` : ""}bed spaces from {from.bed_space ? aed(from.bed_space) : "the lowest rents"} · AED 0 commission
              </p>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1180px] px-4 py-14 md:px-8">
          <p className="text-[12.5px] font-extrabold uppercase tracking-[0.14em] text-[#e0431f]">Sound familiar?</p>
          <h2 className="font-display mt-2 text-[30px] leading-[1.08] md:text-[42px]">Searching for a room is a second job.</h2>
          <div className="mt-6 grid gap-3 md:grid-cols-3">
            {[
              ["Listings that aren't real", "You message ten ads, three reply, one asks for a deposit before a viewing. The room was never available."],
              ["Hidden costs on move-in day", "The rent looked fine until DEWA, internet, the “agent fee” and a two-month deposit were added."],
              ["Weeks lost", "Every evening on Facebook groups and Dubizzle, while you pay for a hotel or a friend's sofa."],
            ].map(([t, d]) => (
              <div key={t} className="rounded-[22px] bg-white p-5 ring-1 ring-line">
                <p className="text-[17px] font-bold text-ink">{t}</p>
                <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink-2">{d}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-[1180px] px-4 pb-14 md:px-8">
          <p className="text-[12.5px] font-extrabold uppercase tracking-[0.14em] text-[#e0431f]">How we think about it</p>
          <h2 className="font-display mt-2 text-[30px] leading-[1.08] md:text-[42px]">Three rules for every place we send you.</h2>
          <div className="mt-6 grid gap-3 md:grid-cols-3">
            {PRINCIPLES.map(([t, d], i) => (
              <div key={t} className="rounded-[22px] bg-white p-5 ring-1 ring-line">
                <p className="text-[13px] font-extrabold text-[#e0431f]">{String(i + 1).padStart(2, "0")}</p>
                <p className="mt-1 text-[17px] font-bold text-ink">{t}</p>
                <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink-2">{d}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-[1180px] px-4 pb-14 md:px-8">
          <p className="text-[12.5px] font-extrabold uppercase tracking-[0.14em] text-[#e0431f]">How it works</p>
          <h2 className="font-display mt-2 text-[30px] leading-[1.08] md:text-[42px]">From “I need a place” to keys, in four steps.</h2>
          <ol className="mt-6 grid gap-3 md:grid-cols-2 lg:grid-cols-4">
            {PROCESS.map(([t, d], i) => (
              <li key={t} className="rounded-[22px] bg-white p-5 ring-1 ring-line">
                <p className="grid size-9 place-items-center rounded-full bg-brand text-[15px] font-extrabold text-white">{i + 1}</p>
                <h3 className="mt-3 text-[17px] font-bold text-ink">{t}</h3>
                <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink-2">{d}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="packages" className="scroll-mt-24 mx-auto max-w-[1180px] px-4 pb-14 md:px-8">
          <p className="text-[12.5px] font-extrabold uppercase tracking-[0.14em] text-[#e0431f]">Prices</p>
          <h2 className="font-display mt-2 text-[30px] leading-[1.08] md:text-[42px]">An agent charges 5% of a year&apos;s rent. We don&apos;t.</h2>
          <div className="mt-7 grid gap-4 lg:grid-cols-3">
            {PRESALE_PACKAGES.map((p) => {
              const dark = p.id === "concierge";
              const star = p.id === "match";
              return (
                <div key={p.id} className={`flex flex-col rounded-[26px] p-6 ring-1 ${dark ? "bg-[#0b0b0c] text-white ring-[#e9cf98]/30" : star ? "bg-white ring-2 ring-brand" : "bg-white ring-line"}`}>
                  <span className={`w-fit rounded-full px-3 py-1 text-[11.5px] font-extrabold uppercase tracking-[0.1em] ${dark ? "bg-[#e9cf98] text-[#0b0b0c]" : star ? "bg-[#ff5a36] text-white" : "bg-mint text-brand"}`}>{p.tag}</span>
                  <p className="font-display mt-4 text-[26px]">{p.name}</p>
                  <p className={`mt-1 text-[14px] ${dark ? "text-white/70" : "text-muted"}`}>{p.who}</p>
                  <p className="mt-4 text-[34px] font-extrabold tracking-[-0.02em]">{aed(p.priceAed)}</p>
                  <p className={`text-[13px] ${dark ? "text-white/60" : "text-muted"}`}>one-off, no commission on rent</p>
                  <ul className="mt-4 flex-1 space-y-2.5">
                    {p.items.map((i) => (
                      <li key={i} className={`flex gap-2.5 text-[14.5px] leading-snug ${dark ? "text-white/85" : "text-ink-2"}`}>
                        <span className={dark ? "text-[#e9cf98]" : "text-brand"}>✓</span>
                        {i}
                      </li>
                    ))}
                  </ul>
                  <p className={`mt-4 rounded-[14px] p-3 text-[13px] font-semibold ${dark ? "bg-white/10 text-[#e9cf98]" : "bg-mint text-brand"}`}>🛡 {p.guarantee}</p>
                  <a href="#start" className={`mt-5 inline-flex h-12 items-center justify-center rounded-full text-[15px] font-bold ${dark ? "bg-[#e9cf98] text-[#0b0b0c]" : "bg-brand text-white"}`}>
                    Choose {p.name}
                  </a>
                </div>
              );
            })}
          </div>
        </section>

        <section id="start" className="scroll-mt-24 mx-auto max-w-[980px] px-4 pb-14 md:px-8">
          <p className="text-[12.5px] font-extrabold uppercase tracking-[0.14em] text-[#e0431f]">Start here</p>
          <h2 className="font-display mt-2 mb-5 text-[30px] leading-[1.08] md:text-[40px]">Tell us what you need. We&apos;ll take it from there.</h2>
          <PresaleForm cancelled={pay === "cancelled"} />
          <p className="mt-4 text-center text-[13.5px] text-muted">
            Prefer to talk first?{" "}
            <WaButton text="Hi Stayshay, I'd like help finding a place. Budget, area and move-in date: " kind="help" label="presale_talk" className="font-semibold text-brand underline">
              Message us on WhatsApp
            </WaButton>
          </p>
        </section>

        <section className="mx-auto max-w-[1180px] px-4 pb-6 md:px-8">
          <div className="flex flex-col gap-5 rounded-[26px] bg-brand p-6 text-white md:flex-row md:items-center md:p-8">
            <p className="grid size-16 shrink-0 place-items-center rounded-2xl bg-white text-[32px]">🛡</p>
            <div className="flex-1">
              <p className="font-display text-[26px] leading-tight">No place, no fee.</p>
              <p className="mt-1 text-[14.5px] text-white/80">If we can&apos;t find you a place you accept in time, we refund 100% to your card. You only risk two minutes.</p>
            </div>
            <Link href="/newcomer" className="inline-flex h-12 shrink-0 items-center rounded-full bg-white px-6 text-[15px] font-bold text-brand">New here?</Link>
          </div>
        </section>

        <section className="mx-auto max-w-[820px] px-4 py-14 md:px-8">
          <Faq faq={FAQ} />
        </section>
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
