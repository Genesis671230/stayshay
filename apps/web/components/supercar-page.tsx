import Image from "next/image";
import Link from "next/link";
import { AskCard } from "@/components/ask-card";
import { Asked, PhotoHero, PhotoRail, Section, Steps, WaLine } from "@/components/blocks";
import { CarTile, type CarCard } from "@/components/car-finder";
import { Header } from "@/components/header";
import { JsonLd } from "@/components/json-ld";
import { MarketplaceProvider } from "@/components/marketplace";
import { Footer } from "@/components/sections";
import { SupercarForm } from "@/components/supercar-form";
import { BRAND_PAGES, IDEA_PAGES, SUPERCARS, aed, maker, rentTotal, type CarPage, type Supercar } from "@/lib/supercars";
import { dayCount } from "@/lib/car-money";
import { SITE, absolute, breadcrumbLd, faqLd } from "@/lib/seo";

export const card = ({ slug, name, brand, body, day, hp, photo }: Supercar): CarCard => ({ slug, name, brand, body, day, hp, photo: photo! });
export const formCars = SUPERCARS.map(({ slug, name, day }) => ({ slug, name, day }));

/** Rates for search engines and AI: the partner's list price before VAT, per day. */
export const carListLd = (name: string, cars: Supercar[], path: string) => ({
  "@context": "https://schema.org",
  "@type": "ItemList",
  name,
  url: `${SITE}${path}`,
  itemListElement: cars.map((c, i) => ({
    "@type": "ListItem",
    position: i + 1,
    item: {
      "@type": "Car",
      name: c.name,
      brand: { "@type": "Brand", name: maker(c) },
      bodyType: c.body,
      ...(c.photo ? { image: absolute(c.photo), url: `${SITE}/supercars/${c.slug}` } : {}),
      offers: { "@type": "Offer", businessFunction: "http://purl.org/goodrelations/v1#LeaseOut", priceCurrency: "AED", price: c.day, priceSpecification: { "@type": "UnitPriceSpecification", price: c.day, priceCurrency: "AED", unitCode: "DAY", valueAddedTaxIncluded: false }, areaServed: "Dubai", seller: { "@type": "Organization", name: "Stayshay", url: SITE } },
    },
  })),
});

/** Day rates as a table, then the total with VAT for each length of stay. */
export function RateTable({ cars, spans = [1, 3, 7] }: { cars: Supercar[]; spans?: number[] }) {
  return (
    <>
      <div className="no-scrollbar -mx-5 mt-4 overflow-x-auto px-5 md:mx-0 md:px-0">
        <table className="w-full min-w-[680px] border-b border-line text-left text-[15px]">
          <thead><tr className="text-[14px] text-ink-2">{["Car", "Type", "Per day", ...spans.map((n) => `${dayCount(n)} with VAT`)].map((x, i) => <th key={x} scope="col" className={`py-3 pr-4 font-semibold last:pr-0 ${i > 1 ? "text-right" : ""}`}>{x}</th>)}</tr></thead>
          <tbody>
            {cars.map((c) => (
              <tr key={c.slug} className="border-t border-line">
                <th scope="row" className="py-3 pr-4 font-bold">{c.photo ? <Link href={`/supercars/${c.slug}`} className="underline underline-offset-4">{c.name}</Link> : c.name}</th>
                <td className="py-3 pr-4">{c.body}</td>
                <td className="py-3 pr-4 whitespace-nowrap text-right font-bold tabular-nums">{aed(c.day)}</td>
                {spans.map((n) => <td key={n} className="whitespace-nowrap py-3 pr-4 text-right tabular-nums last:pr-0">{aed(rentTotal(c, n))}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-[14px] text-ink-2">List prices from our Dubai partner, checked 26 December 2026. 10% off from 4 days, 20% from 7 and 30% from 30. Pictures show the model, not the exact car. We confirm the car and your date before you pay.</p>
    </>
  );
}

/** Every supercar page: brand, idea or a single car. */
export function SupercarPage({ p, own }: { p: CarPage; /** The page is about this one car. */ own?: Supercar }) {
  const brandPage = p.path.startsWith("/car-rental");
  const shown = p.cars.filter((c) => c.photo && c !== own);
  const start = own ?? p.cars.find((c) => c.photo === p.photo) ?? p.cars[0];
  const trail: [string, string][] = [["Home", "/"], ["Supercars", "/supercars"], [p.name, p.path]];
  return (
    <MarketplaceProvider listings={[]}>
      <Header tone="photo" />
      <JsonLd data={[faqLd(p.faq), breadcrumbLd(trail), carListLd(p.name, p.cars, p.path)]} />
      <main className="pb-14" data-track-section="supercar_page">
        <PhotoHero photo={p.photo} title={p.h1} sub={own ? `${aed(own.day)} a day, ${aed(rentTotal(own, 1))} with VAT` : p.surprise ? "You plan it. We only ever message you." : p.driver ? "One price for the whole trip, sent before you pay." : `From ${aed(p.cars[0].day)} a day`}>
          <SupercarForm cars={formCars} car={start.slug} surprise={p.surprise} withDriver={p.driver} startDays={p.days} />
        </PhotoHero>
        <Section title="The short answer">
          <p className="mt-3 max-w-[760px] text-[18px] leading-relaxed text-ink">{p.answer}</p>
          {own && (
            <dl className="mt-4 max-w-[760px] border-b border-line">{([["Engine", own.engine], ["Power", `${own.hp} hp`], ["Type", own.body], ["Three days with VAT", aed(rentTotal(own, 3))], ["A week with VAT", aed(rentTotal(own, 7))]] as const).map(([k, v]) => (
              <div key={k} className="flex justify-between gap-6 border-t border-line py-3 text-[16px]"><dt>{k}</dt><dd className="text-right font-bold">{v}</dd></div>
            ))}</dl>
          )}
        </Section>
        {!own && shown.length > 1 && (
          <Section title={p.surprise ? p.list : "See the cars"} more={["All cars", "/supercars"]}>
            <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-6 sm:gap-y-8 lg:grid-cols-3">{shown.map((c) => <li key={c.slug}><CarTile car={card(c)} /></li>)}</ul>
          </Section>
        )}
        {p.how && <Section title={p.how[0]}><Steps items={p.how[1]} /></Section>}
        <Section title={p.surprise ? "What each car costs" : p.list} more={own ? ["All cars", "/supercars"] : undefined}><RateTable cars={p.cars} spans={p.spans} /></Section>
        <Section title={brandPage ? "Ideas for the day" : "More ways to do it"}>
          <PhotoRail wide items={IDEA_PAGES.filter((x) => x.path !== p.path).slice(brandPage || own ? 2 : 0).slice(0, 4).map(ideaCard)} />
        </Section>
        <Section title="Before you book"><Asked faq={p.faq} /></Section>
        <MakeLinks except={p.path} />
        <AskCard title="Not sure which car?" ask={own ? `I want to rent the ${own.name} in Dubai.` : `Help me choose a car. I was looking at: ${p.name}.`} />
        <WaLine text={`Hi Stayshay, I have a question about ${own ? `the ${own.name}` : p.name}: `} />
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}

export const ideaCard = (x: CarPage) => ({ photo: x.photo, title: x.name, line: x.driver ? "Quoted for your trip" : `From ${aed(x.cars[0].day)} a day`, href: x.path });

export function MakeLinks({ except }: { except?: string }) {
  return (
    <Section title="Shop by make">
      <ul className="mt-4 grid grid-cols-2 gap-x-6 border-b border-line md:grid-cols-4">
        {BRAND_PAGES.filter((b) => b.path !== except).map((b) => (
          <li key={b.path} className="border-t border-line">
            <Link href={b.path} className="flex min-h-[56px] items-center gap-3 py-2 text-[16px] font-bold hover:underline">
              <span className="relative size-10 shrink-0 overflow-hidden rounded-full bg-surface"><Image src={b.photo} alt="" fill sizes="40px" className="object-cover" /></span>
              {b.cars[0].brand}
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}
