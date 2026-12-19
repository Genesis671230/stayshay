import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CareersRolePage, roleMetadata } from "@/components/careers-role-page";
import { HUBS, HUB_BY_SLUG, ROLES, ROLE_BY_SLUG } from "@/lib/careers";

export const dynamicParams = false;
export function generateStaticParams() {
  return ROLES.flatMap((r) => HUBS.map((h) => ({ role: r.slug, hub: h.slug })));
}

type P = { params: Promise<{ role: string; hub: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const p = await params;
  const r = ROLE_BY_SLUG.get(p.role);
  const h = HUB_BY_SLUG.get(p.hub);
  // Role x hub pages repeat the role page; only /careers/<role> is indexed.
  return r && h ? { ...roleMetadata(r, h), robots: { index: false, follow: true } } : {};
}

export default async function Page({ params }: P) {
  const p = await params;
  const r = ROLE_BY_SLUG.get(p.role);
  const h = HUB_BY_SLUG.get(p.hub);
  if (!r || !h) notFound();
  return <CareersRolePage r={r} h={h} />;
}
