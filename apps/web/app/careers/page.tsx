import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Header } from "@/components/header";
import { Footer } from "@/components/sections";
import { MarketplaceProvider } from "@/components/marketplace";
import { JsonLd } from "@/components/json-ld";
import { CareersApply } from "@/components/careers-apply";
import { ExplainerVideo } from "@/components/explainer-video";
import { Faq } from "@/components/seo-blocks";
import { HUBS, ROLES, TEAM_LABEL, type Team } from "@/lib/careers";
import { SITE, breadcrumbLd, faqLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Careers at Stayshay: real estate agents, stylists, therapists, technicians and drivers in Dubai",
  description: "Stayshay is hiring leasing agents with a strong landlord network, property consultants, hair stylists, nail technicians, massage and spa therapists, makeup artists, physios, technicians and chauffeurs across Dubai and Sharjah.",
  alternates: { canonical: "/careers" },
};

const FAQ: [string, string][] = [
  ["Do I need a CV to apply?", "No. Fill in the short form or send a WhatsApp message. We call you, and ask for a CV or portfolio after that."],
  ["Is it full-time or freelance?", "Both. Agents usually work on commission, beauty and wellness professionals per booking, and technicians and drivers per job or monthly. The page for each role says which."],
  ["I'm a real estate agent with my own landlords. Can I join?", "Yes, that is exactly who we want. Bring your portfolio of units: we publish them on Stayshay and send you renters who are ready to move."],
];

const TEAMS: Team[] = ["homes", "care", "services", "rides"];

export default function Page() {
  const crumbs: [string, string][] = [["Home", "/"], ["Careers", "/careers"]];
  return (
    <MarketplaceProvider listings={[]}>
      <JsonLd data={[breadcrumbLd(crumbs), faqLd(FAQ), { "@context": "https://schema.org", "@type": "ItemList", name: "Stayshay careers", itemListElement: ROLES.map((r, i) => ({ "@type": "ListItem", position: i + 1, name: r.title, url: `${SITE}/careers/${r.slug}` })) }]} />
      <Header />
      <main className="pb-16" data-track-section="careers_index">
        <section className="mx-auto grid max-w-[1240px] grid-cols-1 gap-8 px-4 pt-10 md:px-8 md:pt-16 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-12">
          <div>
            <p className="eyebrow">Careers</p>
            <h1 className="font-display mt-2 text-[38px] leading-[1.03] md:text-[60px]">Grow with Stayshay.</h1>
            <p className="mt-4 max-w-[620px] text-[16.5px] text-muted">We bring renters, buyers and bookings every day. We&apos;re looking for leasing agents with a strong landlord network, beauty and wellness professionals, technicians and drivers who reply fast and do great work.</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {HUBS.map((h) => (
                <span key={h.slug} className="inline-flex h-9 items-center rounded-full bg-surface px-3.5 text-[13.5px] text-ink-2">{h.name}</span>
              ))}
            </div>
          </div>
          <CareersApply roles={ROLES.map(({ slug, title }) => ({ slug, title }))} hubs={HUBS.map(({ slug, name }) => ({ slug, name }))} line="home" waText="Hi Stayshay, I'd like to join the team. Role: … Experience: … Areas: …" />
        </section>

        {TEAMS.map((t) => (
          <section key={t} className="mx-auto max-w-[1240px] px-4 pt-14 md:px-8">
            <h2 className="font-display text-[28px] md:text-[40px]">{TEAM_LABEL[t]}</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {ROLES.filter((r) => r.team === t).map((r) => (
                <Link key={r.slug} href={`/careers/${r.slug}`} className="group relative flex min-h-[240px] flex-col justify-end overflow-hidden rounded-[24px] bg-brand-deep text-white">
                  <Image src={r.photo} alt="" fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition duration-700 group-hover:scale-105" />
                  <span className="absolute inset-0 bg-[linear-gradient(180deg,rgb(6_25_15/0)_25%,rgb(6_25_15/0.92)_100%)]" />
                  <span className="absolute right-4 top-4 grid size-10 place-items-center rounded-full bg-white text-brand transition group-hover:rotate-45">
                    <ArrowUpRight className="size-5" />
                  </span>
                  <span className="relative p-5">
                    <span className="font-display block text-[21px] leading-tight">{r.title}</span>
                    <span className="mt-1 block text-[13px] text-white/80">{r.hint}</span>
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ))}

        <ExplainerVideo keys={["careers"]} title="What it's like to work with Stayshay" className="pt-16" />

        <div className="mx-auto max-w-[820px] px-4 pt-14 md:px-8">
          <Faq faq={FAQ} />
        </div>
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
