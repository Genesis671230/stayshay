import type { Metadata } from "next";
import Link from "next/link";
import { AREA_BY_SLUG, TYPE_LABEL, type ListingType, type Wanted } from "@stayshay/core";
import { Header } from "@/components/header";
import { Footer } from "@/components/sections";
import { MarketplaceProvider } from "@/components/marketplace";
import { Icon, aed } from "@/components/ui";
import { RentersBoard } from "@/components/renters-board";
import { publicBoard } from "@/lib/board";
import { countLooking, getWanted } from "@/lib/wanted";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Renters looking for a room, partition or studio now",
  description: "Real requests from renters in Dubai and the UAE: the area, budget and move-in date they want. Have a place that fits? List it free and we tell them.",
  openGraph: { images: ["/photos/room.jpg"] },
  alternates: { canonical: "/wanted" },
};

const WHO: Record<Wanted["household"], string> = { male: "For a man", female: "For a lady", couple: "For a couple", any: "Open to any setup" };
const MONTH = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "Asia/Dubai" });

export default async function WantedPage({ searchParams }: { searchParams: Promise<{ area?: string }> }) {
  const { area: picked } = await searchParams;
  const [all, looking, board] = await Promise.all([getWanted(), countLooking(), publicBoard()]);
  const count = new Map<string, number>();
  for (const w of all) for (const a of w.areaSlugs) if (AREA_BY_SLUG.has(a)) count.set(a, (count.get(a) ?? 0) + 1);
  const areas = [...count].sort((a, b) => b[1] - a[1]).slice(0, 14);
  const area = picked ? AREA_BY_SLUG.get(picked) : undefined;
  const here = area ? all.filter((w) => w.areaSlugs.includes(area.slug)) : [];
  const show = (here.length ? here : all).slice(0, 40);
  const today = new Date().toISOString().slice(0, 10);
  const chip = "inline-flex h-11 shrink-0 items-center rounded-full border px-4 text-[15px] font-semibold";

  return (
    <MarketplaceProvider>
      <Header />
      <main className="mx-auto max-w-[1240px] px-5 pb-16 pt-6 md:px-8 md:pt-12" data-track-section="wanted">
        <h1 className="max-w-[760px] text-[32px] font-bold leading-[1.1] tracking-[-0.03em] text-ink md:text-[48px]">{here.length ? `Renters looking in ${area!.name}` : "Renters looking for a home now"}</h1>
        <p className="mt-3 max-w-[640px] text-[16px] leading-snug text-ink-2 md:text-[18px]">
          {here.length ? `${here.length} asked us for a home here` : `${looking} people asked us for a home`} in the last 30 days. If yours fits, list it free and we tell them about it.
        </p>
        {area && !here.length && <p className="mt-3 text-[16px] text-ink">Nobody has named {area.name} this month. These renters are looking elsewhere.</p>}
        <nav aria-label="Areas" className="-mx-5 mt-6 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0">
          <Link href="/wanted" className={`${chip} ${here.length ? "border-line text-ink" : "border-brand bg-brand text-white"}`}>All areas</Link>
          {areas.map(([slug, n]) => (
            <Link key={slug} href={`/wanted?area=${slug}`} rel="nofollow" className={`${chip} ${here.length && area?.slug === slug ? "border-brand bg-brand text-white" : "border-line text-ink"}`}>{AREA_BY_SLUG.get(slug)!.name} <span className="ml-1.5 font-normal">{n}</span></Link>
          ))}
        </nav>
        <RentersBoard key={area?.slug ?? "all"} posts={area ? board.filter((p) => p.areaSlug === area.slug) : board} area={area?.slug} />
        <h2 className="mt-10 text-[24px] font-bold tracking-[-0.02em] text-ink">What renters asked us for</h2>
        <ul className="mt-4 grid gap-3 md:grid-cols-2 md:gap-4 lg:grid-cols-3">
          {show.map((w, i) => {
            const names = w.areaSlugs.map((a) => AREA_BY_SLUG.get(a)?.name).filter(Boolean) as string[];
            const go = here.length ? area!.slug : w.areaSlugs.find((a) => AREA_BY_SLUG.has(a))!;
            return (
              <li key={i} className="flex flex-col rounded-[16px] border border-line bg-white p-5">
                <h2 className="text-[18px] font-bold leading-snug text-ink">{w.types.map((t: ListingType, j) => (j ? TYPE_LABEL[t].toLowerCase() : TYPE_LABEL[t])).join(" or ")}</h2>
                <p className="mt-1 flex items-start gap-1.5 text-[15px] text-ink-2"><Icon name="pin" size={16} className="mt-0.5 shrink-0" /> {names.slice(0, 3).join(", ")}{names.length > 3 ? ` and ${names.length - 3} more` : ""}</p>
                <p className="mt-3 text-[20px] font-extrabold text-ink">Up to {aed(w.budget)}<span className="text-[15px] font-normal text-ink-2"> a month</span></p>
                <p className="mt-1 text-[15px] text-ink-2">{WHO[w.household]}, {w.moveIn <= today ? "ready to move" : `from ${MONTH(w.moveIn)}`}</p>
                <div className="mt-4 flex items-center justify-between gap-3">
                  <span className="text-[14px] text-ink-2">Asked {MONTH(w.askedAt)}</span>
                  <Link href={`/list?for=home&type=${w.types[0]}&area=${go}`} rel="nofollow" className="inline-flex h-11 items-center rounded-[12px] bg-brand px-5 text-[15px] font-bold text-white">I have this</Link>
                </div>
              </li>
            );
          })}
        </ul>
        <section className="mt-10 rounded-[22px] bg-mint p-6 md:flex md:items-center md:justify-between md:gap-8 md:p-8">
          <div>
            <h2 className="text-[22px] font-bold text-ink">Have a different place?</h2>
            <p className="mt-1 text-[16px] text-ink-2">List it free. Paste your Facebook or WhatsApp ad, add photos, and we check it before it goes live.</p>
          </div>
          <Link href="/list?for=home" className="mt-4 inline-flex h-[52px] shrink-0 items-center rounded-[14px] bg-brand px-7 text-[16px] font-bold text-white md:mt-0">List your place</Link>
        </section>
        <p className="mt-6 text-[14px] text-ink-2">We never show a renter&rsquo;s number or full name. Looking for a home yourself? <Link href="/search" className="font-semibold text-ink underline underline-offset-4">See homes</Link></p>
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}
