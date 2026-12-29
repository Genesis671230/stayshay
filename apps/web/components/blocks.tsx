import Image from "next/image";
import Link from "next/link";
import { stayshayWhatsapp } from "@/lib/contact";

/** The pieces every designed page is built from (picked Dec 25). Sections sit 44px apart, 20px from the edge on phones. */
export const wrap = "mx-auto max-w-[1240px] px-5 md:px-8";
export const h2 = "text-[20px] font-bold leading-tight text-ink md:text-[28px] md:tracking-[-0.02em]";
export const h1 = "text-[32px] font-bold leading-[1.1] tracking-[-0.03em] text-balance";

export function Section({ title, more, children, className = "", id, track }: { title?: string; more?: [string, string]; children: React.ReactNode; className?: string; id?: string; track?: string }) {
  return (
    <section id={id} data-track-section={track} className={`${wrap} scroll-mt-24 pt-11 md:pt-16 ${className}`}>
      {title && (
        <div className="flex items-baseline justify-between gap-4">
          <h2 className={h2}>{title}</h2>
          {more && (
            <Link href={more[1]} aria-label={`${more[0]}: ${title}`} className="-my-3 shrink-0 py-3 text-[14px] font-semibold text-ink underline underline-offset-4 md:text-[16px]">
              {more[0]}
            </Link>
          )}
        </div>
      )}
      {children}
    </section>
  );
}

/** A full-width coloured band behind one or more sections, so a long page is not one white sheet. Everything inside reads its colours from the band. */
export function Band({ tone, children }: { tone: "mint" | "sand" | "night"; children: React.ReactNode }) {
  return <div className={`band band-${tone} mt-11 pb-11 md:mt-16 md:pb-16`}>{children}</div>;
}

/** Photo across the top with the headline on it. The form sits over its lower edge on phones, beside the headline on desktop. */
export function PhotoHero({ photo, title, sub, children }: { photo: string; title: React.ReactNode; sub?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="relative">
      <div className="absolute inset-x-0 top-0 h-[300px] overflow-hidden bg-brand-deep lg:h-full">
        <Image src={photo} alt="" fill priority sizes="100vw" className="no-reveal object-cover" />
        <span className="absolute inset-0 bg-[linear-gradient(180deg,rgb(11_42_31/.5),rgb(11_42_31/.05)_36%,rgb(11_42_31/.86))] lg:bg-[linear-gradient(90deg,rgb(11_42_31/.88),rgb(11_42_31/.5)_55%,rgb(11_42_31/.25))]" aria-hidden />
      </div>
      <div className="relative mx-auto max-w-[1240px] lg:grid lg:min-h-[560px] lg:grid-cols-[1fr_440px] lg:items-center lg:gap-14 lg:px-8 lg:py-14">
        <div className="flex h-[276px] flex-col justify-end px-5 pb-5 text-white lg:h-auto lg:p-0">
          <h1 className={`${h1} lg:text-[56px]`}>{title}</h1>
          {sub && <p className="mt-2 text-[16px] leading-snug lg:mt-4 lg:text-[20px]">{sub}</p>}
        </div>
        <div className="px-3 lg:px-0">{children}</div>
      </div>
    </section>
  );
}

/** Photo, headline, one line and a link. */
export function PhotoCard({ photo, title, line, cta, href, remote = false }: { photo: string; title: string; line: string; cta: string; href: string; remote?: boolean }) {
  return (
    <Link href={href} className="group block">
      <span className="relative block aspect-[350/210] overflow-hidden rounded-[16px] bg-surface">
        {remote ? (
          // eslint-disable-next-line @next/next/no-img-element -- partner photos are served from their own CDN
          <img src={photo} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
        ) : (
          <Image src={photo} alt="" fill sizes="(min-width: 768px) 600px, 100vw" className="object-cover" />
        )}
      </span>
      <span className="mt-4 block text-[20px] font-bold leading-tight text-ink">{title}</span>
      <span className="mt-1.5 block text-[14px] leading-snug text-ink-2 md:text-[16px]">{line}</span>
      <span className="mt-3 inline-block text-[14px] font-semibold text-ink underline underline-offset-4 group-hover:text-brand md:text-[16px]">{cta}</span>
    </Link>
  );
}

/** One row to swipe on phones, a grid on desktop. */
export function PhotoRail({ items, wide = false }: { items: { photo: string; title: string; line: string; href?: string }[]; wide?: boolean }) {
  const card = `shrink-0 snap-start ${wide ? "w-[260px]" : "w-[200px]"} lg:w-auto`;
  return (
    <div className="no-scrollbar -mx-5 mt-4 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 md:-mx-8 md:scroll-px-8 md:px-8 lg:mx-0 lg:grid lg:grid-cols-4 lg:gap-6 lg:px-0">
      {items.map((x) => {
        const inner = (
          <>
            <span className="relative block aspect-[10/7] overflow-hidden rounded-[12px] bg-surface">
              <Image src={x.photo} alt="" fill sizes="(min-width: 1024px) 300px, 260px" className="object-cover" />
            </span>
            <span className="mt-2.5 block text-[16px] font-bold leading-snug text-ink">{x.title}</span>
            <span className="block text-[14px] leading-snug text-ink-2">{x.line}</span>
          </>
        );
        return x.href ? <Link key={x.title} href={x.href} className={`${card} hover:opacity-90`}>{inner}</Link> : <div key={x.title} className={card}>{inner}</div>;
      })}
    </div>
  );
}

export function Steps({ items }: { items: string[] }) {
  return (
    <ol className="mt-4 max-w-[760px] border-b border-line">
      {items.map((t, i) => (
        <li key={t} className="flex gap-5 border-t border-line py-3.5 text-[16px] leading-snug text-ink">
          <span className="w-[22px] shrink-0 text-[20px] font-bold leading-[1.1] text-brand" aria-hidden>{i + 1}</span>
          {t}
        </li>
      ))}
    </ol>
  );
}

/** A ruled fact: name on the left, the number on the right. */
export function Fact({ name, value, note, href }: { name: string; value: string; note?: string; href?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-t border-line py-3 text-[16px]">
      <dt className="min-w-0">{href ? <Link href={href} className="-my-3 block py-3 underline-offset-4 hover:underline">{name}</Link> : name}</dt>
      <dd className="text-right"><b className="whitespace-nowrap">{value}</b>{note && <span className="text-[14px] text-ink-2"> {note}</span>}</dd>
    </div>
  );
}

/** Questions that open in place. The answers are in the page for search engines. */
export function Asked({ faq }: { faq: [string, string][] }) {
  return (
    <div className="mt-4 max-w-[760px] border-b border-line">
      {faq.map(([q, a]) => (
        <details key={q} className="group border-t border-line">
          <summary className="flex min-h-[54px] cursor-pointer list-none items-center justify-between gap-4 py-3.5 text-[16px] font-semibold leading-snug text-ink [&::-webkit-details-marker]:hidden">
            {q}
            <span className="relative size-3.5 shrink-0" aria-hidden>
              <span className="absolute left-0 top-1/2 h-0.5 w-full -translate-y-1/2 rounded-full bg-ink" />
              <span className="absolute left-1/2 top-0 h-full w-0.5 -translate-x-1/2 rounded-full bg-ink transition group-open:scale-y-0" />
            </span>
          </summary>
          <p className="pb-4 text-[16px] leading-relaxed text-ink-2">{a}</p>
        </details>
      ))}
    </div>
  );
}

export function WaLine({ text }: { text: string }) {
  return (
    <p className={`${wrap} pt-6 text-[14px] text-ink-2`}>
      Talk to us on WhatsApp:{" "}
      <a href={stayshayWhatsapp(text)} target="_blank" rel="noopener noreferrer" data-track="wa_line" className="-my-3 inline-block py-3 font-semibold text-ink underline-offset-4 hover:underline">
        050 259 8096
      </a>
    </p>
  );
}
