"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { trackClick } from "./track";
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

/** Search lives in the navbar (Airbnb style); the hero says who we are for and proves it with live numbers. */
export function Hero({ film, stats }: { film?: { src: string; poster: string; length?: string }; stats?: { live: number; studioFrom: number } }) {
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

        <div className="relative mx-auto max-w-[1240px] px-5 pb-6 pt-7 md:px-10 md:pb-10 md:pt-12">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[minmax(0,1fr)_430px] lg:gap-12">
            <div className="hero-rise min-w-0">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[12px] font-semibold text-white backdrop-blur md:px-3.5 md:py-1.5 md:text-[12.5px]">
                <span className="size-1.5 rounded-full bg-[#6ee7b7]" /> Studios · 1BHKs · Family homes · Monthly
              </span>
              <h1 className="font-display mt-5 text-[34px] leading-[1.04] tracking-[-0.01em] text-white sm:text-[50px] md:mt-6 lg:text-[50px] xl:text-[56px]">
                Your own place in Dubai.
                <br />
                <span className="text-[#bfeed6]">Space for the whole family.</span>
              </h1>
              <p className="mt-4 text-[17px] font-bold leading-snug text-white md:mt-6 md:text-[21px]">Studios, 1BHKs and family apartments, rented by the month.</p>
              <p className="mt-2 max-w-[540px] text-[15px] leading-relaxed text-white/80 md:text-[17px]">
                Real photos and the rent upfront on every home.<span className="hidden sm:inline"> Tell us who&rsquo;s moving and your budget, and our team sends you homes that fit, on WhatsApp.</span>
              </p>

              {stats && (
                <ul className="mt-5 flex flex-wrap gap-1.5 text-[12.5px] font-semibold md:gap-2 text-white md:mt-6 md:text-[13.5px]">
                  {[
                    `${stats.live} homes live now`,
                    stats.studioFrom ? `Studios from AED ${stats.studioFrom.toLocaleString("en-US")} a month` : null,
                    "0% agent commission",
                  ]
                    .filter(Boolean)
                    .map((c) => (
                      <li key={c} className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 ring-1 ring-white/15 backdrop-blur">
                        <svg viewBox="0 0 24 24" className="size-3.5 text-[#6ee7b7]" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden>
                          <path d="M5 12.5l4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        {c}
                      </li>
                    ))}
                </ul>
              )}

              <div className="mt-7 flex flex-wrap items-center gap-3 md:mt-8">
                <Link href="/rent/studios" onClick={() => trackClick("hero", "studios")} className="inline-flex h-[52px] items-center gap-2 rounded-full bg-white px-6 text-[15.5px] font-bold text-brand-deep shadow-[0_14px_34px_rgb(0_0_0/0.25)] transition hover:-translate-y-0.5">
                  See studios &amp; 1BHKs <span aria-hidden>→</span>
                </Link>
                <Link href="/family" onClick={() => trackClick("hero", "family")} className="inline-flex h-[52px] items-center gap-2 rounded-full bg-white/10 px-6 text-[15.5px] font-bold text-white ring-1 ring-white/30 backdrop-blur transition hover:bg-white/20">
                  Family 2–3BHK
                </Link>
              </div>
              {film && <HeroFilm {...film} />}
            </div>

            <ShaySearchDemo className="w-full" />
          </div>
          <HeroQuickRow />
        </div>
      </div>
    </section>
  );
}
