import type { Metadata } from "next";
import { FindFunnel } from "@/components/find-funnel";
import { MarketplaceProvider } from "@/components/marketplace";
import { getAllListings, slim } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Find me a room: matches on WhatsApp, free", description: "Tell Stayshay your budget, area and move-in date and get matching bed spaces, partitions, rooms and studios on WhatsApp. Free.", openGraph: { images: ["/photos/room.jpg"] },
  alternates: { canonical: "/find" } };

export default async function Page() {
  return (
    <MarketplaceProvider listings={slim(await getAllListings())}>
      <FindFunnel />
    </MarketplaceProvider>
  );
}
