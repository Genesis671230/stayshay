import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SupercarPage } from "@/components/supercar-page";
import { CAR_BY_SLUG, IDEA_PAGE, IDEA_PAGES, SHOWN, carPage } from "@/lib/supercars";

export const dynamicParams = false;
export const generateStaticParams = () => [...IDEA_PAGES.map((p) => ({ slug: p.path.split("/").pop()! })), ...SHOWN.map((c) => ({ slug: c.slug }))];
type P = { params: Promise<{ slug: string }> };

const find = (slug: string) => {
  const own = CAR_BY_SLUG.get(slug);
  return { p: IDEA_PAGE.get(slug) ?? (own?.photo ? carPage(own) : undefined), own };
};

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { p } = find((await params).slug);
  if (!p) return {};
  return { title: p.title, description: p.description, alternates: { canonical: p.path }, openGraph: { title: p.title, description: p.description, images: [p.photo] } };
}

export default async function Page({ params }: P) {
  const { p, own } = find((await params).slug);
  if (!p) notFound();
  return <SupercarPage p={p} own={own} />;
}
