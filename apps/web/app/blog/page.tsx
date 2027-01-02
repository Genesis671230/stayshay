import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { DocPage } from "@/components/doc-page";
import { POSTS, TOPICS } from "@/lib/blog";
import { getAllListings } from "@/lib/store";
import { coverFor } from "./cover";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Living in the UAE: guides to visas, rent, schools, work and travel",
  description: "Plain guides to life in the UAE: visas, rent by area, school fees, starting a business, free legal help, trains and buses, and cheap days out.",
  openGraph: { images: ["/photos/metro-walk.jpg"] },
  alternates: { canonical: "/blog", types: { "application/rss+xml": "/blog/rss.xml" } },
};

export default async function BlogIndex() {
  const listings = await getAllListings();
  const topics = TOPICS.map((t) => ({ ...t, posts: POSTS.filter((p) => t.of.includes(p.category)).sort((a, b) => b.updated.localeCompare(a.updated)) })).filter((t) => t.posts.length);
  return (
    <DocPage eyebrow="Stayshay guides" title="Living in the UAE." intro="Visas, rent, schools, work, legal help, transport and days out. Short answers first, with the prices and the sources.">
      <nav aria-label="Topics" className="not-prose flex flex-wrap gap-2">
        {topics.map((t) => (
          <a key={t.id} href={`#${t.id}`} className="inline-flex h-11 items-center rounded-full bg-surface px-4 text-[14.5px] font-semibold text-ink ring-1 ring-line hover:text-brand">
            {t.name}
          </a>
        ))}
      </nav>
      {topics.map((t, n) => (
        <section key={t.id} id={t.id} className="not-prose scroll-mt-24 pt-12">
          <h2 className="font-display text-[28px] leading-tight text-ink md:text-[34px]">{t.name}</h2>
          <p className="mt-1.5 text-[15px] text-muted">{t.line}</p>
          <div className="mt-6 grid grid-cols-1 gap-8 sm:grid-cols-2">
            {t.posts.slice(0, 4).map((p, i) => {
              const cover = coverFor(p, listings, n + i);
              return (
                <Link key={p.slug} href={`/blog/${p.slug}`} className="group block">
                  <div className="relative aspect-[16/10] overflow-hidden rounded-[18px] bg-surface">
                    {cover && <Image src={cover} alt="" fill sizes="(min-width: 640px) 400px, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />}
                  </div>
                  <h3 className="mt-3 text-[18px] font-bold leading-snug text-ink group-hover:text-brand">{p.title}</h3>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-muted">{p.description}</p>
                </Link>
              );
            })}
          </div>
          {t.posts.length > 4 && (
            <ul className="mt-6 divide-y divide-line border-y border-line">
              {t.posts.slice(4).map((p) => (
                <li key={p.slug}>
                  <Link href={`/blog/${p.slug}`} className="block py-3 text-[15.5px] font-semibold text-ink hover:text-brand">{p.title}</Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </DocPage>
  );
}
