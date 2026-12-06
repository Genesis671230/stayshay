import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ListFunnel } from "@/components/list-funnel";
import { MarketplaceProvider } from "@/components/marketplace";
import { getAllListings, slim } from "@/lib/store";
import { currentUser } from "@/lib/auth";
import { hasListings } from "@/lib/owner";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "List your room, bed space or studio for free", description: "Owners and tenants: list a bed space, partition, room or studio in Dubai and the UAE for free. Reviewed by our team, shown to renters across the UAE.", alternates: { canonical: "/list" } };

/** Owners who already listed something land on their listings; "List a place" there (?new=1) starts a new one. */
export default async function Page({ searchParams }: { searchParams: Promise<{ new?: string }> }) {
  const { new: fresh } = await searchParams;
  if (!fresh) {
    const u = await currentUser();
    if (u && (await hasListings(u.id))) redirect("/account#listings");
  }
  return (
    <MarketplaceProvider listings={slim(await getAllListings())}>
      <ListFunnel />
    </MarketplaceProvider>
  );
}
