"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { X } from "lucide-react";
import { ListFunnel } from "./list-funnel";
import { SupplierFunnel } from "./supplier-funnel";
import { stayshayWhatsapp } from "@/lib/contact";
import { trackClick } from "./track";
import { Logo } from "./ui";

type For = "home" | "ride" | "care";
const CHOICES: { id: For; name: string; line: string; photo: string }[] = [
  { id: "home", name: "Accommodation", line: "A bed, a room, a studio, a flat or a villa", photo: "/photos/furnished-living.jpg" },
  { id: "ride", name: "Rides", line: "Your car, your fleet or yourself as a driver", photo: "/visuals/film/ride.jpg" },
  { id: "care", name: "Care", line: "Beauty, wellness, nursing and work around the home", photo: "/visuals/film/care.jpg" },
];

/** The first question on /list. The answer lives in the address (?for=ride), so Back works and each one can be linked to. */
export function ListHub({ mine, looking = 0 }: { mine: boolean; looking?: number }) {
  const q = useSearchParams();
  // Older links go straight to homes: ?type=studio from the site, ?area and ?price from Stayshay Manager.
  const picked = (["home", "ride", "care"] as const).find((x) => x === q.get("for")) ?? (q.get("type") || q.get("area") || q.get("price") ? "home" : null);
  const go = (to: For | null) => {
    window.history.pushState(null, "", to ? `/list?for=${to}` : "/list");
    window.scrollTo({ top: 0 });
  };
  if (picked === "home") return <ListFunnel onExit={() => go(null)} />;
  if (picked) return <SupplierFunnel key={picked} kind={picked} onExit={() => go(null)} />;
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <header className="mx-auto flex h-16 w-full max-w-[1240px] items-center justify-between px-5 md:px-8">
        <Link href="/" aria-label="Stayshay home"><Logo /></Link>
        <Link href="/" className="inline-flex h-11 items-center gap-1.5 text-[16px] font-semibold text-ink"><X className="size-[18px]" /> Exit</Link>
      </header>
      <main className="mx-auto w-full max-w-[1240px] flex-1 px-5 pb-14 pt-5 md:px-8 md:pt-12" data-track-section="list_choice">
        <h1 className="text-[32px] font-bold leading-[1.1] tracking-[-0.03em] text-ink md:text-[48px]">What would you like to list?</h1>
        <p className="mt-2 text-[16px] text-ink-2 md:text-[20px]">Free, and checked by our team before it goes live.</p>
        <div className="mt-6 grid gap-3 md:mt-9 md:grid-cols-3 md:gap-6">
          {CHOICES.map((c) => (
            <button key={c.id} type="button" onClick={() => (trackClick("list_choice", c.id), go(c.id))} className="group relative h-[156px] overflow-hidden rounded-[16px] bg-brand-deep text-left text-white outline-none focus-visible:ring-4 focus-visible:ring-lime md:h-[420px]">
              <Image src={c.photo} alt="" fill priority sizes="(min-width: 768px) 400px, 100vw" className="no-reveal object-cover transition duration-700 group-hover:scale-[1.04]" />
              <span className="absolute inset-0 bg-[linear-gradient(180deg,rgb(11_42_31/.05)_20%,rgb(11_42_31/.88))]" aria-hidden />
              <span className="absolute inset-x-4 bottom-4 md:inset-x-6 md:bottom-6">
                <span className="block text-[20px] font-bold leading-tight md:text-[28px]">{c.name}</span>
                <span className="mt-1 block text-[14px] leading-snug md:text-[16px]">{c.line}</span>
              </span>
            </button>
          ))}
        </div>
        {looking > 1 && (
          <Link href="/wanted" onClick={() => trackClick("list_choice", "wanted")} className="mt-5 flex items-center justify-between gap-4 rounded-[16px] bg-mint px-5 py-4 text-[16px] font-semibold leading-snug text-ink">
            <span>{looking} renters asked us for a home in the last 30 days</span>
            <span className="shrink-0 underline underline-offset-4">See what they want</span>
          </Link>
        )}
        <p className="mt-6 text-[16px] text-ink-2">
          Three or more places?{" "}
          <a href={stayshayWhatsapp("Hi Stayshay, I manage several places and want to list them. Here are my ads and photos:")} target="_blank" rel="noopener noreferrer" onClick={() => trackClick("list_choice", "many_places")} className="font-semibold text-ink underline underline-offset-4">Send us your ads on WhatsApp</a>{" "}
          and we list them for you, free.
        </p>
        {mine && <p className="mt-6 text-[16px] text-ink-2">Already listed something? <Link href="/account#listings" className="font-semibold text-ink underline underline-offset-4">See your places</Link></p>}
      </main>
    </div>
  );
}
