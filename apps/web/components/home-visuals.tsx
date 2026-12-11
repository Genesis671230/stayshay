"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AREA_BY_SLUG, PHOTOS, TYPE_LABEL, TYPE_SLUG, coverFor, median, type Listing, type ListingType } from "@stayshay/core/src/client.ts";
import { aed } from "./ui";
import AREA_PHOTOS from "@/lib/area-photos.json";
import { useMarketplace } from "./marketplace";

/**
 * Homepage sections: illustrated service banners (3D clay art in the Stayshay palette, made in Gemini),
 * then ways to live and neighbourhoods with real photos. Every number is live; copy is ours.
 */

const live = (all: Listing[]) => all.filter((l) => (l.status ?? "live") === "live");
const minPrice = (ls: Listing[]) => (ls.length ? Math.min(...ls.map((l) => l.priceAed)) : null);

/* ---------- Service banners ---------- */

export function ServiceBanners() {
  return (
    <section className="mx-auto max-w-[1240px] px-4 pt-14 md:px-8 md:pt-20">
      <Link href="/tools/fair-rent" className="banner group relative block overflow-hidden rounded-[26px] bg-[#f3f0e7] ring-1 ring-brand/10">
        <div className="relative grid min-h-[200px] grid-cols-1 items-center md:grid-cols-[1fr_1.1fr]">
          <div className="relative h-[180px] md:absolute md:inset-y-0 md:left-0 md:h-auto md:w-[46%]">
            <Image src="/visuals/rentcheck.webp" alt="" fill sizes="(min-width:768px) 46vw, 100vw" className="no-reveal object-cover object-left transition-transform duration-700 group-hover:scale-[1.03]" />
          </div>
          <div className="relative p-6 md:col-start-2 md:p-8 md:pr-10">
            <p className="eyebrow">Free rent check</p>
            <h3 className="font-display mt-2 text-[26px] leading-[1.1] md:text-[34px]">Is that rent fair? Know in ten seconds.</h3>
            <p className="mt-2 max-w-[460px] text-[14.5px] leading-relaxed text-ink-2">Type the area and the price you were quoted. We compare it with live rooms, bed spaces and studios nearby and tell you if it’s a good deal.</p>
            <span className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-brand px-5 text-[14px] font-semibold text-white">
              Check a rent <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </div>
        </div>
      </Link>

      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        {[
          {
            href: "/services/pick-and-drop",
            art: "/visuals/pickdrop.webp",
            eyebrow: "Monthly pick & drop",
            title: "Landing in Dubai? We’ll pick you up.",
            line: "Airport pick-up straight to your room, rides to viewings, and monthly office pick and drop.",
            cta: "Book a pick-up",
          },
          {
            href: "/services",
            art: "/visuals/maintenance.webp",
            eyebrow: "Home maintenance",
            title: "AC, plumbing, cleaning. Sorted on WhatsApp.",
            line: "Send a photo of the job and get a quote and a time, often the same day.",
            cta: "Get it fixed",
          },
        ].map((b) => (
          <Link key={b.href} href={b.href} className="banner group relative block min-h-[250px] overflow-hidden rounded-[26px] bg-[#f3f0e7] ring-1 ring-brand/10">
            <Image src={b.art} alt="" fill sizes="(min-width:768px) 50vw, 100vw" className="no-reveal object-cover object-right transition-transform duration-700 group-hover:scale-[1.04]" />
            <div className="absolute inset-y-0 left-0 w-[70%] bg-[linear-gradient(90deg,#f3f0e7_45%,transparent)]" />
            <div className="relative flex h-full max-w-[62%] flex-col p-6 md:p-7">
              <p className="eyebrow">{b.eyebrow}</p>
              <h3 className="font-display mt-2 text-[23px] leading-[1.12] md:text-[27px]">{b.title}</h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-ink-2">{b.line}</p>
              <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-[14px] font-semibold text-brand">
                {b.cta} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </span>
            </div>
          </Link>
        ))}
      </div>

      <Link href="/search" className="banner group relative mt-4 flex min-h-[190px] items-center overflow-hidden rounded-[26px] bg-brand-deep text-white">
        <Image src="/photos/furnished-studio.jpg" alt="" fill sizes="100vw" className="object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,#0b2a1f_40%,rgb(11_42_31/0.55)_65%,rgb(11_42_31/0.2))]" />
        <div className="relative flex flex-col gap-4 p-6 md:flex-row md:items-center md:gap-10 md:p-8">
          <div>
            <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-[#6ee7b7]">Video tours</p>
            <h3 className="font-display mt-1.5 text-[24px] leading-tight md:text-[30px]">Walk through the room before you go.</h3>
            <p className="mt-1 text-[14px] text-white/75">Owners now add short video tours. Look for the Video tour badge.</p>
          </div>
          <span className="inline-flex h-11 w-fit shrink-0 items-center gap-2 rounded-full bg-[linear-gradient(135deg,#a7f3cf,#6ee7b7)] px-5 text-[14px] font-bold text-brand-deep">
            Browse places <ArrowRight className="size-4" />
          </span>
        </div>
      </Link>
    </section>
  );
}

/* ---------- Ways to live ---------- */

const CATS: { key: string; art: string; title: string; line: string; type?: ListingType; href: string; filter?: (l: Listing) => boolean }[] = [
  { key: "bed", art: PHOTOS.categories.bed_space, title: "Bed spaces", line: "Your own bed in a shared room. The cheapest way into a good area.", type: "bed_space", href: `/rent/${TYPE_SLUG.bed_space}` },
  { key: "partition", art: PHOTOS.categories.partition, title: "Partitions", line: "A private nook with a door or curtain, at a shared price.", type: "partition", href: `/rent/${TYPE_SLUG.partition}` },
  { key: "room", art: PHOTOS.categories.room, title: "Private rooms", line: "Your own room in a shared flat. Kitchen and living room included.", type: "room", href: `/rent/${TYPE_SLUG.room}` },
  { key: "studio", art: PHOTOS.categories.studio, title: "Studios", line: "The whole place to yourself, furnished and monthly.", type: "studio", href: `/rent/${TYPE_SLUG.studio}` },
  { key: "furnished", art: "/photos/furnished-living.jpg", title: "Furnished monthly", line: "Bring a suitcase. Bed, kitchen and Wi-Fi are ready.", href: "/blog/furnished-apartment-dubai-monthly", filter: (l) => l.furnished },
  { key: "family", art: "/photos/couples.jpg", title: "Family homes", line: "Apartments with room for kids, near schools and parks.", href: "/family" },
];

export function CategoryTiles() {
  const { all } = useMarketplace();
  const L = live(all);
  return (
    <section className="mx-auto max-w-[1240px] px-4 pt-16 md:px-8 md:pt-24">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Ways to live</p>
          <h2 className="font-display mt-2 text-[32px] leading-[1.08] md:text-[44px]">How do you want to live?</h2>
        </div>
        <Link href="/search" className="hidden h-10 items-center gap-1.5 rounded-full border border-line px-4 text-[14px] font-semibold text-brand hover:border-brand md:inline-flex">
          All places <ArrowRight className="size-4" />
        </Link>
      </div>
      <div data-stagger className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-6">
        {CATS.map((c) => {
          const ls = c.type ? L.filter((l) => l.type === c.type) : c.filter ? L.filter(c.filter) : [];
          const p = minPrice(ls);
          return (
            <Link key={c.key} href={c.href} className="cat-tile group flex flex-col overflow-hidden rounded-[24px] bg-white ring-1 ring-brand/10 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_50px_-24px_rgb(18_61_46/0.45)] hover:ring-brand/25">
              <span className="relative aspect-[4/5] bg-surface">
                <Image src={c.art || (c.type && coverFor(L, c.type)) || ""} alt="" fill sizes="(min-width:1024px) 16vw, (min-width:768px) 30vw, 48vw" className="no-reveal object-cover transition-transform duration-700 group-hover:scale-[1.06]" />
              </span>
              <span className="flex flex-1 flex-col bg-white p-3.5">
                <span className="text-[15.5px] font-bold tracking-[-0.01em] text-ink">{c.title}</span>
                <span className="mt-1 line-clamp-2 text-[12.5px] leading-snug text-muted">{c.line}</span>
                <span className="mt-auto flex items-center justify-between pt-3 text-[12.5px]">
                  <span className="font-figure font-semibold text-brand">{p ? `from ${aed(p)}` : ls.length ? `${ls.length} places` : "Ask Shay"}</span>
                  <span className="grid size-7 place-items-center rounded-full bg-mint text-brand transition-colors group-hover:bg-brand group-hover:text-white">
                    <ArrowRight className="size-3.5" />
                  </span>
                </span>
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

/* ---------- Neighbourhoods ---------- */

const AREA_ART: Record<string, { line: string }> = {
  "al-nahda-dubai": { line: "Green and calm, with a big park, a jogging track and family-friendly towers." },
  deira: { line: "Old Dubai by the Creek: souks, abras and some of the best-value rooms in the city." },
  "bur-dubai": { line: "Heritage lanes, Meena Bazaar and the Red and Green metro lines at BurJuman." },
  "al-karama": { line: "Walkable, full of cheap eats, and right on the Green Line." },
  "al-barsha-1": { line: "Next to Mall of the Emirates, with the Red Line and Sheikh Zayed Road close by." },
  "international-city": { line: "The budget favourite: themed clusters, bigger flats and lower rents." },
  "al-barsha-heights": { line: "Glass towers, offices next door and the Red Line a short walk away." },
  "al-satwa": { line: "Central and lively: tailors, cafés and a short hop to Jumeirah and Downtown." },
};

export function AreaTiles() {
  const { all } = useMarketplace();
  const L = live(all);
  const slugs = Object.keys(AREA_ART)
    .filter((s) => L.some((l) => l.areaSlug === s))
    .sort((a, b) => L.filter((l) => l.areaSlug === b).length - L.filter((l) => l.areaSlug === a).length);
  if (!slugs.length) return null;
  return (
    <section className="mx-auto max-w-[1240px] px-4 pt-16 md:px-8 md:pt-24">
      <p className="eyebrow">Popular neighbourhoods</p>
      <h2 className="font-display mt-2 text-[32px] leading-[1.08] md:text-[44px]">Neighbourhoods with the most places right now</h2>
      <div data-stagger className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {slugs.map((slug) => {
          const a = AREA_BY_SLUG.get(slug);
          const ls = L.filter((l) => l.areaSlug === slug);
          const types = [...new Set(ls.map((l) => l.type))].filter((t) => t !== "roommate").slice(0, 3);
          const m = median(ls.map((l) => l.priceAed));
          const p = minPrice(ls);
          const credit = (AREA_PHOTOS as Record<string, { src: string; artist: string; license: string }>)[slug];
          const photo = credit?.src ?? ls.find((l) => l.photos.length)?.photos[0] ?? PHOTOS.hero[0];
          return (
            <Link key={slug} href={`/areas/${slug}`} className="group flex flex-col overflow-hidden rounded-[24px] bg-white ring-1 ring-brand/10 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_50px_-24px_rgb(18_61_46/0.45)]">
              <span className="relative aspect-[4/3] bg-surface">
                <Image src={photo} alt={a?.name ?? slug} fill sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw" className="no-reveal object-cover transition-transform duration-700 group-hover:scale-[1.05]" />
                <span className="font-figure absolute left-3 top-3 rounded-full bg-white px-2.5 py-1 text-[11.5px] font-bold text-brand shadow-sm">{ls.length} places</span>
                {credit && <span className="absolute bottom-1.5 right-2 max-w-[90%] truncate text-[9.5px] text-white/85 [text-shadow:0_1px_2px_rgb(0_0_0/0.6)]">Photo: {credit.artist} · {credit.license}</span>}
              </span>
              <span className="flex flex-1 flex-col p-4">
                <span className="text-[17px] font-bold tracking-[-0.01em] text-ink">{a?.name ?? slug}</span>
                <span className="mt-1 text-[13px] leading-snug text-muted">{AREA_ART[slug].line}</span>
                <span className="mt-2 text-[12px] text-ink-2">{types.map((t) => TYPE_LABEL[t]).join(" · ")}</span>
                <span className="mt-auto flex items-baseline justify-between gap-2 border-t border-line pt-3 mt-3 text-[13px]">
                  <span className="font-figure font-bold text-brand">{p ? `from ${aed(p)}` : ""}</span>
                  {m ? <span className="font-figure text-[12px] text-muted">typically {aed(m)}</span> : null}
                </span>
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
