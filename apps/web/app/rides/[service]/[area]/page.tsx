import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RideServicePage, rideServiceMetadata } from "@/components/ride-service-page";
import { readFleet } from "@/lib/fleet";
import { resolveRidePage } from "@/lib/ride-pages";

// Rendered on first visit and cached; Admin → Fleet saves refresh them.
export const revalidate = 600;
export const dynamicParams = true;
export function generateStaticParams() {
  return [];
}

type P = { params: Promise<{ service: string; area: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { service, area } = await params;
  const { s, p } = resolveRidePage(service, area);
  // Area variants repeat the service page; the service hubs (/rides/<service>) carry the ranking.
  return s && p ? { ...rideServiceMetadata(s, p), robots: { index: false, follow: true } } : {};
}

export default async function Page({ params }: P) {
  const { service, area } = await params;
  const { s, p } = resolveRidePage(service, area);
  if (!s || !p) notFound();
  return <RideServicePage s={s} p={p} fleet={await readFleet()} />;
}
