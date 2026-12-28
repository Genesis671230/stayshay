"use client";

import { PhoneField } from "@/components/phone-field";
import { trackLead } from "@/components/analytics";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { Listing } from "@stayshay/core/src/client.ts";
import { Lock, ShieldCheck, X } from "lucide-react";
import { useMe } from "./quick-signin";
import { track } from "./analytics";
import { FormSuccess, WaInstead } from "./form-success";
import { FEE_TERMS, reservationFee } from "@/lib/reserve-fee";

const field = "h-12 w-full rounded-[12px] border border-line-strong bg-white px-3.5 text-[15px] text-ink outline-none focus:border-ink";

/** "Reserve now": name, WhatsApp, email, move-in → Stripe Checkout (or instant for free bed-space reservations). */
export function ReserveButton({ listing, className = "", label }: { listing: Listing; className?: string; label?: string }) {
  const fee = reservationFee(listing);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (new URLSearchParams(location.search).get("reserve") === "1") setOpen(true);
  }, []);
  if (fee === null) return null;
  return (
    <>
      <button
        onClick={() => {
          setOpen(true);
          track("begin_checkout", { method: "reserve", listing_id: listing.id, value: fee, currency: "AED" });
        }}
        className={className || "flex h-13 w-full items-center justify-center gap-2 rounded-[14px] bg-[#158256] py-3.5 text-[16px] font-semibold text-white hover:brightness-110"}
      >
        <Lock className="size-4" /> {label ?? (fee === 0 ? "Reserve now · free" : `Reserve now · AED ${fee.toLocaleString("en-US")}`)}
      </button>
      {open && createPortal(<ReserveSheet listing={listing} fee={fee} onClose={() => setOpen(false)} />, document.body)}
    </>
  );
}

function ReserveSheet({ listing, fee, onClose }: { listing: Listing; fee: number; onClose: () => void }) {
  const { me } = useMe();
  const today = new Date().toISOString().slice(0, 10);
  const [f, setF] = useState({ name: "", phone: "", email: "", moveIn: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ id: string; link?: string } | null>(null);

  useEffect(() => {
    if (me) setF((x) => ({ ...x, name: x.name || me.name, email: x.email || me.email, phone: x.phone || (me.phone ? `+${me.phone}` : "") }));
  }, [me]);
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    const r = await fetch("/api/reserve", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ listingId: listing.id, ...f, channel: "web" }) }).catch(() => null);
    const j = await r?.json().catch(() => null);
    if (j?.ok && j.paymentUrl) {
      track("add_payment_info", { method: "reserve", listing_id: listing.id, value: fee, currency: "AED" });
      window.location.href = j.paymentUrl;
      return;
    }
    setBusy(false);
    if (j?.ok) {
      trackLead("reservation", { listing_id: listing.id });
      return setDone({ id: j.reservationId, link: j.bookingUrl });
    }
    setErrors(j?.errors ?? { form: "Payments are briefly unavailable. Please WhatsApp us and we’ll hold it for you." });
  }

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF((x) => ({ ...x, [k]: e.target.value }));
  const err = (k: string) => (errors[k] ? <span className="mt-1 block text-[12px] font-medium text-red-600">{errors[k]}</span> : null);

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/50 sm:items-center" onClick={onClose}>
      <div className="max-h-[94vh] w-full max-w-[460px] overflow-y-auto rounded-t-[22px] bg-white p-5 pb-8 sm:rounded-[22px]" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Reserve this place">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#158256]">Reserve before someone else does</p>
            <h2 className="mt-1 text-[19px] font-bold leading-snug text-ink">{listing.title}</h2>
          </div>
          <button onClick={onClose} aria-label="Close" className="grid size-9 shrink-0 place-items-center rounded-full hover:bg-surface">
            <X className="size-4" />
          </button>
        </div>
        {done ? (
          <FormSuccess className="mt-5" title="Reservation received" refId={done.id} wa={`Hi Stayshay, I just reserved ${listing.title}. Ref ${done.id}.`} kind="reserve" label={`${done.id} ${listing.title}`} extra={done.link && <a href={done.link} className="mt-5 flex h-[52px] items-center justify-center rounded-[12px] border border-line-strong text-[16px] font-bold">Open your booking</a>}>
            The team will WhatsApp you within a few hours to confirm the viewing and move-in.
          </FormSuccess>
        ) : (
          <form onSubmit={submit} className="mt-4 space-y-3">
            <div className="flex items-center justify-between rounded-[14px] bg-surface px-4 py-3 text-[14px]">
              <span className="text-ink-2">{fee === 0 ? "Reservation" : listing.type === "studio" ? "Reservation deposit (10% of 1 month)" : "Reservation admin fee"}</span>
              <b className="font-figure text-[18px] text-ink">{fee === 0 ? "Free" : `AED ${fee.toLocaleString("en-US")}`}</b>
            </div>
            <label className="block">
              <span className="mb-1 block text-[13px] font-semibold">Full name</span>
              <input value={f.name} onChange={set("name")} autoComplete="name" className={field} />
              {err("name")}
            </label>
            <label className="block">
              <span className="mb-1 block text-[13px] font-semibold">WhatsApp number</span>
              <PhoneField value={f.phone} onChange={(phone) => setF((x) => ({ ...x, phone }))} />
              {err("phone")}
            </label>
            <label className="block">
              <span className="mb-1 block text-[13px] font-semibold">Email (for your receipt)</span>
              <input value={f.email} onChange={set("email")} type="email" autoComplete="email" className={field} />
              {err("email")}
            </label>
            <label className="block">
              <span className="mb-1 block text-[13px] font-semibold">Move-in date</span>
              <input value={f.moveIn} onChange={set("moveIn")} type="date" min={today} className={field} />
              {err("moveIn")}
            </label>
            {err("form")}
            {err("listing")}
            <button disabled={busy} className="flex h-13 w-full items-center justify-center gap-2 rounded-[14px] bg-[#158256] py-3.5 text-[16px] font-semibold text-white disabled:opacity-60">
              <Lock className="size-4" /> {busy ? "One moment…" : fee === 0 ? "Reserve now" : `Pay AED ${fee.toLocaleString("en-US")} & reserve`}
            </button>
            <WaInstead text={`Hi Stayshay, I'd like to reserve ${listing.title} (ref ${listing.id}).`} kind="reserve" label={`form: ${listing.id}`} />
            <p className="flex items-start gap-2 text-[12.5px] leading-snug text-muted">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[#158256]" /> {fee === 0 ? "No payment needed. We confirm with the owner and WhatsApp you." : `${FEE_TERMS} Secure card payment by Stripe.`}
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
