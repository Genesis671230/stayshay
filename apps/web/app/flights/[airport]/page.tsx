import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrivalsBoard, FlightTracker } from "@/components/flight-tracker";
import { AskCard } from "@/components/ask-card";
import { WaLine } from "@/components/blocks";
import { Header } from "@/components/header";
import { JsonLd } from "@/components/json-ld";
import { MarketplaceProvider } from "@/components/marketplace";
import { Footer } from "@/components/sections";
import { AIRPORTS } from "@/lib/flight-format";
import { crow, drive } from "@/lib/geo";
import { PLACES, pointOf } from "@/lib/rides";
import { breadcrumbLd } from "@/lib/seo";

export const dynamicParams = false;
export const generateStaticParams = () => AIRPORTS.map((a) => ({ airport: a.slug }));
type Params = { params: Promise<{ airport: string }> };
const find = async (p: Params["params"]) => {
  const { airport } = await p;
  return AIRPORTS.find((a) => a.slug === airport);
};

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const a = await find(params);
  if (!a) return {};
  return {
    title: `${a.code} arrivals: ${a.name}`,
    description: `Next arrivals at ${a.name} (${a.code}), with landing times and terminals. See how far it is by road to nearby areas and cities, and book a pick-up.`,
    alternates: { canonical: `/flights/${a.slug}` },
  };
}

export default async function Page({ params }: Params) {
  const a = await find(params);
  if (!a) notFound();
  // Measured on our own road map: the closest areas, then the cities further out.
  const seen = new Set<string>();
  const far = Object.values(PLACES)
    .flatMap((p) => {
      const at = p.kind === "airport" ? null : pointOf(p);
      return at ? [{ p, at }] : [];
    })
    .sort((x, y) => crow(a, x.at) - crow(a, y.at));
  const picks = [...far.slice(0, 6), ...far.filter((x) => x.p.kind === "city")];
  const roads = picks
    .flatMap(({ p, at }) => {
      const t = seen.has(p.short) ? null : drive(a, at);
      seen.add(p.short);
      return t && t.km >= 2 ? [{ name: p.short, km: t.km, min: Math.max(5, t.minutes) }] : [];
    })
    .sort((x, y) => x.km - y.km)
    .slice(0, 12);
  return (
    <MarketplaceProvider syncUrl={false}>
      <JsonLd data={[breadcrumbLd([["Home", "/"], ["Flight tracker", "/flights"], [a.code, `/flights/${a.slug}`]])]} />
      <Header tone="dark" />
      <main className="pb-14">
        <FlightTracker title={`Landing at ${a.short}`} airport={a.code} />
        <section className="mx-auto max-w-[760px] px-5 pt-11">
          <h2 className="text-[20px] font-bold">Next arrivals at {a.code}</h2>
          <ArrivalsBoard code={a.code} name={a.short} />
        </section>
        {roads.length > 0 && (
          <section className="mx-auto max-w-[760px] px-5 pt-11">
            <h2 className="text-[20px] font-bold">From {a.code} by road</h2>
            <dl className="mt-3">
              {roads.map((r) => (
                <div key={r.name} className="flex items-baseline justify-between gap-4 border-t border-line py-3.5 text-[16px]">
                  <dt>{r.name}</dt>
                  <dd className="whitespace-nowrap">
                    <b>{r.km} km</b> <span className="text-[14px] text-ink-2">{r.min} min</span>
                  </dd>
                </div>
              ))}
            </dl>
            <p className="border-t border-line pt-3.5 text-[14px] text-ink-2">Without traffic.</p>
          </section>
        )}
        <section className="mx-auto max-w-[760px] px-5 pt-11">
          <h2 className="text-[20px] font-bold">Other airports</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {AIRPORTS.filter((x) => x.code !== a.code).map((x) => (
              <Link key={x.code} href={`/flights/${x.slug}`} className="inline-flex h-11 items-center rounded-[12px] border border-line px-4 text-[14px] font-semibold hover:border-brand">
                {x.short}
              </Link>
            ))}
          </div>
        </section>
        <div className="mx-auto max-w-[824px]">
          <AskCard title="Landing late at night?" ask="I land late at night and need a pick-up." />
          <WaLine text="Hi Stayshay, I have a question about a flight pick-up: " />
        </div>
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
