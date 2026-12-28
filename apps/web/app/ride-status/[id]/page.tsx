import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your ride", robots: { index: false, follow: false }, referrer: "no-referrer" };

/** The old address of a ride's page, still in people's WhatsApp chats. */
export default async function RideStatus({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ k?: string | string[] }> }) {
  const [{ id }, { k }] = await Promise.all([params, searchParams]);
  redirect(`/booking/${encodeURIComponent(id)}?k=${encodeURIComponent(typeof k === "string" ? k : "")}`);
}
