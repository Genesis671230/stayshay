import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RideServicePage, rideServiceMetadata } from "@/components/ride-service-page";
import { readFleet } from "@/lib/fleet";
import { RIDE_SERVICES } from "@/lib/fleet-data";
import { resolveRidePage } from "@/lib/ride-pages";

export const revalidate = 600;
export const dynamicParams = false;
export function generateStaticParams() {
  return RIDE_SERVICES.map((s) => ({ service: s.key }));
}

type P = { params: Promise<{ service: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { s } = resolveRidePage((await params).service);
  return s ? rideServiceMetadata(s) : {};
}

export default async function Page({ params }: P) {
  const { s } = resolveRidePage((await params).service);
  if (!s) notFound();
  return <RideServicePage s={s} fleet={await readFleet()} />;
}
