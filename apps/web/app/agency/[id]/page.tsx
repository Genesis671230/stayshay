import type { Metadata } from "next";
import Link from "next/link";
import { AgencyHomes } from "@/components/agency-homes";
import { agencyHomes, agencyTokenOk, readAgencies } from "@/lib/agencies";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your homes", robots: { index: false, follow: false }, referrer: "no-referrer" };

/** An agency's private page, opened from the link we send on WhatsApp. No account needed. */
export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ t?: string }> }) {
  const { id } = await params;
  const { t } = await searchParams;
  const a = agencyTokenOk(id, t) ? (await readAgencies()).find((x) => x.id.toLowerCase() === id.toLowerCase()) : undefined;
  if (!a || a.status !== "live")
    return (
      <main className="mx-auto max-w-[560px] px-5 py-16">
        <h1 className="text-[24px] font-bold">This link does not work any more</h1>
        <p className="mt-2 text-[16px] text-ink-2">Message us on WhatsApp and we send you a new one.</p>
      </main>
    );
  const homes = await agencyHomes(a);
  return (
    <main className="mx-auto max-w-[620px] px-4 py-10">
      <p className="text-[15px] font-semibold text-ink-2">Stayshay</p>
      <h1 className="font-display mt-1 text-[32px] leading-tight">{a.name}</h1>
      <p className="mt-2 text-[16px] leading-relaxed text-ink-2">Tap Free or Taken, or change the rent. Renters see it at once. Keep this link private.</p>
      <AgencyHomes agency={a.id} t={t!} initial={homes.map((l) => ({ id: l.id, title: l.title, area: l.areaName ?? l.areaSlug, priceAed: l.priceAed, status: l.status ?? "live", photo: l.photos[0] ?? null }))} />
      <Link href="/list" className="mt-6 flex h-[52px] items-center justify-center rounded-[12px] bg-brand text-[16px] font-bold text-white">Add a home</Link>
      <p className="mt-3 text-center text-[14.5px] text-ink-2">Use the same WhatsApp number, so it shows up here.</p>
    </main>
  );
}
