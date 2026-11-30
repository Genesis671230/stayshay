"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AREA_BY_SLUG, TYPE_LABEL, TYPE_SLUG, type ListingType } from "@stayshay/core/src/client.ts";
import { SearchBar } from "./search-bar";
import { QuickAsk } from "./quick-ask";
import { aed } from "./ui";
import { useMarketplace } from "./marketplace";
import { openShay } from "./shay-chat";
import { Shay } from "./shay";

/**
 * Hero: warm cream stage with a 3D cut-away Stayshay building (one floor per way to live), live "from" prices
 * pinned to each floor, and the search right under the headline. Solid cards, no glass.
 */
const HERO_ART = "/visuals/hero.webp";
const OWNER_TYPES: ListingType[] = ["bed_space", "partition", "room", "studio"];

export function Hero() {
  const router = useRouter();
  const { all: LISTINGS } = useMarketplace();
  const [mode, setMode] = useState<"rent" | "list">("rent");
  const [ownerType, setOwnerType] = useState<ListingType>("bed_space");
  const live = LISTINGS.filter((l) => (l.status ?? "live") === "live");
  const from = (t?: ListingType) => {
    const p = live.filter((l) => !t || l.type === t).map((l) => l.priceAed);
    return p.length ? Math.min(...p) : null;
  };
  const popular = [...new Set(live.map((l) => l.areaSlug))]
    .map((s) => ({ s, n: live.filter((l) => l.areaSlug === s).length }))
    .sort((a, b) => b.n - a.n)
    .slice(0, 5)
    .map((x) => x.s);
  const areas = new Set(live.map((l) => l.areaSlug)).size;

  // Floor tags, top to bottom of the illustration: bunk room, private room, studio.
  const tags: { t: ListingType; pos: string; delay: string }[] = [
    { t: "bed_space", pos: "left-[38%] top-[25%]", delay: "0s" },
    { t: "room", pos: "left-[83%] top-[45%]", delay: ".8s" },
    { t: "studio", pos: "left-[36%] top-[58%]", delay: "1.6s" },
  ];

  return (
    <section className="hero-stage relative overflow-hidden bg-[#f3f0e7]">
      {/* Illustration: right side on desktop, on top on phones. */}
      <div className="pointer-events-none absolute inset-0 hidden lg:block" aria-hidden>
        <div className="absolute right-[-3%] top-[24px] aspect-[1376/768] w-[68%] max-w-[1100px]">
          <Image src={HERO_ART} alt="" fill priority sizes="68vw" className="no-reveal hero-art object-cover" />
        </div>
        <div className="absolute inset-y-0 left-0 w-[46%] bg-[linear-gradient(90deg,#f3f0e7_55%,transparent)]" />
      </div>

      <div className="relative mx-auto max-w-[1280px] px-5 pb-10 pt-8 md:px-10 lg:min-h-[680px] lg:pb-14 lg:pt-16">
        {/* Phone art */}
        <div className="relative -mx-5 -mt-4 aspect-[16/8] lg:hidden">
          <Image src={HERO_ART} alt="A cut-away Stayshay building with a bed space, a private room and a studio, and movers arriving" fill priority sizes="100vw" className="no-reveal object-cover object-[80%_55%]" />
          <div className="absolute inset-x-0 bottom-0 h-16 bg-[linear-gradient(0deg,#f3f0e7,transparent)]" />
        </div>

        {/* Live floor tags (desktop) */}
        <div className="absolute right-[-3%] top-[24px] hidden aspect-[1376/768] w-[68%] max-w-[1100px] lg:block" aria-hidden>
          {tags.map(({ t, pos, delay }) => {
            const p = from(t);
            if (!p) return null;
            return (
              <Link
                key={t}
                href={`/rent/${TYPE_SLUG[t]}`}
                tabIndex={-1}
                className={`hero-tag pointer-events-auto absolute ${pos} flex whitespace-nowrap items-center gap-2.5 rounded-full bg-white py-1.5 pl-1.5 pr-3.5 shadow-[0_14px_30px_-12px_rgb(18_61_46/0.45),0_0_0_1px_rgb(18_61_46/0.06)] transition-transform hover:scale-105`}
                style={{ animationDelay: delay }}
              >
                <span className="grid size-7 place-items-center rounded-full bg-brand text-[11px] font-bold text-white">{TYPE_LABEL[t].slice(0, 1)}</span>
                <span className="leading-tight">
                  <span className="block text-[11px] font-semibold text-muted">{TYPE_LABEL[t]}</span>
                  <span className="font-figure block text-[13.5px] font-bold text-ink">from {aed(p)}</span>
                </span>
              </Link>
            );
          })}
          <span className="hero-tag absolute left-[24%] top-[86%] flex items-center gap-2 rounded-full bg-brand px-3.5 py-2 text-[12px] font-semibold text-white shadow-[0_14px_30px_-12px_rgb(18_61_46/0.7)]" style={{ animationDelay: "2.4s" }}>
            <span className="size-2 rounded-full bg-[#6ee7b7] shadow-[0_0_0_4px_rgb(110_231_183/0.25)]" /> Movers &amp; pick-up, one message
          </span>
        </div>

        <div className="relative max-w-[640px]">
          <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-[12.5px] font-semibold text-brand shadow-[0_1px_0_rgb(18_61_46/0.06)] ring-1 ring-brand/10">
            <span className="size-1.5 rounded-full bg-fresh" /> {live.length} furnished homes live · {areas} areas
          </span>
          <h1 className="font-display mt-5 text-[42px] leading-[0.98] tracking-[-0.02em] text-ink sm:text-[64px] lg:text-[78px]">
            Pick a floor.
            <br />
            <em>Move in this week.</em>
          </h1>
          <p className="mt-5 max-w-[520px] text-[16px] leading-relaxed text-ink-2 md:text-[18px]">
            Bed spaces, rooms and studios across Dubai{from() ? <> from <span className="font-figure font-semibold text-ink">{aed(from()!)}</span> a month</> : null}. Bills often included, zero commission, and we can pick you up from the airport and move your boxes too.
          </p>

          <div className="mt-7">
            <div className="mb-3 inline-flex rounded-full bg-white p-1 ring-1 ring-brand/10" role="tablist" aria-label="I want to">
              {(
                [
                  ["rent", "Find a place"],
                  ["list", "List your place"],
                ] as const
              ).map(([m, label]) => (
                <button
                  key={m}
                  role="tab"
                  aria-selected={mode === m}
                  onClick={() => setMode(m)}
                  className={`h-9 rounded-full px-5 text-[14px] font-semibold transition-colors ${mode === m ? "bg-brand text-white" : "text-ink-2 hover:text-ink"}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="relative max-w-[1000px]">
          {mode === "rent" ? (
            <div className="hero-search">
              <SearchBar />
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                router.push(`/list?type=${ownerType}`);
              }}
              className="grid grid-cols-1 gap-3 rounded-[22px] bg-white p-3 shadow-[0_24px_60px_-24px_rgb(18_61_46/0.45)] ring-1 ring-brand/10 md:grid-cols-[1fr_auto] md:items-center"
            >
              <div className="flex flex-wrap items-center gap-2 px-2">
                <span className="w-full text-[12.5px] font-semibold text-ink md:w-auto md:pr-2">What are you renting out?</span>
                {OWNER_TYPES.map((t) => (
                  <button
                    type="button"
                    key={t}
                    onClick={() => setOwnerType(t)}
                    aria-pressed={ownerType === t}
                    className={`h-10 rounded-full border px-4 text-[14px] font-medium ${ownerType === t ? "border-brand bg-brand text-white" : "border-line text-ink-2"}`}
                  >
                    {TYPE_LABEL[t]}
                  </button>
                ))}
              </div>
              <button type="submit" className="flex h-12 items-center justify-center gap-2 rounded-[14px] bg-fresh px-6 text-[15px] font-semibold text-white hover:brightness-95">
                List for free
              </button>
            </form>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-2 text-[13px] text-ink-2">
            <span className="mr-1 font-medium">Popular:</span>
            {popular.map((slug) => {
              const a = AREA_BY_SLUG.get(slug);
              return a ? (
                <Link key={slug} href={`/search?area=${slug}`} className="rounded-full bg-white px-3 py-1 font-medium text-ink ring-1 ring-brand/10 transition-colors hover:bg-brand hover:text-white">
                  {a.name}
                </Link>
              ) : null;
            })}
            <button onClick={() => openShay()} className="flex items-center gap-1.5 rounded-full bg-mint px-3 py-1 font-semibold text-brand hover:bg-[#d3f0b9]">
              <Shay size={16} glow={false} /> Ask Shay
            </button>
          </div>

          <dl className="mt-8 grid max-w-[640px] grid-cols-3 gap-3">
            {[
              ["0%", "commission, ever"],
              ["Free", "viewings, see it before you pay"],
              ["1 chat", "room, movers, pick-up"],
            ].map(([v, l]) => (
              <div key={l} className="rounded-[18px] bg-white px-4 py-3 ring-1 ring-brand/10">
                <dt className="font-display text-[26px] leading-none text-brand">{v}</dt>
                <dd className="mt-1 text-[12px] leading-snug text-muted">{l}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative mt-10 max-w-[1000px] pb-2">
          <QuickAsk tone="light" title="Or tell us what you need" />
        </div>
      </div>
    </section>
  );
}
