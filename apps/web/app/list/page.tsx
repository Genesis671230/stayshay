import { cityMetadata } from "@/lib/city";
import { Suspense } from "react";
import { ListHub } from "@/components/list-hub";
import { MarketplaceProvider } from "@/components/marketplace";
import { getAllListings, slim } from "@/lib/store";
import { currentUser } from "@/lib/auth";
import { hasListings } from "@/lib/owner";

export const dynamic = "force-dynamic";

export const generateMetadata = cityMetadata({ title: "List your place, car or service for free", description: "List a bed space, room, apartment or villa, a car with or without a driver, or care at home. Free, checked by our team, and shown to people across the UAE.", alternates: { canonical: "/list" } });

/** Accommodation, Rides or Care first; each one then asks its own questions (list-hub.tsx). */
export default async function Page() {
  const u = await currentUser();
  const mine = !!u && (await hasListings(u.id));
  return (
    <MarketplaceProvider listings={slim(await getAllListings())} syncUrl={false}>
      <Suspense>
        <ListHub mine={mine} />
      </Suspense>
    </MarketplaceProvider>
  );
}
