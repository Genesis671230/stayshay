import type { Metadata } from "next";
import { Clip } from "@/components/clip";
import { AskCard } from "@/components/ask-card";
import { Asked, PhotoRail, Section, WaLine, h1, wrap } from "@/components/blocks";
import { CarFinder } from "@/components/car-finder";
import { Header } from "@/components/header";
import { JsonLd } from "@/components/json-ld";
import { MarketplaceProvider } from "@/components/marketplace";
import { Footer } from "@/components/sections";
import { SupercarForm } from "@/components/supercar-form";
import { MakeLinks, RateTable, card, carListLd, formCars, ideaCard } from "@/components/supercar-page";
import { COMMON_FAQ, IDEA_PAGES, SUPERCARS, SUPERCARS_FIRST, aed } from "@/lib/supercars";
import { breadcrumbLd, faqLd } from "@/lib/seo";

const low = (b: string) => SUPERCARS.find((c) => c.brand === b)!;
const title = "Supercar rental Dubai: Lamborghini, Ferrari, prices per day";
const description = `Compare ${SUPERCARS.length} luxury cars and supercars to rent in Dubai. Lamborghini from ${aed(low("Lamborghini").day)} a day, Ferrari from ${aed(low("Ferrari").day)}, Rolls-Royce from ${aed(low("Rolls-Royce").day)}. See your total at once.`;
export const metadata: Metadata = { title, description, alternates: { canonical: "/supercars" }, openGraph: { title, description, images: ["/visuals/cars/lamborghini-huracan-evo-spyder.webp"] } };

const FAQ: [string, string][] = [
  ["How much does it cost to rent a supercar in Dubai?", `On our list, per day before 5% VAT: Corvette ${aed(low("Corvette").day)}, Maserati MC20 ${aed(low("Maserati").day)}, Lamborghini from ${aed(low("Lamborghini").day)}, Ferrari from ${aed(low("Ferrari").day)}, McLaren from ${aed(low("McLaren").day)} and Rolls-Royce from ${aed(low("Rolls-Royce").day)}.`],
  ...COMMON_FAQ,
];

export default function Page() {
  return (
    <MarketplaceProvider listings={[]}>
      <Header />
      <JsonLd data={[faqLd(FAQ), breadcrumbLd([["Home", "/"], ["Supercars", "/supercars"]]), carListLd(title, SUPERCARS, "/supercars")]} />
      <main className="pb-14" data-track-section="supercars">
        <div className={`${wrap} pt-6 md:pt-12`}>
          <h1 className={`${h1} md:text-[48px]`}>Drive the car you came to Dubai for</h1>
          <p className="mt-2 max-w-[640px] text-[16px] leading-snug text-ink-2 md:mt-3 md:text-[18px]">Real day rates, your total before you book, and the car brought to your hotel.</p>
          <CarFinder cars={SUPERCARS_FIRST.map(card)} />
        </div>
        <Clip name="nightride" title="Dubai looks better from this seat" text="Pick a car, pick a day and see your total before you book." />
        <Section title="Make it a moment"><PhotoRail wide items={IDEA_PAGES.filter((x) => /new-year|gift|surprise/.test(x.path)).map(ideaCard)} /></Section>
        <Section title="Get your total" className="max-w-[560px]! md:mx-auto"><div className="mt-4"><SupercarForm cars={formCars} car="lamborghini-urus-s" /></div></Section>
        <Section title="Pay less"><PhotoRail wide items={IDEA_PAGES.filter((x) => /cheapest/.test(x.path)).map(ideaCard)} /></Section>
        <Section title="Pick by plan"><PhotoRail wide items={IDEA_PAGES.filter((x) => !/new-year|gift|surprise|cheapest/.test(x.path)).map(ideaCard)} /></Section>
        <MakeLinks />
        <Section title={`All ${SUPERCARS.length} cars, lowest price first`}><RateTable cars={SUPERCARS} /></Section>
        <Section title="Before you book"><Asked faq={FAQ} /></Section>
        <AskCard title="Tell us the day you have in mind" ask="Which supercar should I rent in Dubai?" />
        <WaLine text="Hi Stayshay, I have a question about renting a supercar: " />
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
