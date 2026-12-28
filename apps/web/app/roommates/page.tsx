import { CityText } from "@/components/city";
import { cityMetadata } from "@/lib/city";
import Link from "next/link";
import { Header } from "@/components/header";
import { Footer } from "@/components/sections";
import { MarketplaceProvider } from "@/components/marketplace";
import { RoomieStage } from "@/components/roomie/section";
import { JsonLd } from "@/components/json-ld";
import { getAllListings, slim } from "@/lib/store";
import { publicRoommates } from "@/lib/roommates";
import { SITE } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const generateMetadata = cityMetadata({
  title: "Find a roommate in Dubai: swipe, connect, move in",
  description: "Find a roommate or flatmate in Dubai and the UAE. Make a profile, swipe through checked people matched on budget, area and routine, match and message.",
  openGraph: { images: ["/photos/roommates.jpg"] },
  alternates: { canonical: "/roommates" },
});

const FAQ = [
  ["Is it free?", "Making a profile, swiping your first 6 profiles and liking people are free. The Stayshay Pass (AED 25 a month, cancel any time) unlocks every profile and messaging."],
  ["Who can see my profile?", "Signed-in people on Stayshay looking for a roommate, as soon as you publish. You can hide your profile any time. Only your first name is shown, never your surname, number or email."],
  ["How does matching work?", "Shared flats here are ladies-only or men-only, so you see people of the same gender. They're ranked by budget, areas, move-in date and lifestyle, best fit first."],
  ["How do matches work?", "Swipe right (or tap the heart) on people you like. If they swipe right on you too, it's a match and you can message each other with the Stayshay Pass."],
  ["How do we split the rent fairly?", "Use Stayshay's free split rent calculator at stayshay.com/tools/split-rent: shared space is split per person and the rest by room size, with a little extra for an own bathroom or balcony. Bills are split per person."],
  ["How do I stay safe?", "Meet in a public place first, view the room in person, and never pay a deposit before you've seen it and signed. Report anyone who asks for money up front."],
];

export default async function Page() {
  const [listings, profiles] = await Promise.all([getAllListings(), publicRoommates()]);
  return (
    <MarketplaceProvider listings={slim(listings)}>
      <JsonLd data={[{ "@context": "https://schema.org", "@type": "FAQPage", url: `${SITE}/roommates`, mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }]} />
      <Header />
      <main>
        <RoomieStage people={profiles.length} returnTo="/roommates" title="Find a roommate you’d actually live with." intro="Make your profile, swipe right on people who fit your budget, area and routine, and match. Your profile is live the moment you publish." />
        <section className="mx-auto max-w-[860px] px-4 py-14">
          <h2 className="font-display text-[30px] leading-tight md:text-[38px]"><CityText>{"Roommates in Dubai, the simple way"}</CityText></h2>
          <p className="mt-4 text-[16px] text-ink-2">Prefer to just say what you need? <Link href="/wanted#board" className="font-semibold text-ink underline underline-offset-4">Write to other renters</Link>, free and without a profile.</p>
          <div className="mt-6 divide-y divide-line">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group py-4">
                <summary className="cursor-pointer list-none text-[16.5px] font-semibold">{q}</summary>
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
