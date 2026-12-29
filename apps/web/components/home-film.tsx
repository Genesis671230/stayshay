"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

/** What plays behind the homepage panel. Films are our own, sources in visuals/gen/SOURCES.md (`-phone` files are the small square cuts); the rest are photos. */
const SCENES: Record<string, { photo: string; film?: string; loop?: boolean }> = {
  homes: { photo: "/visuals/film/new-home.jpg", film: "/visuals/film/new-home.mp4", loop: true },
  rides: { photo: "/visuals/film/ride.jpg", film: "/visuals/film/ride.mp4" },
  lift: { photo: "/visuals/film/car-lift.jpg", film: "/visuals/film/car-lift.mp4", loop: true },
  flights: { photo: "/visuals/gen/departures-curb.webp" },
  care: { photo: "/visuals/film/care.jpg", film: "/visuals/film/care.mp4" },
  supercars: { photo: "/visuals/cars/lamborghini-urus.webp" },
  tours: { photo: "/visuals/trips/jebel-jais.webp" },
};

/** Where moving pictures are welcome (motion allowed, data saver off): "wide", "phone" when asked for, or false. */
export function useFilm(phones = false) {
  const [ok, setOk] = useState<false | "wide" | "phone">(false);
  useEffect(() => {
    const wide = matchMedia("(min-width: 1024px)");
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const save = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    const set = () => setOk(still.matches || save ? false : wide.matches ? "wide" : phones && "phone");
    set();
    wide.addEventListener("change", set);
    still.addEventListener("change", set);
    return () => (wide.removeEventListener("change", set), still.removeEventListener("change", set));
  }, [phones]);
  return ok;
}

/** One clip that fades in over its photo once it really plays, and rests while it is off the screen. */
export function Clip({ src, loop = false, on, className = "" }: { src: string; loop?: boolean; on: boolean; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (!on) return v.pause();
    if (v.ended) v.currentTime = 0;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? void v.play().catch(() => {}) : v.pause()), { threshold: 0.1 });
    io.observe(v);
    return () => io.disconnect();
  }, [on]);
  return <video ref={ref} src={src} muted playsInline loop={loop} preload="auto" aria-hidden tabIndex={-1} onPlaying={() => setReady(true)} className={`absolute inset-0 size-full object-cover transition-opacity duration-500 ${ready ? "" : "opacity-0"} ${className}`} />;
}

export function HomeFilm({ scene, photo }: { scene: string; /** Shown in place of the scene’s own photo, like the car just picked. */ photo?: string }) {
  const film = useFilm(true);
  const [stopped, setStopped] = useState(false);
  // A scene is fetched the first time its tab is opened, then kept, so going back is instant.
  const [seen, setSeen] = useState<string[]>([scene]);
  if (!seen.includes(scene)) setSeen([...seen, scene]);
  return (
    <>
      <div className="absolute inset-x-0 top-0 h-[330px] overflow-hidden bg-brand-deep lg:inset-0 lg:h-auto" aria-hidden>
        {seen.map((k) => {
          const s = SCENES[k];
          const on = k === scene;
          return (
            <div key={k} className={`absolute inset-0 transition-opacity duration-700 ease-out ${on ? "" : "opacity-0"}`}>
              {([["lg:hidden", s.film ? s.photo.replace(".jpg", "-phone.jpg") : (on && photo) || s.photo], ["max-lg:hidden", (on && photo) || s.photo]] as const).map(([show, src]) => (
                <div key={show} className={`absolute inset-0 bg-cover bg-center ${show} ${on && !s.film ? "film-drift" : ""}`} style={{ backgroundImage: `url(${src})` }} />
              ))}
              {film && s.film && <Clip key={film} src={film === "phone" ? s.film.replace(".mp4", "-phone.mp4") : s.film} loop={s.loop || film === "phone"} on={on && !stopped} />}
            </div>
          );
        })}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(11_42_31/.72),rgb(11_42_31/.3)_26%,rgb(11_42_31/.2)_48%,rgb(11_42_31/.72)_80%,var(--color-brand-deep))] lg:hidden" />
        <div className="absolute inset-0 hidden lg:block bg-[linear-gradient(90deg,rgb(11_42_31/.45),transparent_60%),linear-gradient(180deg,rgb(11_42_31/.62),rgb(11_42_31/.12)_30%,rgb(11_42_31/.5)_58%,rgb(11_42_31/.88))]" />
      </div>
      {film && SCENES[scene].loop && (
        <button type="button" onClick={() => setStopped(!stopped)} aria-label={stopped ? "Play the film" : "Pause the film"} className="absolute right-8 top-24 z-10 hidden size-11 place-items-center rounded-full bg-black/30 text-white transition hover:bg-black/50 lg:grid">
          {stopped ? <Play size={18} aria-hidden /> : <Pause size={18} aria-hidden />}
        </button>
      )}
    </>
  );
}
