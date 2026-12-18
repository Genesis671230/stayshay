import { existsSync } from "node:fs";
import { join } from "node:path";

/**
 * Explainer film slot. Looks for /public/visuals/explainers/<key>.mp4 for each key in order (most specific first,
 * e.g. ["massage-at-home", "wellness-at-home", "care"]) and plays the first one that exists, with its .jpg poster.
 * Renders nothing until a film is generated, so pages never show an empty player. Scripts: docs/explainer-scripts.md.
 */
const DIR = join(process.cwd(), "public", "visuals", "explainers");

export function explainerFor(keys: string[]): { src: string; poster?: string } | null {
  for (const k of keys) {
    if (!/^[a-z0-9-]+$/.test(k)) continue;
    if (existsSync(join(DIR, `${k}.mp4`))) return { src: `/visuals/explainers/${k}.mp4`, poster: existsSync(join(DIR, `${k}.jpg`)) ? `/visuals/explainers/${k}.jpg` : undefined };
  }
  return null;
}

export function ExplainerVideo({ keys, title, className = "" }: { keys: string[]; title: string; className?: string }) {
  const film = explainerFor(keys);
  if (!film) return null;
  return (
    <section className={`mx-auto max-w-[1240px] px-4 md:px-8 ${className}`} data-track-section="explainer">
      <p className="eyebrow">Watch how it works</p>
      <h2 className="font-display mt-2 text-[26px] leading-tight md:text-[36px]">{title}</h2>
      <div className="mt-5 overflow-hidden rounded-[26px] bg-brand-deep">
        <video src={film.src} poster={film.poster} controls playsInline preload="none" className="aspect-video w-full object-cover" />
      </div>
    </section>
  );
}
