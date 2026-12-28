import { CityText } from "@/components/city";
import { cityMetadata } from "@/lib/city";
import Link from "next/link";
import { BadgeCheck, Camera, ClipboardList, Sofa, Star } from "lucide-react";
import { median } from "@stayshay/core";
import { Header } from "@/components/header";
import { Footer } from "@/components/sections";
import { MarketplaceProvider } from "@/components/marketplace";
import { JsonLd } from "@/components/json-ld";
import { LandlordForm } from "@/components/landlord-form";
import { faqLd } from "@/lib/seo";
import { countLooking } from "@/lib/wanted";
import { EmptyCost } from "@/components/empty-cost";
import { getAllListings } from "@/lib/store";
import { stayshayWhatsapp } from "@/lib/contact";

export const revalidate = 3600;

export const generateMetadata = cityMetadata({
  title: "Landlords in Dubai: find a tenant for your studio or apartment | Stayshay",
  description:
    "Own a studio, apartment or rooms in Dubai? Stayshay finds tenants, prepares and furnishes empty units, and does your photos and listing. Free proposal on WhatsApp, usually within the hour.",
  alternates: { canonical: "/landlords" },
});

const OFFERS = [
  {
    icon: ClipboardList,
    name: "Find a tenant",
    price: "Pay only when a tenant signs",
    points: ["We list it on Stayshay and share it with renters asking ChatGPT and Google", "We answer every enquiry and book the viewings", "You meet the tenant and sign your own Ejari contract", "Fee agreed in writing before we start"],
    service: "tenant",
  },
  {
    icon: Sofa,
    name: "Furnish and list",
    price: "Quote in 48 hours",
    points: ["Empty unit? Our interiors partner furnishes it to rent", "Furnished studios rent faster and for more", "Then we photograph it, list it and find the tenant"],
    service: "furnish",
    href: "/services/furnishing",
  },
  {
    icon: Camera,
    name: "Done-for-you listing",
    price: "AED 149",
    points: ["We visit and shoot photos and a video tour", "We write the listing and publish it", "Remote option AED 79: send us your clips"],
    service: "dfy",
  },
  {
    icon: Star,
    name: "Featured listing",
    price: "AED 99 / week",
    points: ["Top of search and area pages", "Gold badge and the homepage row", "Live within 12 hours or full refund"],
    service: "featured",
    href: "/advertise",
  },
  {
    icon: BadgeCheck,
    name: "Owner manager",
    price: "Free",
    points: ["Rooms, partitions, beds and tenants in one place", "See what's filled and what rent came in", "Built for main tenants and owners who rent by the room"],
    service: "manager",
    href: "/manager",
  },
] as const;

const FAQ: [string, string][] = [
  ["Does Stayshay collect rent or deposits?", "No. Your tenant pays rent and deposit to you under your own tenancy contract (Ejari). We find and qualify tenants, and handle listings, photos and viewings."],
  ["How much does finding a tenant cost?", "Listing on Stayshay is free. For the tenant-finding service, the fee is agreed in writing before we start and you pay it only when a tenant signs. Renters never pay us commission."],
  ["Which properties do you take?", "Studios, 1, 2 and 3-bedroom apartments, villas, and rooms in shared flats, across Dubai. Shared housing needs the landlord's consent, and partitions need a permit."],
  ["How fast do you reply?", "Usually within the hour on WhatsApp, 9 am to 11 pm."],
  ["I have several units. Can you help?", "Yes. Put the number of units in the form and we'll send one plan for all of them, with one person handling everything."],
];

export default async function Landlords() {
  const [live, looking] = await Promise.all([getAllListings(), countLooking()]);
  const studios = live.filter((l) => l.type === "studio");
  const studioMedian = median(studios.map((l) => l.priceAed));

  return (
    <MarketplaceProvider>
      <Header />
      <JsonLd data={faqLd(FAQ)} />
      <main className="bg-[#f7faf8]">
        <section className="bg-[#06190f] text-white">
          <div className="mx-auto max-w-[720px] space-y-8 px-4 pb-12 pt-6 md:px-8 md:pb-16 md:pt-12">
            <div>
              <span className="inline-flex rounded-full bg-white/10 px-3 py-1 text-[12px] font-bold uppercase tracking-[0.12em] text-[#b7f5d6] ring-1 ring-white/15"><CityText>{"For landlords and owners in Dubai"}</CityText></span>
              <h1 className="mt-4 text-[30px] font-extrabold leading-[1.08] tracking-[-0.03em] md:text-[44px]">
                Keep your rooms full, <span className="text-[#6ee7b7]">whatever the season.</span>
              </h1>
              <p className="mt-4 max-w-[560px] text-[17px] text-white/75">
                {looking > 1 ? `${looking} renters asked us for a home in the last 30 days, and many found us through ChatGPT. ` : ""}Tell us about your place and we&apos;ll send a proposal: who it suits, what rent to ask, and which renters to show it to.
              </p>
              <ul className="mt-6 space-y-2 text-[15px] text-white/85">
                <li>✓ Free proposal, no obligation</li>
                <li>✓ You sign your own contract; rent and deposit go straight to you</li>
                {studioMedian ? (
                  <li>
                    ✓ Studios on Stayshay right now: {studios.length} live, median AED {studioMedian.toLocaleString("en-US")}/month (
                    <Link href="/prices" className="underline">
                      rent index
                    </Link>
                    )
                  </li>
                ) : null}
              </ul>
              <a href={stayshayWhatsapp("Hi Stayshay, I'm a landlord and want a tenant for my place.")} target="_blank" rel="noopener noreferrer" className="mt-7 inline-flex h-12 items-center rounded-[14px] bg-whatsapp px-5 text-[15px] font-bold text-white">
                Or talk on WhatsApp
              </a>
              <Link href="/wanted" className="mt-3 flex h-11 w-fit items-center text-[16px] font-semibold text-white underline underline-offset-4">See who is looking now</Link>
            </div>
            <div className="text-ink" id="proposal">
              <LandlordForm />
            </div>
          </div>
        </section>

        <EmptyCost />

        <section className="mx-auto max-w-[1180px] px-4 py-14 md:px-8">
          <h2 className="text-[28px] font-bold tracking-[-0.02em]">What we can do for you</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {OFFERS.map((o) => (
              <div key={o.name} className="flex flex-col rounded-[24px] bg-white p-6 ring-1 ring-line">
                <o.icon className="size-6 text-brand" />
                <p className="mt-3 text-[18px] font-bold">{o.name}</p>
                <p className="mt-1 text-[15px] font-semibold text-brand">{o.price}</p>
                <ul className="mt-4 flex-1 space-y-2 text-[14px] text-ink-2">
                  {o.points.map((t) => (
                    <li key={t} className="flex gap-2">
                      <span className="text-brand">✓</span>
                      {t}
                    </li>
                  ))}
                </ul>
                <div className="mt-5 flex gap-2">
                  <a href="#proposal" className="flex h-11 flex-1 items-center justify-center rounded-[12px] bg-brand text-[14.5px] font-bold text-white hover:bg-brand-deep">
                    Get a proposal
                  </a>
                  {"href" in o && (
                    <Link href={o.href} className="flex h-11 items-center rounded-[12px] border border-line bg-white px-4 text-[14px] font-semibold">
                      Details
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-[820px] px-4 pb-16 md:px-8">
          <h2 className="text-[24px] font-bold">Questions landlords ask</h2>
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
