"use client";

import { openShay } from "@/lib/shay-bus";
import { trackClick } from "./track";

/** The way into the AI chat from any page. `ask` is what the visitor would have typed, so the chat starts on topic. */
export function AskCard({ title, ask }: { title: string; ask?: string }) {
  return (
    <section className="mx-auto max-w-[1240px] px-5 pt-11 md:px-8 md:pt-16">
      <div className="rounded-[16px] bg-brand-deep p-5 text-white md:flex md:items-center md:justify-between md:gap-10 md:p-10">
        <div>
          <h2 className="text-[20px] font-bold leading-tight md:text-[28px]">{title}</h2>
          <p className="mt-1.5 text-[14px] leading-snug text-[#cfdcd5] md:text-[16px]">Tell our AI. It books it here, and a person steps in when you need one.</p>
        </div>
        <button type="button" onClick={() => (trackClick("ask_card", title), openShay(ask))} className="mt-4 h-[52px] w-full shrink-0 rounded-[12px] bg-lime text-[16px] font-bold text-ink transition hover:brightness-95 md:mt-0 md:w-[240px]">
          Ask Stayshay
        </button>
      </div>
    </section>
  );
}
