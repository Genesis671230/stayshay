import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/sections";
import { MarketplaceProvider } from "@/components/marketplace";
import { JsonLd } from "@/components/json-ld";
import { CareersApply } from "@/components/careers-apply";
import { Icon } from "@/components/ui";
import { HUBS, POSTED, ROLES, TEAM_LABEL, VALID_THROUGH, applyText, type Hub, type Role, type Team } from "@/lib/careers";
import type { WaRoute } from "@/lib/contact";
import { SITE, breadcrumbLd, clip } from "@/lib/seo";

/** Which WhatsApp team hires for a role. */
export const LINE_FOR_TEAM: Record<Team, WaRoute> = { homes: "home", care: "care", services: "care", rides: "rides" };

export function roleMetadata(r: Role, h?: Hub): Metadata {
  const where = h ? h.name : "Dubai & Sharjah";
  const title = `${r.title} jobs in ${where}`;
  const description = clip(h ? `${r.title} work in ${h.name}. ${r.summary}` : r.summary);
  return { title, description, keywords: r.keywords, alternates: { canonical: `/careers/${r.slug}${h ? `/${h.slug}` : ""}` }, openGraph: { title, description, images: [r.photo] } };
}

/** The area the person works in. The UAE has no postal codes; 00000 is what its address forms use. */
const jobPlace = (h: Hub) => ({ "@type": "Place", address: { "@type": "PostalAddress", streetAddress: h.covers, addressLocality: h.city, addressRegion: h.city, postalCode: "00000", addressCountry: "AE" } });

export function CareersRolePage({ r, h }: { r: Role; h?: Hub }) {
  const where = h ? h.name : "Dubai, Sharjah and Ajman";
  const path = `/careers/${r.slug}${h ? `/${h.slug}` : ""}`;
  const crumbs: [string, string][] = [["Home", "/"], ["Careers", "/careers"], [r.title, `/careers/${r.slug}`], ...(h ? [[h.name, path] as [string, string]] : [])];
  const line = LINE_FOR_TEAM[r.team];
  const job = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: `${r.title}${h ? `, ${h.name}` : ""}`,
    description: `<p>${r.summary}</p><p><b>You will</b></p><ul>${r.youWill.map((x) => `<li>${x}</li>`).join("")}</ul><p><b>You have</b></p><ul>${r.youHave.map((x) => `<li>${x}</li>`).join("")}</ul><p><b>Pay</b>: ${r.pay}</p>`,
    datePosted: POSTED,
    validThrough: VALID_THROUGH,
    employmentType: r.employment,
    hiringOrganization: { "@type": "Organization", name: "Stayshay", sameAs: SITE, logo: `${SITE}/icon.png` },
    jobLocation: h ? jobPlace(h) : HUBS.map(jobPlace),
    ...(r.salary ? { baseSalary: { "@type": "MonetaryAmount", currency: "AED", value: { "@type": "QuantitativeValue", minValue: r.salary.min, maxValue: r.salary.max, unitText: r.salary.per } } } : {}),
    directApply: true,
    url: `${SITE}${path}`,
  };
  const sameTeam = ROLES.filter((x) => x.team === r.team && x.slug !== r.slug).slice(0, 4);
  return (
    <MarketplaceProvider listings={[]}>
      <JsonLd data={[breadcrumbLd(crumbs), job]} />
      <Header />
      <main className="pb-16" data-track-section={`careers_${r.slug}`}>
        <section className="mx-auto grid max-w-[1240px] grid-cols-1 gap-8 px-4 pt-6 md:px-8 md:pt-10 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-12">
          <div>
            <nav className="flex flex-wrap items-center gap-1.5 text-[13px] text-muted" aria-label="Breadcrumb">
              {crumbs.map(([name, href], i) => (
                <span key={href} className="flex items-center gap-1.5">
                  {i > 0 && <Icon name="chevron-right" size={12} />}
                  {i < crumbs.length - 1 ? <Link href={href} className="hover:text-ink">{name}</Link> : <span className="text-ink">{name}</span>}
                </span>
              ))}
            </nav>
            <p className="eyebrow mt-5">{TEAM_LABEL[r.team]} · We&apos;re hiring</p>
            <h1 className="font-display mt-2 text-[34px] leading-[1.04] md:text-[52px]">{r.title} in {where}</h1>
            <p className="mt-4 text-[16px] leading-relaxed text-ink-2 md:text-[17.5px]">{r.summary}</p>
            {h && <p className="mt-3 text-[14.5px] text-muted">Covering {h.covers}.</p>}
            <div className="relative mt-6 aspect-[16/9] overflow-hidden rounded-[24px] bg-surface">
              <Image src={r.photo} alt={r.title} fill priority sizes="(max-width: 1024px) 100vw, 60vw" className="object-cover" />
            </div>

            <div className="mt-10 grid gap-8 md:grid-cols-2">
              {([["What you'll do", r.youWill], ["What you bring", r.youHave]] as [string, string[]][]).map(([t, xs]) => (
                <div key={t}>
                  <h2 className="font-display text-[24px] md:text-[28px]">{t}</h2>
                  <ul className="mt-4 space-y-3">
                    {xs.map((x) => (
                      <li key={x} className="flex items-start gap-3 text-[15px] text-ink-2">
                        <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-lime text-brand-deep"><Icon name="check" size={12} /></span>
                        {x}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div className="mt-8 rounded-[20px] bg-brand-deep p-5 text-white">
              <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#8fe3bd]">Pay</p>
              <p className="mt-1 text-[15.5px]">{r.salary ? `AED ${r.salary.min.toLocaleString("en-US")} to ${r.salary.max.toLocaleString("en-US")} a ${r.salary.per.toLowerCase()}. ` : ""}{r.pay}</p>
              <p className="mt-2 text-[13px] text-white/70">{r.employment.map((e) => ({ FULL_TIME: "Full-time", PART_TIME: "Part-time", CONTRACTOR: "Freelance / partner" })[e]).join(" · ")}</p>
            </div>
          </div>
          <div className="lg:sticky lg:top-24 lg:self-start">
            <CareersApply roles={ROLES.map(({ slug, title }) => ({ slug, title }))} role={r.slug} hub={h?.slug} hubs={HUBS.map(({ slug, name }) => ({ slug, name }))} line={line} waText={applyText(r, h)} />
          </div>
        </section>


        <section className="mx-auto mt-14 max-w-[1240px] px-4 md:px-8">
          <h2 className="font-display text-[24px] md:text-[30px]">{r.title} openings by area</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {HUBS.map((x) => (
              <Link key={x.slug} href={`/careers/${r.slug}/${x.slug}`} className={`inline-flex h-10 items-center rounded-full border px-4 text-[14px] font-medium ${h?.slug === x.slug ? "border-brand bg-brand text-white" : "border-line bg-white hover:border-brand"}`}>
                {x.name}
              </Link>
            ))}
          </div>
          {sameTeam.length > 0 && (
            <>
              <h2 className="font-display mt-10 text-[24px] md:text-[30px]">More {TEAM_LABEL[r.team].toLowerCase()} roles</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {sameTeam.map((x) => (
                  <Link key={x.slug} href={`/careers/${x.slug}${h ? `/${h.slug}` : ""}`} className="rounded-[18px] border border-line bg-white p-4 hover:border-brand">
                    <span className="block text-[15.5px] font-semibold">{x.title}</span>
                    <span className="mt-1 block text-[13px] text-muted">{x.hint}</span>
                  </Link>
                ))}
              </div>
            </>
          )}
        </section>
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
