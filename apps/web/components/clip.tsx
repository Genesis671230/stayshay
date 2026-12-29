"use client";
import { useEffect, useRef, useState } from "react";

/** A short creator clip: silent loop, sound on tap, fetched only when it is close to the screen.
 *  `wide` names a 16:9 cut for computers; phones keep the tall one. Files live in public/clips (not in git). */
export function Clip({ name, wide, title, text }: { name: string; wide?: string; title: string; text: string }) {
  const box = useRef<HTMLDivElement>(null);
  const v = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(false);
  const [file, setFile] = useState<string | null>(null);
  const [calm, setCalm] = useState(false);
  useEffect(() => {
    const m = matchMedia("(min-width: 1024px)");
    const pick = () => { setFile(wide && m.matches ? wide : name); setOn(false); };
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      setCalm(matchMedia("(prefers-reduced-motion: reduce)").matches);
      pick();
      m.addEventListener("change", pick);
    }, { rootMargin: "300px" });
    if (box.current) io.observe(box.current);
    return () => { io.disconnect(); m.removeEventListener("change", pick); };
  }, [name, wide]);
  // Stop playing (and any sound) once the clip is off screen.
  useEffect(() => {
    const x = v.current;
    if (!x) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { if (!calm) void x.play().catch(() => {}); }
      else { x.pause(); x.muted = true; setOn(false); }
    });
    io.observe(x);
    return () => io.disconnect();
  }, [file, calm]);
  const sound = () => {
    const x = v.current;
    if (!x) return;
    if (!on) x.currentTime = 0;
    x.muted = on;
    void x.play().catch(() => {});
    setOn(!on);
  };
  return (
    <section data-track-section={`clip_${name}`} className={`mx-auto grid max-w-[1240px] items-center gap-6 px-4 py-10 md:px-8 md:py-16 ${wide ? "md:max-lg:grid-cols-2" : "md:grid-cols-2 md:gap-14"}`}>
      <div ref={box} className={`relative mx-auto aspect-[9/16] w-full max-w-[340px] overflow-hidden rounded-[28px] bg-[#123D2E] ${wide ? "lg:aspect-video lg:max-w-none" : ""}`}>
        {file && <video key={file} ref={v} src={`/clips/${file}.mp4`} poster={`/clips/${file}.jpg`} muted loop playsInline preload="metadata" aria-label={title} className="h-full w-full object-cover" />}
        <button type="button" onClick={sound} className="absolute right-3 top-3 rounded-full bg-white px-4 py-2.5 text-[14px] font-semibold text-[#123D2E]">{on ? "Sound off" : "Sound on"}</button>
      </div>
      <div>
        <h2 className="font-display text-[28px] leading-[1.1] md:text-[44px]">{title}</h2>
        <p className="mt-3 max-w-[520px] text-[16px] text-ink-2 md:text-[18px]">{text}</p>
      </div>
    </section>
  );
}
