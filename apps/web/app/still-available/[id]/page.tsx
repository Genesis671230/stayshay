import type { Metadata } from "next";
import Link from "next/link";
import { getListingsForAdmin } from "@/lib/store";
import { confirmTokenOk } from "@/lib/confirm-link";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Is your place still available?", robots: { index: false, follow: false } };

export default async function StillAvailable({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ t?: string; done?: string }> }) {
  const { id } = await params;
  const { t, done } = await searchParams;
  const listing = confirmTokenOk(id, t) ? (await getListingsForAdmin()).find((l) => l.id.toLowerCase() === id.toLowerCase()) : undefined;

  return (
    <main className="mx-auto max-w-[520px] px-5 py-16">
      {!listing ? (
        <>
          <h1 className="text-[24px] font-bold">This link has expired</h1>
          <p className="mt-2 text-[15px] text-muted">Message us on WhatsApp and we&apos;ll update your listing.</p>
        </>
      ) : done ? (
        <>
          <h1 className="text-[24px] font-bold">{done === "yes" ? "Thanks, it's marked available" : "Thanks, we've hidden it"}</h1>
          <p className="mt-2 text-[15px] text-muted">
            {done === "yes"
              ? "Renters now see it was confirmed today, and recently confirmed places show higher in search."
              : "Renters won't see it any more. When it's free again, message us and we'll put it back."}
          </p>
          <Link href={`/listing/${listing.id.toLowerCase()}`} className="mt-6 inline-block text-[15px] font-semibold text-brand underline">
            View the listing
          </Link>
        </>
      ) : (
        <>
          <p className="text-[13px] font-semibold uppercase tracking-wide text-muted">{listing.id}</p>
          <h1 className="mt-1 text-[24px] font-bold leading-tight">Is this place still available?</h1>
          <p className="mt-2 text-[15px] text-ink-2">{listing.title}</p>
          <p className="mt-1 text-[14px] text-muted">One tap. Places confirmed in the last 3 days show higher in search and get more enquiries.</p>
          <form action="/api/listings/confirm" method="post" className="mt-6 grid gap-3">
            <input type="hidden" name="id" value={listing.id} />
            <input type="hidden" name="t" value={t} />
            <button name="answer" value="yes" className="h-12 rounded-[14px] bg-brand text-[16px] font-semibold text-white">
              Yes, still available
            </button>
            <button name="answer" value="taken" className="h-12 rounded-[14px] border border-line bg-white text-[16px] font-semibold text-ink">
              No, it&apos;s taken
            </button>
          </form>
        </>
      )}
    </main>
  );
}
