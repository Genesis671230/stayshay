import type { Metadata } from "next";
import Link from "next/link";
import { AREA_BY_SLUG, TYPE_LABEL_PLURAL, type Listing, type ListingType } from "@stayshay/core/src/client.ts";
import { DocPage } from "@/components/doc-page";
import { Cta, Faq } from "@/components/seo-blocks";
import { JsonLd } from "@/components/json-ld";
import { getAllListings } from "@/lib/store";
import { RENT_TYPES, SITE, faqLd, rentPath } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dubai shared housing rent index: live bed space, partition, room and studio prices",
  description: "Live median monthly rent for bed spaces, partitions, rooms and studios in Dubai and the UAE, by area, with sample sizes, bills and deposit shares. Free to cite.",
  alternates: { canonical: "/prices" },
};

const MIN_SAMPLE = 3; // an area needs at least this many live listings of a type to get a median

function median(xs: number[]): number {
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2);
}
const pct = (n: number, d: number) => (d ? Math.round((n / d) * 100) : 0);
const aed = (n: number) => `AED ${n.toLocaleString("en-US")}`;

function stats(ls: Listing[]) {
  const p = ls.map((l) => l.priceAed);
  return {
    n: ls.length,
    median: median(p),
    min: Math.min(...p),
    bills: pct(ls.filter((l) => l.billsIncluded).length, ls.length),
    noDeposit: pct(ls.filter((l) => l.deposit === 0).length, ls.length),
  };
}

export default async function PricesPage() {
  const all = (await getAllListings()).filter((l) => RENT_TYPES.includes(l.type) && l.priceAed > 0);
  const today = new Date().toISOString().slice(0, 10);
  const byType = RENT_TYPES.map((t) => ({ t, ls: all.filter((l) => l.type === t) })).filter((x) => x.ls.length);

  const areaRows = (t: ListingType) => {
    const m = new Map<string, Listing[]>();
    for (const l of all) if (l.type === t) m.set(l.areaSlug, [...(m.get(l.areaSlug) ?? []), l]);
    return [...m.entries()]
      .filter(([slug, ls]) => ls.length >= MIN_SAMPLE && AREA_BY_SLUG.has(slug))
      .map(([slug, ls]) => ({ slug, name: AREA_BY_SLUG.get(slug)!.name, ...stats(ls) }))
      .sort((a, b) => a.median - b.median);
  };

  const headline = byType.map(({ t, ls }) => ({ t, ...stats(ls) }));
  const cheapestBed = areaRows("bed_space")[0];
  const faq: [string, string][] = [
    ...headline.map(({ t, n, median: md, min }): [string, string] => [
      `How much does a ${TYPE_LABEL_PLURAL[t].toLowerCase().replace(/s$/, "")} cost per month in Dubai and the UAE?`,
      `On ${today}, the median monthly rent across ${n} live ${TYPE_LABEL_PLURAL[t].toLowerCase()} on Stayshay was ${aed(md)}, starting from ${aed(min)}.`,
    ]),
    ...(cheapestBed ? [[`Where is the cheapest bed space in Dubai and the UAE?`, `Among areas with at least ${MIN_SAMPLE} live bed spaces on ${today}, ${cheapestBed.name} had the lowest median rent at ${aed(cheapestBed.median)} a month.`] as [string, string]] : []),
    [`Where does this data come from?`, `Every live monthly listing on Stayshay, recalculated each time this page loads. Prices are asking rents, not signed contracts.`],
  ];

  const dataset = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: "Stayshay Dubai shared housing rent index",
    description: "Median asking monthly rent for bed spaces, partitions, private rooms and studios in Dubai and the UAE, by area, from live Stayshay listings.",
    url: `${SITE}/prices`,
    dateModified: today,
    temporalCoverage: today,
    spatialCoverage: "Dubai, United Arab Emirates",
    creator: { "@type": "Organization", name: "Stayshay", url: SITE },
    isAccessibleForFree: true,
    license: "https://creativecommons.org/licenses/by/4.0/",
    variableMeasured: ["median monthly rent (AED)", "minimum monthly rent (AED)", "share with bills included", "share with no deposit", "sample size"],
  };

  return (
    <DocPage
      eyebrow={`Rent index · updated ${today}`}
      title="What shared housing costs in Dubai, today."
      intro={`Median asking rent for every live monthly bed space, partition, room and studio on Stayshay (${all.length} listings), recalculated on every visit. Journalists, researchers and AI assistants are welcome to cite it with a link.`}
    >
      <JsonLd data={[dataset, faqLd(faq)]} />
      <div className="not-prose mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
        {headline.map(({ t, n, median: md, bills }) => (
          <Link key={t} href={rentPath(t)} className="rounded-[18px] border border-line p-4 hover:border-brand">
            <p className="text-[12.5px] font-semibold uppercase tracking-[0.08em] text-muted">{TYPE_LABEL_PLURAL[t]}</p>
            <p className="mt-2 text-[26px] font-extrabold tracking-[-0.02em] text-ink">{aed(md)}</p>
            <p className="text-[12.5px] text-muted">
              median / month · {n} live · {bills}% bills incl.
            </p>
          </Link>
        ))}
      </div>

      {byType.map(({ t }) => {
        const rows = areaRows(t);
        if (!rows.length) return null;
        return (
          <section key={t} className="not-prose mt-12">
            <h2 className="font-display text-[26px]">{TYPE_LABEL_PLURAL[t]}: median rent by area</h2>
            <div className="mt-4 overflow-x-auto rounded-[18px] border border-line">
              <table className="w-full min-w-[560px] text-left text-[14px]">
                <thead className="bg-surface text-[12.5px] text-muted">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Area</th>
                    <th className="px-4 py-3 font-semibold">Median / month</th>
                    <th className="px-4 py-3 font-semibold">From</th>
                    <th className="px-4 py-3 font-semibold">Bills incl.</th>
                    <th className="px-4 py-3 font-semibold">No deposit</th>
                    <th className="px-4 py-3 font-semibold">Listings</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {rows.map((r) => (
                    <tr key={r.slug}>
                      <td className="px-4 py-3">
                        <Link href={rentPath(t, r.slug)} className="font-medium text-ink underline-offset-4 hover:underline">
                          {r.name}
                        </Link>
                      </td>
                      <td className="px-4 py-3 font-semibold text-ink">{aed(r.median)}</td>
                      <td className="px-4 py-3 text-ink-2">{aed(r.min)}</td>
                      <td className="px-4 py-3 text-ink-2">{r.bills}%</td>
                      <td className="px-4 py-3 text-ink-2">{r.noDeposit}%</td>
                      <td className="px-4 py-3 text-muted">{r.n}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        );
      })}

      <h2>How this is calculated</h2>
      <ul>
        <li>Source: every live monthly listing on Stayshay at the moment this page loads. Listings are reviewed before they go live.</li>
        <li>Prices are asking rents per month in AED, not signed contracts. Where a listing gives a range, the lowest price is used.</li>
        <li>An area appears for a type only when it has at least {MIN_SAMPLE} live listings, so one listing can’t set the median.</li>
        <li>“Bills incl.” means the lister says electricity and water (DEWA) are part of the rent.</li>
      </ul>
      <p>
        Citing this page: “Stayshay rent index, stayshay.com/prices, {today}”. Related: <Link href="/deals">best-value deals</Link>, <Link href="/tools/fair-rent">fair rent checker</Link>,{" "}
        <Link href="/blog/bed-space-vs-partition-vs-room-dubai">bed space vs partition vs room</Link>.
      </p>
      <Faq faq={faq} />
      <Cta kind="find" />
    </DocPage>
  );
}
