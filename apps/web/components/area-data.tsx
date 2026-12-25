import Link from "next/link";
import type { Area } from "@stayshay/core/src/client.ts";
import { AIRPORTS } from "@/lib/flight-format";
import { around, crow, drive } from "@/lib/geo";
import { readJson } from "@/lib/store";

type Stat = { n: number; median: number; low: number; high: number };
type Insights = { areas: Record<string, { rent: Record<string, Stat>; buy: Record<string, Stat>; sources: string[]; checkedAt: string }> };
const BEDS = ["Studio", "1 bedroom", "2 bedrooms", "3 bedrooms"];
const SITE_NAME: Record<string, string> = { bayut: "Bayut", propertyfinder: "Property Finder" };
const n = (x: number) => x.toLocaleString("en-US");

function Line({ a, b, c, href }: { a: string; b: string; c?: string; href?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-t border-line py-3.5 text-[16px]">
      <dt>{href ? <Link href={href} className="underline-offset-4 hover:underline">{a}</Link> : a}</dt>
      <dd className="text-right">
        <b>{b}</b> {c && <span className="block text-[14px] text-ink-2 sm:inline">{c}</span>}
      </dd>
    </div>
  );
}

/** What is within 3 km, counted from our copy of OpenStreetMap. */
export function LivingIn({ at, name, title = `Around ${name}` }: { at: { lat: number; lng: number }; name: string; title?: string }) {
  const found = (["mall", "hospital", "school"] as const).map((k) => around(at, k, 3, k === "mall" ? /\b(mall|city cent(re|er)|galleria)\b/i : undefined));
  const words = ["malls and shopping centres", "clinics and hospitals", "schools and colleges"];
  const counts = found.flatMap((f, i) => (f && f.count > 0 ? [{ count: f.count, word: words[i] }] : []));
  const mall = found[0];
  if (!counts.length) return null;
  return (
    <section>
      <h2 className="text-[20px] font-bold md:text-[28px] md:tracking-[-0.02em]">{title}</h2>
      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-5 rounded-[16px] bg-surface p-5">
        {[...counts.map((c) => [String(c.count), `${c.word} within 3 km`]), ...(mall ? [[`${mall.km < 0.1 ? "0.1" : mall.km.toFixed(1)} km`, `to ${mall.name}, the closest mall`]] : [])].map(([v, t]) => (
          <div key={t} className="flex flex-col-reverse justify-end">
            <dt className="text-[14px] leading-snug text-ink-2">{t}</dt>
            <dd className="text-[28px] font-bold leading-tight">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-[14px] text-ink-2">
        Counted from <a href="https://www.openstreetmap.org/copyright" className="underline" rel="noopener">OpenStreetMap</a>, in a straight line.
      </p>
    </section>
  );
}

/** Facts only this area has: what is around it, how far the airports are, and what people ask for homes here. */
export async function AreaData({ area }: { area: Area }) {
  const roads = AIRPORTS.map((a) => ({ a, d: crow(area, a) }))
    .sort((x, y) => x.d - y.d)
    .slice(0, 3)
    .flatMap(({ a }) => {
      const t = drive(area, a);
      return t ? [{ a, km: t.km, min: Math.max(5, t.minutes) }] : [];
    });
  const market = (await readJson<Insights>("market-insights.json", { areas: {} })).areas[area.slug];
  const rent = Object.entries(market?.rent ?? {});
  const buy = Object.entries(market?.buy ?? {});
  const checked = market && new Date(market.checkedAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Dubai" });
  return (
    <div className="mt-12 grid gap-10 md:grid-cols-2 md:gap-x-12">
      {(rent.length > 0 || buy.length > 0) && (
        <section className="md:col-span-2">
          <h2 className="text-[20px] font-bold">What whole flats cost in {area.name}</h2>
          <div className="mt-3 grid gap-x-12 md:grid-cols-2">
            {rent.length > 0 && <dl>{rent.map(([b, s]) => <Line key={b} a={`${BEDS[+b]}, yearly rent`} b={`AED ${n(s.median)}`} c={`mostly ${n(s.low)} to ${n(s.high)}`} />)}</dl>}
            {buy.length > 0 && <dl>{buy.map(([b, s]) => <Line key={b} a={`${BEDS[+b]}, to buy`} b={`AED ${n(s.median)}`} c={`mostly ${n(s.low)} to ${n(s.high)}`} />)}</dl>}
          </div>
          <p className="border-t border-line pt-3.5 text-[14px] text-ink-2">
            Middle asking price in {n([...rent, ...buy].reduce((t, [, s]) => t + s.n, 0))} adverts on {market!.sources.map((s) => SITE_NAME[s] ?? s).join(" and ")}, {checked}. Asking prices, not signed contracts.
          </p>
        </section>
      )}
      <LivingIn at={area} name={area.name} />
      {roads.length > 0 && (
        <section>
          <h2 className="text-[20px] font-bold">Airports by road</h2>
          <dl className="mt-3">
            {roads.map(({ a, km, min }) => (
              <Line key={a.code} a={`${a.short} (${a.code})`} b={`${km} km`} c={`${min} min`} href={`/flights/${a.slug}`} />
            ))}
          </dl>
          <p className="border-t border-line pt-3.5 text-[14px] text-ink-2">Without traffic.</p>
        </section>
      )}
    </div>
  );
}
