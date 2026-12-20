import type { Metadata } from "next";
import { MortgageCalculator } from "@/components/mortgage-calculator";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Bath, BedDouble, Building2, CalendarClock, Check, HardHat, MapPin, Ruler } from "lucide-react";
import { Header } from "@/components/header";
import { Footer } from "@/components/sections";
import { MarketplaceProvider } from "@/components/marketplace";
import { HotStrip, ReadMore, SaleCard, SaleContact, SaleGallery, UpfrontCosts } from "@/components/sales";
import { JsonLd } from "@/components/json-ld";
import { adminAllowed } from "@/lib/admin-guard";
import { SITE } from "@/lib/seo";
import { displayFor, whatsappFor } from "@/lib/contact";
import { getSale, listSales, unitsOf } from "@/lib/sales";
import { aed, bedLabel, handoverLabel, place } from "@/lib/sales-format";

export const dynamic = "force-dynamic";

type P = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { id } = await params;
  const x = await getSale(id, { preview: await adminAllowed().catch(() => false) });
  if (!x) return { title: "Home for sale" };
  const what = x.kind === "project" ? `${x.title}${x.developer ? ` by ${x.developer}` : ""}: off-plan in ${x.area}` : `${bedLabel(x.beds)} ${x.propertyType.toLowerCase()} for sale in ${[x.community, x.area].filter(Boolean).join(", ")}`;
  const desc = `${what}. ${x.kind === "project" && x.price ? "From " : ""}${aed(x.price)}${x.handover ? `, handover ${handoverLabel(x.handover)}` : ""}${x.paymentPlan ? `, ${x.paymentPlan.down + x.paymentPlan.during}/${x.paymentPlan.handover + x.paymentPlan.post} payment plan` : ""}${x.sqft ? `, ${x.sqft} sqft` : ""}. See upfront costs and ask Stayshay: free for buyers.`;
  return {
    title: `${x.kind === "project" ? x.title : what} · ${aed(x.price)}`,
    description: desc,
    alternates: { canonical: `/buy/${id}` },
    openGraph: { title: x.title, description: desc, images: x.photos.slice(0, 1) },
  };
}

export default async function SalePage({ params }: P) {
  const { id } = await params;
  const preview = await adminAllowed().catch(() => false);
  const x = await getSale(id, { preview });
  if (!x) notFound();
  const all = await listSales({ preview });
  const units = x.kind === "project" ? unitsOf(x, all) : [];
  const similar = all.filter((y) => y.id !== x.id && y.status === x.status && y.area === x.area).slice(0, 3);
  const wa = whatsappFor({ listing: x.id });
  const waDisplay = displayFor(wa);
  const facts: [string, string | null][] = [
    ["Type", x.propertyType],
    ["Status", x.status === "ready" ? "Ready to move" : "Off-plan"],
    ["Sale", x.saleType === "new" ? "From developer" : x.saleType === "resale" ? "Resale" : null],
    ["Furnishing", x.furnishing ? x.furnishing[0].toUpperCase() + x.furnishing.slice(1) : null],
    ["Developer", x.developer],
    ["Handover", handoverLabel(x.handover)],
    ["Construction", x.completionPct !== null ? `${x.completionPct}% complete` : null],
    ["Reference", `#${x.id}`],
  ];
  return (
    <MarketplaceProvider>
      <Header />
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "RealEstateListing",
            name: x.title,
            url: `${SITE}/buy/${x.id}`,
            description: x.description.slice(0, 600),
            image: x.photos.slice(0, 5),
            ...(x.geo && { contentLocation: { "@type": "Place", name: place(x), geo: { "@type": "GeoCoordinates", latitude: x.geo.lat, longitude: x.geo.lng } } }),
            about: {
              "@type": x.propertyType === "Villa" ? "SingleFamilyResidence" : "Apartment",
              name: x.title,
              address: { "@type": "PostalAddress", addressLocality: x.area, addressRegion: x.emirate, addressCountry: "AE" },
              ...(x.kind === "unit" && x.beds !== null && { numberOfBedrooms: x.beds }),
              ...(x.baths && { numberOfBathroomsTotal: x.baths }),
              ...(x.sqft && { floorSize: { "@type": "QuantitativeValue", value: x.sqft, unitCode: "FTK" } }),
              amenityFeature: x.amenities.slice(0, 12).map((a) => ({ "@type": "LocationFeatureSpecification", name: a, value: true })),
            },
            ...(x.price && {
              offers: {
                "@type": "Offer",
                price: x.price,
                priceCurrency: "AED",
                availability: "https://schema.org/InStock",
                businessFunction: "http://purl.org/goodrelations/v1#Sell",
                seller: { "@type": "Organization", name: "Stayshay", url: SITE },
                ...(x.endsAt && { priceValidUntil: x.endsAt.slice(0, 10) }),
              },
            }),
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Buy", item: `${SITE}/buy` },
              { "@type": "ListItem", position: 2, name: x.title, item: `${SITE}/buy/${x.id}` },
            ],
          },
        ]}
      />
      <main className="mx-auto max-w-[1240px] px-4 pb-28 pt-6 md:px-8 lg:pb-16">
        {!x.isPublic && (
          <p className="mb-4 rounded-[14px] bg-[#fff4d6] px-4 py-2.5 text-[13.5px] text-[#7a4f0c]">
            Private preview (admins only). Hidden by an admin in <Link href="/admin/sales" className="font-bold underline">/admin/sales</Link>.
          </p>
        )}
        <nav className="mb-3 text-[13px] text-muted">
          <Link href="/buy" className="hover:text-brand">Buy</Link> / <span>{x.area}</span>
        </nav>
        <SaleGallery x={x} />

        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_380px]">
          <div className="min-w-0">
            <HotStrip x={x} />
            <div className="mt-2 flex flex-wrap items-end gap-x-4 gap-y-2">
              <p className="font-figure text-[38px] font-extrabold tracking-tight text-ink">
                {x.kind === "project" && x.price && <span className="mr-2 text-[16px] font-semibold text-muted">Launch price from</span>}
                {x.price ? (
                  <>
                    <span className="text-[24px]">AED</span> {x.price.toLocaleString("en-US")}
                  </>
                ) : (
                  "Price on request"
                )}
              </p>
              <div className="pb-2">
                <UpfrontCosts x={x} />
              </div>
            </div>
            <h1 className="mt-1 text-[20px] font-bold leading-snug text-ink">{x.kind === "project" ? `${x.title}${x.developer ? ` by ${x.developer}` : ""}` : place(x)}</h1>
            <p className="mt-1 flex items-center gap-1 text-[14px] text-muted">
              <MapPin size={15} /> {place(x)}
            </p>
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-[16px] text-ink-2">
              {x.kind === "unit" && x.beds !== null && (
                <span className="inline-flex items-center gap-2">
                  <BedDouble size={20} /> {bedLabel(x.beds)}
                </span>
              )}
              {x.kind === "project" && x.bedOptions.length > 0 && (
                <span className="inline-flex items-center gap-2">
                  <BedDouble size={20} /> {[...new Set(x.bedOptions.map((b) => bedLabel(b)))].join(", ")}
                </span>
              )}
              {x.baths ? (
                <span className="inline-flex items-center gap-2">
                  <Bath size={20} /> {x.baths} Bath{x.baths > 1 ? "s" : ""}
                </span>
              ) : null}
              {x.sqft ? (
                <span className="inline-flex items-center gap-2">
                  <Ruler size={20} /> {x.sqft.toLocaleString()} sqft
                </span>
              ) : null}
              {x.handover && (
                <span className="inline-flex items-center gap-2">
                  <CalendarClock size={20} /> Handover {handoverLabel(x.handover)}
                </span>
              )}
            </div>
            {x.kind === "unit" && <h2 className="mt-6 text-[24px] font-extrabold leading-tight tracking-tight text-ink">{x.title}</h2>}
            {x.offer && <p className="mt-3 rounded-[14px] bg-[#fff1e6] px-4 py-3 text-[14.5px] font-semibold text-[#9a4a0b] ring-1 ring-[#ffd2b3]">{x.offer}</p>}

            {x.paymentPlan && (
              <section className="mt-7 rounded-[20px] border border-line bg-white p-5">
                <h3 className="text-[18px] font-extrabold text-ink">Payment plan</h3>
                <div className="mt-4 flex h-3 overflow-hidden rounded-full bg-surface">
                  {(
                    [
                      [x.paymentPlan.down, "#123d2e"],
                      [x.paymentPlan.during, "#2f8f6b"],
                      [x.paymentPlan.handover, "#6cc58c"],
                      [x.paymentPlan.post, "#d3f0b9"],
                    ] as [number, string][]
                  ).map(([v, c], i) => (v ? <span key={i} style={{ width: `${v}%`, background: c }} /> : null))}
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3 text-[13.5px] sm:grid-cols-4">
                  {(
                    [
                      ["Down payment", x.paymentPlan.down],
                      ["During construction", x.paymentPlan.during],
                      ["On handover", x.paymentPlan.handover],
                      ["After handover", x.paymentPlan.post],
                    ] as [string, number][]
                  ).map(([l, v]) => (
                    <div key={l}>
                      <p className="font-figure text-[22px] font-extrabold text-ink">{v}%</p>
                      <p className="text-muted">{l}</p>
                      {x.price && v ? <p className="text-[12px] text-ink-2">≈ AED {Math.round((x.price * v) / 100).toLocaleString("en-US")}</p> : null}
                    </div>
                  ))}
                </div>
                {x.completionPct !== null && (
                  <p className="mt-4 inline-flex items-center gap-2 text-[13.5px] text-ink-2">
                    <HardHat size={16} /> Construction {x.completionPct}% complete
                  </p>
                )}
              </section>
            )}

            {x.description && (
              <section className="mt-7">
                <ReadMore text={x.description} />
              </section>
            )}

            <section className="mt-9">
              <h3 className="text-[26px] font-extrabold tracking-tight text-ink">Property information</h3>
              <dl className="mt-4 grid gap-x-10 sm:grid-cols-2">
                {facts
                  .filter(([, v]) => v)
                  .map(([k, v]) => (
                    <div key={k} className="flex justify-between border-b border-line py-3 text-[15px]">
                      <dt className="text-muted">{k}</dt>
                      <dd className="font-semibold text-ink">{v}</dd>
                    </div>
                  ))}
              </dl>
            </section>

            {x.price ? (
              <section className="mt-9" id="mortgage">
                <h3 className="text-[22px] font-extrabold tracking-tight text-ink">Mortgage and costs</h3>
                <p className="mt-1 text-[14px] text-muted">What this home costs you each month and on day one.</p>
                <div className="mt-4">
                  <MortgageCalculator price={x.price} offPlan={x.status === "offplan"} title={x.title} compact />
                </div>
              </section>
            ) : null}

            {x.amenities.length > 0 && (
              <section className="mt-9">
                <h3 className="text-[22px] font-extrabold tracking-tight text-ink">Features and amenities</h3>
                <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {x.amenities.map((a) => (
                    <li key={a} className="flex items-center gap-2 rounded-[12px] bg-white px-3 py-2 text-[13.5px] text-ink-2 ring-1 ring-line">
                      <Check size={14} className="text-brand" /> {a}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {units.length > 0 && (
              <section className="mt-10">
                <h3 className="flex items-center gap-2 text-[22px] font-extrabold tracking-tight text-ink">
                  <Building2 size={20} /> Units available in {x.title}
                </h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {units.slice(0, 8).map((u) => (
                    <SaleCard key={u.id} x={u} />
                  ))}
                </div>
              </section>
            )}
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <SaleContact x={x} wa={wa} waDisplay={waDisplay} />
            <Link href={`/neighbourhoods`} className="mt-4 flex items-center gap-3 rounded-[20px] border border-line bg-white p-4 transition hover:border-brand">
              <span className="flex size-14 shrink-0 items-center justify-center rounded-[14px] bg-[#ecf8ee] text-brand">
                <MapPin />
              </span>
              <span>
                <span className="block text-[16px] font-extrabold text-ink">{x.area}</span>
                <span className="block text-[13px] text-muted">See the community, commute and lifestyle</span>
              </span>
            </Link>
          </aside>
        </div>

        {similar.length > 0 && (
          <section className="mt-14">
            <h3 className="text-[22px] font-extrabold tracking-tight text-ink">More in {x.area}</h3>
            <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {similar.map((s) => (
                <SaleCard key={s.id} x={s} />
              ))}
            </div>
          </section>
        )}
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
