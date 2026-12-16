"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { TYPE_LABEL, type ListingType } from "@stayshay/core/src/client.ts";
import { SearchBar } from "./search-bar";
import { useMarketplace } from "./marketplace";
import { aed } from "./ui";
import { ShaySearchDemo } from "./shay-search-demo";
import { HeroFilm, HeroQuickRow } from "./hero-extras";

// Full-bleed hero. Set NEXT_PUBLIC_HERO_VIDEO to an mp4 URL to play a muted loop over the photo.
const HERO_IMAGE = "/photos/living.jpg";
/** The background tells the three stories in turn (home, ride, care), each a real photo drifting slowly. */
const SLIDES = [
  { src: HERO_IMAGE, alt: "A bright, elegant furnished living room" },
  { src: "/visuals/gen/studio-marina.webp", alt: "A furnished studio with a view of Dubai Marina" },
  { src: "/visuals/gen/door-pickup.webp", alt: "A driver waiting at the door for a newcomer" },
  { src: "/photos/salon-at-home.jpg", alt: "A manicure at home" },
];
const HERO_VIDEO = process.env.NEXT_PUBLIC_HERO_VIDEO;
const OWNER_TYPES: ListingType[] = ["bed_space", "partition", "room", "studio"];

export function Hero({ saleCount = 0, film }: { saleCount?: number; film?: { src: string; poster: string; length?: string } }) {
  const router = useRouter();
  const { all: LISTINGS } = useMarketplace();
  const [mode, setMode] = useState<"rent" | "buy" | "list">("rent");
  const [buy, setBuy] = useState({ status: "all", beds: "", max: "" });
  const [ownerType, setOwnerType] = useState<ListingType>("bed_space");
  const from = LISTINGS.length ? Math.min(...LISTINGS.map((l) => l.priceAed)) : 0;
  const [slide, setSlide] = useState(0);
  useEffect(() => {
    if (HERO_VIDEO || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => document.visibilityState === "visible" && setSlide((i) => (i + 1) % SLIDES.length), 7000);
    return () => clearInterval(t);
  }, []);

  return (
    <section className="px-2 pt-2 md:px-4 md:pt-3" data-track-section="hero">
      <div className="relative overflow-hidden rounded-[32px] bg-brand-deep">
        {SLIDES.map((sl, i) => (
          <div key={sl.src} className={`hero-slide absolute inset-0 overflow-hidden ${i === slide ? "on" : ""}`} aria-hidden={i !== slide}>
            <Image src={sl.src} alt={sl.alt} fill priority={i === 0} sizes="100vw" className="object-cover" />
          </div>
        ))}
        {HERO_VIDEO && <video className="absolute inset-0 h-full w-full object-cover" src={HERO_VIDEO} autoPlay muted loop playsInline poster={HERO_IMAGE} aria-hidden />}
        {/* Tint: deep on the text side, lighter where the room shows. */}
        <div className="absolute inset-0 bg-[linear-gradient(100deg,rgb(9_44_34/0.9)_0%,rgb(9_44_34/0.72)_45%,rgb(9_44_34/0.35)_100%)]" aria-hidden />

        <div className="relative mx-auto max-w-[1240px] px-5 pb-6 pt-9 md:px-10 md:pb-10 md:pt-16">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[minmax(0,1fr)_430px] lg:gap-12">
            <div className="hero-rise min-w-0">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[12px] font-semibold text-white backdrop-blur md:px-3.5 md:py-1.5 md:text-[12.5px]">
                <span className="size-1.5 rounded-full bg-[#6ee7b7]" /> Furnished monthly living · Dubai &amp; the UAE
              </span>
              <h1 className="font-display mt-5 text-[35px] leading-[1.02] tracking-[-0.01em] text-white sm:text-[58px] md:mt-6 lg:text-[62px] xl:text-[68px]">
                {mode === "buy" ? "Own in Dubai." : "Dubai’s best addresses."}
                <br />
                <span className="text-[#bfeed6]">{mode === "buy" ? "We do the chasing." : "For a share of the rent."}</span>
              </h1>
              <p className="mt-4 text-[17px] font-bold leading-snug text-white md:mt-6 md:text-[21px]">{mode === "buy" ? "Off-plan and ready homes, no fee to Stayshay." : "Skip the commission, not the comfort."}</p>
              <p className="mt-1.5 max-w-[540px] text-[15px] leading-relaxed text-white/80 md:text-[17px]">
                {mode === "buy" ? (
                  <>New launches, payment plans and ready apartments. One message and we get the latest price and availability from the developer for you.</>
                ) : (
                  <>
                    Furnished bed spaces, partitions, rooms and studios from <span className="font-semibold text-white">{aed(from)}</span> a month, bills often included.<span className="hidden sm:inline"> Tell Shay what you need and see real places in seconds.</span>
                  </>
                )}
              </p>

              <div className="mt-7 md:mt-9">
                <div className="mb-3 inline-flex rounded-full bg-white/12 p-1 backdrop-blur" role="tablist" aria-label="I want to">
                  {(
                    [
                      ["rent", "Rent"],
                      ["buy", "Buy"],
                      ["list", "List your place"],
                    ] as const
                  ).map(([m, label]) => (
                    <button
                      key={m}
                      role="tab"
                      aria-selected={mode === m}
                      onClick={() => setMode(m)}
                      className={`relative h-9 rounded-full px-4 text-[13.5px] font-semibold transition-colors md:px-5 md:text-[14px] ${mode === m ? "bg-white text-brand" : "text-white/85 hover:text-white"}`}
                    >
                      {label}
                      {m === "buy" && mode !== "buy" && <span className="absolute -right-1 -top-1.5 rounded-full bg-[#ff5a36] px-1.5 py-px text-[9px] font-extrabold tracking-wide text-white">NEW</span>}
                    </button>
                  ))}
                </div>

                {mode === "rent" ? (
                  <SearchBar />
                ) : mode === "buy" ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const q = new URLSearchParams();
                      if (buy.status !== "all") q.set("status", buy.status);
                      if (buy.beds) q.set("beds", buy.beds);
                      if (buy.max) q.set("max", buy.max);
                      router.push(`/buy${q.size ? `?${q}` : ""}`);
                    }}
                    className="grid grid-cols-1 gap-2 rounded-[22px] bg-white p-2.5 shadow-[0_20px_50px_rgb(0_0_0/0.25)] sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-center"
                  >
                    {(
                      [
                        ["status", "Type", [["all", "Any home"], ["offplan", "Off-plan"], ["ready", "Ready to move"], ["projects", "New projects"]]],
                        ["beds", "Bedrooms", [["", "Any beds"], ["0", "Studio"], ["1", "1 Bed"], ["2", "2 Beds"], ["3", "3 Beds"], ["4", "4+ Beds"]]],
                        ["max", "Budget", [["", "Any budget"], ["750000", "Up to AED 750K"], ["1000000", "Up to AED 1M"], ["1500000", "Up to AED 1.5M"], ["2000000", "Up to AED 2M"], ["3000000", "Up to AED 3M"], ["5000000", "Up to AED 5M"]]],
                      ] as [keyof typeof buy, string, [string, string][]][]
                    ).map(([k, label, opts]) => (
                      <label key={k} className="block rounded-[14px] px-3 py-1.5 hover:bg-surface">
                        <span className="block text-[11.5px] font-semibold text-ink">{label}</span>
                        <select value={buy[k]} onChange={(e) => setBuy({ ...buy, [k]: e.target.value })} className="w-full bg-transparent text-[14.5px] text-ink-2 focus:outline-none">
                          {opts.map(([v, l]) => (
                            <option key={v} value={v}>
                              {l}
                            </option>
                          ))}
                        </select>
                      </label>
                    ))}
                    <button type="submit" className="flex h-12 items-center justify-center gap-2 rounded-[16px] bg-brand px-6 text-[15px] font-semibold text-white hover:brightness-110">
                      {saleCount ? `See ${saleCount} homes` : "See homes"}
                    </button>
                  </form>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      router.push(`/list?type=${ownerType}`);
                    }}
                    className="grid grid-cols-1 gap-3 rounded-[22px] bg-white p-3 shadow-[0_20px_50px_rgb(0_0_0/0.25)] md:grid-cols-[1fr_auto] md:items-center"
                  >
                    <div className="flex flex-wrap items-center gap-2 px-1 md:px-2">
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
                {film && <HeroFilm {...film} />}
              </div>
            </div>

            <ShaySearchDemo className="w-full" />
          </div>
          <HeroQuickRow />
        </div>
      </div>
    </section>
  );
}
