import type { Metadata } from "next";
import Link from "next/link";
import { DocPage } from "@/components/doc-page";
import { NewsRow } from "@/components/news";
import { TOPIC_LABEL, getNews, type NewsTopic } from "@/lib/news";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "UAE property, rent and transport news today",
  description: "The latest Dubai and UAE real estate, rent, mortgage and transport headlines from Arabian Business, The National, Gulf Business, Khaleej Times and Construction Week, updated through the day.",
  alternates: { canonical: "/news" },
};

const TOPICS = Object.keys(TOPIC_LABEL) as NewsTopic[];

export default async function NewsPage({ searchParams }: { searchParams: Promise<{ topic?: string }> }) {
  const q = (await searchParams).topic;
  const topic = TOPICS.includes(q as NewsTopic) ? (q as NewsTopic) : null;
  const { items, updatedAt } = await getNews({ topic, limit: 80 });
  return (
    <DocPage
      eyebrow="Stayshay news"
      title="UAE homes, rent and roads, today."
      intro="Headlines that change where you live, what you pay and how you get to work, from the UAE's own newsrooms. Tap a story to read it on the publisher's site."
      updated={updatedAt ? new Date(updatedAt).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dubai" }) + " (Dubai)" : undefined}
    >
      <div className="not-prose">
        <nav aria-label="Topics" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2">
          {[null, ...TOPICS].map((t) => (
            <Link
              key={t ?? "all"}
              href={t ? `/news?topic=${t}` : "/news"}
              className={`shrink-0 rounded-full border px-4 py-2 text-[14px] font-semibold ${t === topic ? "border-brand bg-brand text-white" : "border-line-strong text-ink hover:border-ink"}`}
            >
              {t ? TOPIC_LABEL[t] : "All"}
            </Link>
          ))}
        </nav>
        {items.length ? (
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            {items.map((n, i) => (
              <NewsRow key={n.id} n={n} big={i < 2} />
            ))}
          </div>
        ) : (
          <p className="mt-6 text-[15px] text-muted">No stories on this topic in the last few weeks. Check back soon.</p>
        )}
        <p className="mt-8 text-[12.5px] leading-relaxed text-muted">
          Headlines and links come from each publisher’s public news feed; the stories belong to them. Stayshay picks the ones about homes, rent, mortgages and getting around in the UAE.
        </p>
      </div>
    </DocPage>
  );
}
