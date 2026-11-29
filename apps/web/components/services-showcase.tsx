import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SERVICES } from "@/lib/services";
import { ServiceCard } from "./service-card";
import { StoryFilm } from "./story-film";

const FEATURED = ["deep-cleaning", "ac-maintenance", "movers", "interior-design"];

/** Homepage band: the film shows a job going from message to done; four services beside it. */
export function ServicesShowcase() {
  const items = FEATURED.map((s) => SERVICES.find((x) => x.slug === s)!).filter(Boolean);
  return (
    <section className="mx-auto max-w-[1240px] px-4 py-14 md:px-8 md:py-24">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="font-display text-[38px] leading-[1.02] md:text-[56px]">
          Ask for it. <em>It’s handled.</em>
        </h2>
        <Link href="/services" className="inline-flex h-11 items-center gap-2 rounded-full bg-brand px-5 text-[14.5px] font-bold text-white">
          All services <ArrowRight className="size-4" />
        </Link>
      </div>
      <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-[400px_minmax(0,1fr)]">
        <StoryFilm stories={["services"]} />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2" data-stagger>
          {items.map((s) => (
            <ServiceCard key={s.slug} s={s} />
          ))}
        </div>
      </div>
    </section>
  );
}
