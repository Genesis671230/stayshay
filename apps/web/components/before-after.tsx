"use client";

import Image from "next/image";
import { useState } from "react";

/** Two pictures of the same place. Drag, or use the arrow keys, to move the line. Pictures are examples, never a customer's home. */
export function BeforeAfter({ before, after, what }: { before: string; after: string; what: string }) {
  const [x, setX] = useState(50);
  const sizes = "(min-width: 768px) 560px, 100vw";
  return (
    <figure>
      <div className="relative aspect-square overflow-hidden rounded-[16px] bg-surface">
        <Image src={after} alt={`${what}: after`} fill sizes={sizes} className="object-cover" />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - x}% 0 0)` }}>
          <Image src={before} alt={`${what}: before`} fill sizes={sizes} className="object-cover" />
        </div>
        <span className="absolute bottom-3 left-3 rounded-full bg-black/70 px-3 py-1 text-[14px] font-bold text-white">Before</span>
        <span className="absolute bottom-3 right-3 rounded-full bg-white px-3 py-1 text-[14px] font-bold text-brand">After</span>
        <input type="range" min={0} max={100} value={x} onChange={(e) => setX(+e.target.value)} aria-label={`${what}: move between before and after`} className="peer absolute inset-0 m-0 h-full w-full cursor-ew-resize touch-pan-y opacity-0" />
        <span aria-hidden className="pointer-events-none absolute inset-y-0 w-[3px] -translate-x-1/2 bg-white" style={{ left: `${x}%` }} />
        <span aria-hidden className="pointer-events-none absolute top-1/2 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-brand shadow-md peer-focus-visible:outline-3 peer-focus-visible:outline-brand" style={{ left: `${x}%` }}>
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="m9 6-6 6 6 6M15 6l6 6-6 6" /></svg>
        </span>
      </div>
      <figcaption className="mt-2 text-[14px] text-ink-2">Drag to compare. Example picture.</figcaption>
    </figure>
  );
}
