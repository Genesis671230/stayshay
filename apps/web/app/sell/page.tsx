import { cityMetadata } from "@/lib/city";
import Link from "next/link";
import { DocPage } from "@/components/doc-page";
import { SellFlow } from "@/components/sell-flow";
import { saleAreas } from "@/lib/valuation";

export const dynamic = "force-dynamic";

export const generateMetadata = cityMetadata({
  title: "What's my home worth? Free Dubai property valuation",
  description: "Get an instant price estimate for your Dubai apartment, villa or townhouse, then a free valuation from our team to sell it or rent it out.",
  openGraph: { images: ["/photos/living.jpg"] },
  alternates: { canonical: "/sell" },
});

const STEPS: [string, string][] = [
  ["Instant estimate", "From the asking prices of similar homes for sale in your area right now."],
  ["Free valuation", "An advisor checks recent Dubai Land Department sales and your home's details, on WhatsApp."],
  ["Sell or rent it out", "We market it to Stayshay's buyers and renters, and bring you serious ones. You decide."],
];

export default async function SellPage() {
  const areas = await saleAreas().catch(() => []);
  return (
    <DocPage eyebrow="Sell or rent out" title="What’s your home worth?" intro="An instant estimate in under a minute, then a free valuation from our team. No sign-up, no obligation.">
      <div className="not-prose">
        <SellFlow areas={areas} />
        <ol className="mt-10 grid gap-3 md:grid-cols-3">
          {STEPS.map(([t, d], i) => (
            <li key={t} className="rounded-[20px] border border-line bg-white p-5">
              <span className="grid size-9 place-items-center rounded-full bg-mint text-[15px] font-bold text-brand">{i + 1}</span>
              <p className="mt-3 text-[16px] font-bold text-ink">{t}</p>
              <p className="mt-1 text-[14px] leading-relaxed text-ink-2">{d}</p>
            </li>
          ))}
        </ol>
        <p className="mt-8 text-[14px] text-ink-2">
          Renting out a room, partition or studio by the month instead? <Link href="/list" className="font-semibold text-brand underline">List it free</Link>. Buying?{" "}
          <Link href="/mortgage-calculator" className="font-semibold text-brand underline">Work out your mortgage</Link>.
        </p>
      </div>
    </DocPage>
  );
}
