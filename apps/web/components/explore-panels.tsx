"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Clip, useFilm } from "./home-film";
import { trackClick } from "./track";

export type Panel = { key: string; name: string; title: string; line: string; photo: string; remote?: boolean; film?: string; cta: string; href: string; links: [string, string][] };

/** The rest of Stayshay on a computer: five photos side by side. Point at one, tab to it or click it, and it opens. */
export function ExplorePanels({ items }: { items: Panel[] }) {
  const [on, setOn] = useState(items[0]?.key);
  const film = useFilm();
  return (
    <div className="mt-6 flex h-[500px] gap-3">
      {items.map((p) => {
        const open = on === p.key;
        return (
          <article key={p.key} data-on={open} onMouseEnter={() => setOn(p.key)} className="panel relative min-w-0 overflow-hidden rounded-[16px] bg-brand-deep text-white">
            {/* A fixed width, so the photo stays still while the panel grows around it. */}
            <div className="absolute left-1/2 top-0 h-full w-[760px] -translate-x-1/2" aria-hidden>
              {p.remote ? (
                // eslint-disable-next-line @next/next/no-img-element -- partner photos are served from their own CDN
                <img src={p.photo} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
              ) : (
                <Image src={p.photo} alt="" fill sizes="760px" className="object-cover" />
              )}
              {p.film && film && open && <Clip src={p.film} on />}
            </div>
            <span className="absolute inset-0 bg-[linear-gradient(180deg,rgb(11_42_31/.05)_30%,rgb(11_42_31/.9))]" aria-hidden />
            {!open && (
              <button type="button" onClick={() => setOn(p.key)} onFocus={() => setOn(p.key)} className="absolute inset-0 flex items-end p-5 text-left text-[20px] font-bold leading-tight">
                {p.name}
              </button>
            )}
            {open && (
              <div className="hero-in absolute inset-x-0 bottom-0 w-[560px] max-w-full p-7">
                <h3 className="text-[28px] font-bold leading-tight tracking-[-0.02em]">{p.title}</h3>
                <p className="mt-2 text-[16px] leading-snug">{p.line}</p>
                <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1">
                  <Link href={p.href} onClick={() => trackClick("home_panel_card", p.key)} className="inline-flex h-12 items-center rounded-[12px] bg-lime px-6 text-[16px] font-bold text-ink transition hover:brightness-95 active:scale-[.98]">{p.cta}</Link>
                  {p.links.map(([name, href]) => (
                    <Link key={href} href={href} onClick={() => trackClick("home_panel_card", href)} className="inline-flex h-11 items-center text-[16px] font-semibold underline decoration-white/40 underline-offset-[6px] transition hover:decoration-lime">{name}</Link>
                  ))}
                </div>
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}
