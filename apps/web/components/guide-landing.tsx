import Link from "next/link";
import type { Listing } from "@stayshay/core/src/client.ts";
import { Header } from "./header";
import { Footer } from "./sections";
import { MarketplaceProvider } from "./marketplace";
import { JsonLd } from "./json-ld";
import { Blocks, Faq } from "./seo-blocks";
import { HomesList } from "./homes-list";
import { AskDrawer } from "./ask-drawer";
import { FamilyForm } from "./family-form";
import { Icon } from "./ui";
import { slim } from "@/lib/store";
import { homesFor } from "@/lib/guide-homes";
import { GUIDE_BY_PATH, type Guide } from "@/lib/guides";
import { SITE, breadcrumbLd, faqLd } from "@/lib/seo";

const label = (path: string) => GUIDE_BY_PATH.get(path)?.h1 ?? (path.startsWith("/blog/") ? "Guide: " + path.slice(6).replace(/-/g, " ") : path.replace(/^\//, "").replace(/[-/]/g, " "));

/**
 * Family, moving and neighbourhood pages. Order: title and count, filters, homes, one help strip, then the guide.
 * The guide keeps every word it had (search engines and serious readers use it); it just no longer stands before the homes.
 */
export function GuideLanding({ g, all, crumbs, children }: { g: Guide; all: Listing[]; crumbs: [string, string][]; children?: React.ReactNode }) {
  const { groups, exact } = homesFor(g, all);
  const shown = groups.map((x) => ({ ...x, homes: slim(x.homes) }));
  const total = shown.reduce((n, x) => n + x.homes.length, 0);
  const status = exact ? `${exact} live now` : total ? "None live today. These are the closest homes." : "None live today. Tell us what you need and we'll look.";
  const service = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: g.h1,
    serviceType: "Home finding for families and people relocating",
    description: g.description,
    url: `${SITE}${g.path}`,
    provider: { "@id": `${SITE}/#org` },
    areaServed: { "@type": "City", name: "Dubai" },
    offers: { "@type": "Offer", price: 0, priceCurrency: "AED", description: "Free for families and renters" },
  };
  return (
    <MarketplaceProvider listings={shown.flatMap((x) => x.homes)}>
      <JsonLd data={[breadcrumbLd(crumbs), service, ...(g.faq.length ? [faqLd(g.faq)] : [])]} />
      <Header />
      <main className="mx-auto max-w-[1240px] px-4 pb-14 md:px-8">
        <nav className="hidden flex-wrap items-center gap-1.5 pt-6 text-[13px] text-ink-2 md:flex" aria-label="Breadcrumb">
          {crumbs.map(([name, href], i) => (
            <span key={href} className="flex items-center gap-1.5">
              {i > 0 && <Icon name="chevron-right" size={12} />}
              {i < crumbs.length - 1 ? <Link href={href} className="hover:text-ink">{name}</Link> : <span className="text-ink">{name}</span>}
            </span>
          ))}
        </nav>
        <h1 className="font-display pt-4 text-[26px] leading-[1.12] text-ink md:pt-3 md:text-[40px]">{g.h1}</h1>
        <p className="mb-3 mt-1 text-[15px] text-ink-2 md:mb-5">{status}</p>

        {total > 0 && <HomesList groups={shown} />}

        <div className="mt-10">
          <AskDrawer hash="request" title="Didn’t find the right home?" line="Tell us your area, budget and move-in date. We’ll send homes that fit on WhatsApp.">
            <FamilyForm id="request-form" home={g.form.home} area={g.form.area} metro={g.form.metro} from={g.form.from} heading={g.form.heading} />
          </AskDrawer>
        </div>

        <article className="doc mt-12 max-w-[760px]">
          <p className="text-[17px] leading-relaxed text-ink">{g.answer}</p>
          <Blocks blocks={g.blocks} listings={all} />
          {children}
          <p>
            <Link href="/tools/move-in-cost">Work out how much cash you need on day one</Link>: deposit, agency fee, Ejari and DEWA for any rent.
          </p>
        </article>
        <div className="max-w-[760px]">
          <Faq faq={g.faq} />
        </div>
        <section className="mt-12">
          <h2 className="text-[18px] font-bold">Related</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {g.related.map((p) => (
              <Link key={p} href={p} className="inline-flex min-h-11 items-center rounded-full border border-line px-4 py-2 text-[14px] first-letter:uppercase hover:border-brand">
                {label(p)}
              </Link>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
