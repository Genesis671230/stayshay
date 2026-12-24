"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { HELPER } from "@/lib/helper";
import { trackClick } from "./track";
import { Icon } from "./ui";

/**
 * One help strip per page, after the homes: a line of text and a button. The form itself lives in a sheet, so it never
 * pushes homes down. Links to the hash (`/family#request`, `#match`) open it straight away.
 */
export function AskDrawer({ hash, title, line, button = "Get matches", children }: { hash: string; title: string; line: string; button?: string; children: React.ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const open = () => {
    if (!dialog.current?.open) dialog.current?.showModal();
  };
  useEffect(() => {
    const check = () => location.hash === `#${hash}` && open();
    check();
    window.addEventListener("hashchange", check);
    return () => window.removeEventListener("hashchange", check);
  }, [hash]);

  return (
    <section id={hash} className="not-prose scroll-mt-40" data-track-section="ask">
      <div className="flex flex-col gap-4 rounded-[22px] bg-mint p-5 sm:flex-row sm:items-center md:px-7 md:py-6">
        <Image src={HELPER.photo} alt="" width={56} height={56} className="hidden size-14 shrink-0 rounded-full object-cover sm:block" />
        <div className="min-w-0 flex-1">
          <h2 className="text-[19px] font-bold leading-snug text-ink">{title}</h2>
          <p className="mt-1 text-[15px] leading-relaxed text-ink-2">{line}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            trackClick("ask_drawer", hash);
            open();
          }}
          className="inline-flex h-12 shrink-0 items-center justify-center rounded-full bg-brand px-6 text-[15.5px] font-bold text-white transition hover:bg-brand-deep"
        >
          {button}
        </button>
      </div>
      <dialog
        ref={dialog}
        aria-label={title}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        onClose={() => location.hash === `#${hash}` && history.replaceState(null, "", location.pathname + location.search)}
        className="fixed inset-x-0 bottom-0 top-auto m-0 max-h-[92dvh] w-full max-w-none overflow-y-auto rounded-t-[26px] bg-white p-0 backdrop:bg-black/45 md:inset-0 md:m-auto md:max-h-[88dvh] md:w-[620px] md:rounded-[26px]"
      >
        <div className="sticky top-0 z-10 flex justify-end bg-white px-3 pt-2">
          <button type="button" aria-label="Close" onClick={() => dialog.current?.close()} className="grid size-11 place-items-center rounded-full text-ink hover:bg-surface">
            <Icon name="close" size={20} />
          </button>
        </div>
        <div className="px-3 pb-6 md:px-6">{children}</div>
      </dialog>
    </section>
  );
}
