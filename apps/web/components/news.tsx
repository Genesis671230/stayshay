import Link from "next/link";
import { TOPIC_LABEL, type NewsItem } from "@/lib/news";

const ago = (iso: string) => {
  const h = Math.max(1, Math.round((Date.now() - +new Date(iso)) / 3600_000));
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  return d === 1 ? "Yesterday" : d < 7 ? `${d} days ago` : new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
};

/** One headline: links straight to the publisher's article (opens in a new tab). */
export function NewsRow({ n, big = false }: { n: NewsItem; big?: boolean }) {
  return (
    <a href={n.url} target="_blank" rel="noopener" className="group block rounded-[20px] border border-line bg-white p-4 transition hover:-translate-y-0.5 hover:border-brand hover:shadow-[0_14px_30px_-18px_rgb(18_61_46/0.45)] md:p-5">
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] font-bold uppercase tracking-[0.08em] text-fresh">
        {TOPIC_LABEL[n.topics[0]]}
        <span className="font-semibold normal-case tracking-normal text-muted">
          · {n.source} · {ago(n.published)}
        </span>
      </p>
      <h3 className={`mt-1.5 font-bold leading-snug text-ink group-hover:text-brand ${big ? "text-[19px] md:text-[21px]" : "text-[16px]"}`}>{n.title}</h3>
      {n.note && <p className="mt-1.5 text-[14px] leading-relaxed text-ink-2">{n.note}</p>}
      <p className="mt-2 text-[12.5px] font-semibold text-brand">Read on {n.source} ↗</p>
    </a>
  );
}

/** Homepage strip: the three newest headlines and a link to /news. */
export function LatestNews({ items }: { items: NewsItem[] }) {
  if (items.length < 3) return null;
  return (
    <section className="mx-auto max-w-[1240px] px-4 py-12 md:px-8 md:py-16">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Latest news</p>
          <h2 className="font-display mt-2 text-[32px] leading-[1.05] md:text-[44px]">What’s moving in UAE homes</h2>
        </div>
        <Link href="/news" className="shrink-0 rounded-full border border-line-strong px-4 py-2 text-[14px] font-semibold text-ink hover:border-ink">
          All news
        </Link>
      </div>
      <div className="mt-6 grid gap-3 md:grid-cols-3">
        {items.slice(0, 3).map((n) => (
          <NewsRow key={n.id} n={n} />
        ))}
      </div>
    </section>
  );
}
