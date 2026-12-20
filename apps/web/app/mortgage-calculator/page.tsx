import type { Metadata } from "next";
import Link from "next/link";
import { DocPage } from "@/components/doc-page";
import { MortgageCalculator } from "@/components/mortgage-calculator";

export const metadata: Metadata = {
  title: "UAE mortgage calculator: monthly payment, down payment and DLD fees",
  description: "Work out your Dubai mortgage: monthly payment, minimum down payment under UAE Central Bank rules (20% for residents, 50% off-plan), DLD 4% and every bank fee, and the income banks look for.",
  alternates: { canonical: "/mortgage-calculator" },
};

const FAQ: [string, string][] = [
  ["How much down payment do I need in Dubai?", "For a first home up to AED 5 million, UAE residents need at least 20% and UAE nationals 15%. Above AED 5 million it is 30% (25% for nationals). A second home needs 40% (35% for nationals). Off-plan homes need 50%, and most banks ask non-residents for about 50%."],
  ["What fees do I pay on top of the price?", "The Dubai Land Department transfer fee of 4% of the price, a title deed fee, mortgage registration of 0.25% of the loan, a bank arrangement fee of up to 1%, a valuation of about AED 3,000, and for ready homes the agent's 2% and the registration trustee fee. Plan for about 7% on top of your down payment."],
  ["How long can a UAE mortgage be?", "Up to 25 years, and banks usually want it repaid before age 65 for employees or 70 if self-employed."],
  ["How much can I borrow on my salary?", "All your monthly loan repayments, including car loans and credit cards, can't be more than 50% of your monthly income. The calculator shows the income a bank would look for."],
];

export default function MortgagePage() {
  return (
    <DocPage eyebrow="Buy a home" title="UAE mortgage calculator" intro="Your monthly payment, the cash you need on day one, and what a bank will ask for. Built on UAE Central Bank rules and real Dubai fees.">
      <div className="not-prose">
        <MortgageCalculator />
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/buy" className="rounded-full bg-brand px-5 py-3 text-[15px] font-bold text-white">Browse homes for sale</Link>
          <Link href="/sell" className="rounded-full border border-line-strong px-5 py-3 text-[15px] font-semibold text-ink hover:border-ink">What’s my home worth?</Link>
        </div>
      </div>
      <h2>Common questions</h2>
      {FAQ.map(([q, a]) => (
        <div key={q}>
          <h3>{q}</h3>
          <p>{a}</p>
        </div>
      ))}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }) }}
      />
    </DocPage>
  );
}
