import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuideLanding } from "@/components/guide-landing";
import { getAllListings } from "@/lib/store";
import { GUIDE_BY_PATH } from "@/lib/guides";
import { guideMetadata } from "@/lib/guide-meta";
import { NEIGHBOURHOODS } from "@/lib/neighbourhoods";

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return NEIGHBOURHOODS.map((n) => ({ slug: n.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const g = GUIDE_BY_PATH.get(`/neighbourhoods/${(await params).slug}`);
  return g ? guideMetadata(g) : {};
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const g = GUIDE_BY_PATH.get(`/neighbourhoods/${(await params).slug}`);
  if (!g) notFound();
  return <GuideLanding g={g} all={await getAllListings()} crumbs={[["Home", "/"], ["Neighbourhoods", "/neighbourhoods"], [g.h1.replace("Living in ", ""), g.path]]} />;
}
