"use client";

import { Icon } from "./ui";

/** The small pill shown once the big search is folded away (scrolled, or any page but the homepage). */
export function NavSearchPill({ onOpen, wide = false }: { onOpen: () => void; wide?: boolean }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className={`group flex h-12 items-center gap-3 rounded-full border border-line-strong bg-white pl-4 pr-1.5 text-left shadow-[0_3px_14px_rgb(9_44_34/0.09)] transition hover:border-brand hover:shadow-[0_6px_22px_rgb(9_44_34/0.14)] ${wide ? "w-full" : "w-[250px]"}`}
    >
      <Icon name="sparkle" size={18} className="ask-spark shrink-0 text-brand" />
      <span className="min-w-0 flex-1 truncate text-[16px] text-ink-2">{wide ? "Ask for a home, ride or care" : "Ask for anything"}</span>
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand text-white">
        <Icon name="search" size={16} />
      </span>
    </button>
  );
}
