import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AreaRidePage, areaRideMetadata } from "@/components/area-ride-page";
import { areaRidePlaces, placeForSlug } from "@/lib/area-rides";

export const dynamicParams = false;

export function generateStaticParams() {
  return areaRidePlaces().map((p) => ({ area: p.area! }));
}

export async function generateMetadata({ params }: { params: Promise<{ area: string }> }): Promise<Metadata> {
  const p = placeForSlug((await params).area);
  // Same intent as /transfers and /car-lift; kept for bookings, not indexed.
  return p ? { ...areaRideMetadata("airport-pickup", p), robots: { index: false, follow: true } } : {};
}

export default async function Page({ params }: { params: Promise<{ area: string }> }) {
  const p = placeForSlug((await params).area);
  if (!p) notFound();
  return <AreaRidePage f="airport-pickup" p={p} />;
}
