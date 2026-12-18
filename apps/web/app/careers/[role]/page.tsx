import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CareersRolePage, roleMetadata } from "@/components/careers-role-page";
import { ROLES, ROLE_BY_SLUG } from "@/lib/careers";

export const dynamicParams = false;
export function generateStaticParams() {
  return ROLES.map((r) => ({ role: r.slug }));
}

type P = { params: Promise<{ role: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const r = ROLE_BY_SLUG.get((await params).role);
  return r ? roleMetadata(r) : {};
}

export default async function Page({ params }: P) {
  const r = ROLE_BY_SLUG.get((await params).role);
  if (!r) notFound();
  return <CareersRolePage r={r} />;
}
