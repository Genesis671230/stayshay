import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AREA_BY_SLUG } from "@stayshay/core";
import { h1, h2 } from "@/components/blocks";
import { ConfirmBooking } from "@/components/confirm-booking";
import { Header } from "@/components/header";
import { MarketplaceProvider } from "@/components/marketplace";
import { RideLiveCard } from "@/components/ride-live";
import { Footer } from "@/components/sections";
import { ridePhoto } from "@/lib/booking-photo";
import { ridesWhatsapp, stayshayWhatsapp } from "@/lib/contact";
import { homeForKey, type Reservation } from "@/lib/reservations";
import { rideForKey, type RideBooking } from "@/lib/ride-bookings";
import { isSelfDrive, rideLive } from "@/lib/ride-format";
import { getListingsForAdmin } from "@/lib/store";

export const dynamic = "force-dynamic";
// The link holds the customer's key: keep it out of search and out of the Referer header.
export const metadata: Metadata = { title: "Your booking", robots: { index: false, follow: false }, referrer: "no-referrer" };

const longDay = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
type Facts = [string, string | undefined][];

/** One page for every booking: a home, a ride or a car. The photo, where it stands, "Yes, I confirm", and the details. */
export default async function Booking({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ k?: string | string[] }> }) {
  const [{ id }, { k }] = await Promise.all([params, searchParams]);
  const key = typeof k === "string" ? k : "";
  if (id.startsWith("R")) {
    const r = await homeForKey(id, key);
    if (!r) notFound();
    return <Home r={r} k={key} />;
  }
  const b = await rideForKey(id, key);
  if (!b) notFound();
  return <Ride b={b} k={key} />;
}

function Shell({ photo, photoLine, title, sub, card, name, facts, children }: { photo?: string; photoLine?: string; title: string; sub: string; card: React.ReactNode; name: string; facts: Facts; children: React.ReactNode }) {
  return (
    <MarketplaceProvider syncUrl={false}>
      <Header tone="dark" />
      <main className="pb-16">
        <section className={`relative overflow-hidden bg-brand-deep text-white ${photo ? "h-[340px] md:h-[440px]" : "h-[220px]"}`}>
          {/* eslint-disable-next-line @next/next/no-img-element -- listing photos come from uploads and partner servers */}
          {photo && <img src={photo} alt="" fetchPriority="high" className="no-reveal absolute inset-0 size-full object-cover" />}
          {photo && <span aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgb(11_42_31/.35),rgb(11_42_31/0)_30%,rgb(11_42_31/.88)_82%)]" />}
          <div className="absolute inset-x-0 bottom-0 mx-auto max-w-[760px] px-5 pb-16">
            <h1 className={`${h1} md:text-[40px]`}>{title}</h1>
            <p className="mt-2 text-[16px] leading-snug">{sub}</p>
          </div>
        </section>
        <div className="relative mx-auto -mt-10 max-w-[760px] px-3 md:px-5">
          <div className="rounded-[16px] shadow-[0_8px_24px_rgb(11_42_31/0.10)]">{card}</div>
          {photoLine && <p className="mt-3 px-2 text-[14px] text-ink-2">{photoLine}</p>}
        </div>
        <section className="mx-auto max-w-[760px] px-5 pt-8">
          <h2 className={h2}>{name}</h2>
          <dl className="mt-4 border-b border-line">
            {facts.filter(([, v]) => v).map(([a, v]) => (
              <div key={a} className="flex justify-between gap-6 border-t border-line py-3 text-[16px]">
                <dt className="shrink-0 text-ink-2">{a}</dt>
                <dd className="min-w-0 break-words text-right font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-5 grid gap-3">{children}</div>
        </section>
      </main>
      <Footer />
    </MarketplaceProvider>
  );
}

const plain = "flex h-[52px] items-center justify-center rounded-[12px] border border-line-strong text-[16px] font-bold";
const green = "flex h-[52px] items-center justify-center rounded-[12px] bg-whatsapp text-[16px] font-bold text-white";

function Ride({ b, k }: { b: RideBooking; k: string }) {
  const pic = ridePhoto(b);
  const when = [b.date && longDay(b.date), b.time].filter(Boolean).join(", ");
  const trip = [b.from, b.to].filter(Boolean).join(" to ");
  const title =
    b.status === "cancelled" ? "This booking was cancelled"
    : b.status === "done" ? (isSelfDrive(b) ? "Thanks for renting with us" : "Thanks for riding with us")
    : b.driverName ? "Your driver is ready"
    : b.priceAed && !b.customerConfirmedAt && !b.paidAt ? "Your quote is ready"
    : b.customerConfirmedAt || b.paidAt ? "Your booking" : "Your booking is in";
  return (
    <Shell
      photo={pic.src}
      photoLine={pic.line}
      title={title}
      sub={b.car || trip || b.what || "Keep this page. It updates by itself."}
      card={<RideLiveCard head ride={rideLive(b)} k={k} />}
      name={b.mode === "rental" ? "Your car" : "Your trip"}
      facts={[["Pick-up", b.from], [b.mode === "monthly" ? "Work or school" : "Drop-off", b.to], ["Service", b.what], ["When", b.mode === "monthly" ? "Every working day" : when || "We agree the day on WhatsApp"], ["For", b.duration], ["Flight", b.flight], ["Car", b.car], ["Note", b.note]]}
    >
      {b.flight && <Link href={`/flights?flight=${encodeURIComponent(b.flight)}${b.date ? `&date=${b.date}` : ""}`} className={plain}>Follow flight {b.flight}</Link>}
      <a href={ridesWhatsapp(`Hi Stayshay, about my booking ${b.id}: `)} target="_blank" rel="noopener noreferrer" className={green}>Change something on WhatsApp</a>
    </Shell>
  );
}

async function Home({ r, k }: { r: Reservation; k: string }) {
  const l = (await getListingsForAdmin()).find((x) => x.id.toUpperCase() === r.listingId.toUpperCase());
  const area = AREA_BY_SLUG.get(r.areaSlug)?.name ?? r.areaSlug;
  const over = r.status === "cancelled" || r.status === "refunded";
  const day = longDay(r.moveIn);
  const canPay = r.status === "pending_payment" && r.checkoutUrl && Date.now() - Date.parse(r.createdAt) < 23 * 3_600_000;
  const yes = !!r.renterConfirmedAt;
  const title = over ? "This reservation was cancelled" : r.status === "moved_in" ? "Welcome home" : yes ? "You confirmed your move" : r.status === "pending_payment" ? "One step left" : r.ownerOkAt ? "Your home is ready for you" : "Your reservation is in";
  return (
    <Shell
      photo={l?.photos[0]}
      title={title}
      sub={`${r.listingTitle}, ${area}`}
      card={
        <div className="rounded-[16px] border border-line bg-white p-4 text-ink">
          <p className="flex items-baseline justify-between gap-3">
            <b className="text-[16px]">{over ? "Cancelled" : r.status === "moved_in" ? "Moved in" : `Move in ${day}`}</b>
            <span className="text-[14px] text-ink-2">Ref {r.id}</span>
          </p>
          <p className="font-figure mt-3 text-[28px] font-bold leading-none tracking-[-0.02em]">AED {r.rentAed.toLocaleString("en-US")}<span className="text-[14px] font-semibold text-ink-2"> a month</span></p>
          {over ? (
            <p className="mt-3 text-[16px] text-ink-2">Message us on WhatsApp and we help you find another home.</p>
          ) : r.status === "moved_in" ? null : r.status === "pending_payment" ? (
            canPay ? (
              <a href={r.checkoutUrl!} className="mt-4 flex h-[52px] items-center justify-center rounded-[12px] bg-brand text-[16px] font-bold text-white">Pay AED {r.feeAed.toLocaleString("en-US")} to reserve</a>
            ) : (
              <p className="mt-3 text-[16px] text-ink-2">The payment page has closed and nothing was charged there. Message us if you still want this home.</p>
            )
          ) : r.ownerOkAt ? (
            <ConfirmBooking id={r.id} k={k} seen={r.moveIn} done={yes} note={`The owner says it is free. Tap to confirm you move in on ${day}. Nothing is charged when you tap.`}>
              You confirmed. We agree the time and the keys with you on WhatsApp.
            </ConfirmBooking>
          ) : (
            <p className="mt-3 text-[16px] leading-snug text-ink-2">We are asking the owner if it is still free. When they say yes, you confirm here with one tap.</p>
          )}
        </div>
      }
      name="Your home"
      facts={[["Home", r.listingTitle], ["Area", area], ["Move in", day], ["Rent", `AED ${r.rentAed.toLocaleString("en-US")} a month`], ["Reservation", r.paidAt ? `AED ${r.feeAed.toLocaleString("en-US")} paid` : r.feeAed ? `AED ${r.feeAed.toLocaleString("en-US")}, not paid yet` : "Free"], ["Note", r.note]]}
    >
      {l && !over && <Link href={`/listing/${r.listingId.toLowerCase()}`} className={plain}>See all photos</Link>}
      <a href={stayshayWhatsapp(`Hi Stayshay, about my reservation ${r.id}: `)} target="_blank" rel="noopener noreferrer" className={green}>Change something on WhatsApp</a>
    </Shell>
  );
}
