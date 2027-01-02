import { HIRES } from "@/lib/hire";
import { SupplierRail } from "@/components/supplier-rail";
import { liveSuppliers } from "@/lib/suppliers";
import { cityMetadata } from "@/lib/city";
import Link from "next/link";
import { AskCard } from "@/components/ask-card";
import { Asked, PhotoHero, PhotoRail, Section, Steps, WaLine } from "@/components/blocks";
import { Icon } from "@/components/ui";
import { RidesForm } from "@/components/rides-form";
import { SupercarRail } from "@/components/supercar-rail";
import { formCars } from "@/components/supercar-page";
import { CarLine } from "@/components/car-line";
import { Header } from "@/components/header";
import { Footer } from "@/components/sections";
import { MarketplaceProvider } from "@/components/marketplace";
import { JsonLd } from "@/components/json-ld";
import { inSeason } from "@/lib/getaways";
import { RIDE_SERVICES } from "@/lib/fleet-data";
import { SITE, faqLd } from "@/lib/seo";

export const revalidate = 600;
export const generateMetadata = cityMetadata({
  title: "Rides in Dubai: airport, tours, safari and weddings",
  description: "A private car and driver for any plan in the UAE: airport pick-up, desert safari, city tours, student runs and weddings. Book, then get your quote.",
  openGraph: { images: ["/visuals/rides/chauffeur.webp"] },
  alternates: { canonical: "/rides" },
});

const LINE: Record<string, string> = {
  "desert-safari": "Collected from your door, dunes and dinner",
  "city-tours": "A driver and a plan for the day",
  "weekend-trips": "Hatta, Jebel Jais, Khor Fakkan and more",
  "student-transport": "School and university, every study day",
  "student-limousine": "Graduations and birthdays",
  "corporate-fleet": "Staff, guests and events",
  "wedding-cars": "The couple, the family and the guests",
};
const FOR = [
  { photo: "/visuals/gen/terminal-arrivals.webp", title: "Airport", line: "Met inside arrivals", href: "/airport-pickup" },
  { photo: "/visuals/rides/fleet-stretch.webp", title: "Celebrations", line: "Stretch and large cars", href: "/rides/wedding-cars" },
  { photo: "/visuals/rides/chauffeur.webp", title: "Business", line: "A driver for the day or the team", href: "/rides/corporate-fleet" },
  { photo: "/visuals/rides/night.webp", title: "Events", line: "Exhibitions, concerts and races", href: "/events" },
  { photo: "/visuals/trips/khor-fakkan.webp", title: "UAE tours", line: "Beaches, mountains and old towns", href: "/trips" },
  { photo: "/visuals/gen/highway-night.webp", title: "Another emirate", line: "City to city, one way or return", href: "/transfers" },
];
const FAQ: [string, string][] = [
  ["Can the trip start outside the UAE?", "Our cars pick up inside the UAE. If you are flying in, we can meet you at the airport where you land. For a trip that crosses a border, ask our AI and a person will tell you what is possible."],
  ["Do you follow my flight?", "Yes. Give us the flight number and the driver plans around the real landing time. You can follow it yourself with our flight tracker too."],
  ["When do I get the quote?", "After you book. It appears on the same page and comes to your WhatsApp. Nothing is paid until you agree to it."],
];

export default async function Page() {
  const items = [
    { href: "/airport-pickup", name: "Airport pick-up", line: "Met in arrivals, with your flight followed" },
    { href: "/transfers", name: "City to city", line: "Between emirates and airports" },
    { href: "/car-lift", name: "Monthly car lift", line: "To work and back, every working day" },
    { href: "/services/pickup-truck-dubai", name: "Pickup truck with driver", line: "Furniture, shop collections and small moves" },
    { href: "/services/movers", name: "Movers and packers", line: "Truck, helpers and packing" },
    ...HIRES.map((h) => ({ href: `/hire/${h.slug}`, name: h.name, line: h.line })),
    { href: "/car-service", name: "Car with driver", line: "By the hour or the day" },
    { href: "/events", name: "Events and exhibitions", line: "There on time, and home after" },
    { href: "/supercars", name: "Rent a supercar", line: "Lamborghini, Ferrari and Rolls-Royce day rates" },
    { href: "/car-rental", name: "Rent a car", line: "Drive yourself, by the day or month" },
    { href: "/flights", name: "Flight tracker", line: "See when it lands, then book the pick-up" },
    ...RIDE_SERVICES.map((s) => ({ href: `/rides/${s.key}`, name: s.name, line: LINE[s.key] ?? "" })),
  ];
  const cars = await liveSuppliers("ride");
  return (
    <MarketplaceProvider listings={[]}>
      <Header tone="photo" />
      <JsonLd data={[faqLd(FAQ), { "@context": "https://schema.org", "@type": "ItemList", name: "Stayshay rides in the UAE", itemListElement: items.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.name, url: `${SITE}${x.href}` })) }]} />
      <main className="pb-14" data-track-section="rides_index">
        <PhotoHero photo="/visuals/gen/door-pickup.webp" title="A car for every reason" sub="Airports, evenings, meetings and long roads.">
          <RidesForm cars={formCars} />
        </PhotoHero>
        <Section title="What is it for?" more={["See all", "#plans"]}>
          <PhotoRail items={inSeason() ? [{ photo: "/visuals/trips/jebel-jais.webp", title: "New Year", line: "The night out and the long weekend", href: "/new-year" }, ...FOR.filter((x) => x.title !== "Business" && x.title !== "Another emirate")] : FOR.filter((x) => x.title !== "Business")} />
        </Section>
        <SupercarRail track="rides_supercars" />
        <SupplierRail items={cars} title="Cars and drivers with us" />
        <CarLine />
        <Section title="What happens after you book" className="!pt-0">
          <Steps items={["Your booking is saved and you get a reference.", "The quote appears on your screen and on WhatsApp.", "You say yes, and we send the driver and car details."]} />
        </Section>
        <Section title="Every kind of ride" id="plans">
          <ul className="mt-4 grid border-b border-line md:grid-cols-2 md:gap-x-10">
            {items.map((x) => (
              <li key={x.href} className="border-t border-line">
                <Link href={x.href} className="group flex min-h-[64px] items-center justify-between gap-4 py-3">
                  <span>
                    <span className="block text-[16px] font-bold group-hover:underline">{x.name}</span>
                    <span className="block text-[14px] text-ink-2">{x.line}</span>
                  </span>
                  <Icon name="chevron-right" size={18} className="shrink-0 text-ink-2" />
                </Link>
              </li>
            ))}
          </ul>
        </Section>
        <Section title="Before you book">
          <Asked faq={FAQ} />
        </Section>
        <AskCard title="A trip with several stops?" ask="I need a ride with several stops." />
        <WaLine text="Hi Stayshay, I have a question about a ride: " />
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
