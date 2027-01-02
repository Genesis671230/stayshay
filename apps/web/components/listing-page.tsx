"use client";

import Image from "next/image";
import { trackLead } from "./analytics";
import { ReserveButton } from "./reserve";
import { reservationFee } from "@/lib/reserve-fee";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { confirmedLabel, validateInquiry, whatsappMessage, type InquiryErrors, type Listing } from "@stayshay/core/src/client.ts";
import { Icon, aed } from "./ui";
import { stayshayWhatsapp } from "@/lib/contact";
import { pingWa } from "./wa-button";
import { RefField } from "./ref-field";
import { track } from "./analytics";
import { QuickSignIn, useMe } from "./quick-signin";
import { PhoneField } from "./phone-field";

const ListingMap = dynamic(() => import("./map-view").then((m) => m.ListingMap), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-surface" />,
});

/**
 * Phones: the map starts frozen so a finger on it scrolls the page; "Tap to explore" unlocks it.
 * "Open in Maps" searches the area by name, never the exact address (shared only after contact).
 */
export function LocationMap({ listing, areaName }: { listing: Listing; areaName?: string }) {
  const [touch, setTouch] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  useEffect(() => setTouch(window.matchMedia("(pointer: coarse)").matches), []);
  const locked = touch && !unlocked;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${areaName ?? listing.areaName ?? ""}${listing.metro ? ` ${listing.metro} metro station` : ""}, ${listing.city ?? "Dubai"}`)}`;
  return (
    <div>
      <div className="relative h-[340px] overflow-hidden rounded-[18px] border border-line">
        <ListingMap listing={listing} locked={locked} />
        {locked && (
          <button
            type="button"
            onClick={() => {
              setUnlocked(true);
              track("map_unlock", { id: listing.id });
            }}
            className="absolute inset-0 z-[500] flex items-end justify-center bg-gradient-to-t from-black/25 via-transparent to-transparent pb-4"
            aria-label="Tap to explore the map"
          >
            <span className="flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-[14px] font-bold text-ink shadow-lg">
              <Icon name="map" size={16} /> Tap to explore the map
            </span>
          </button>
        )}
        {touch && unlocked && (
          <button type="button" onClick={() => setUnlocked(false)} className="absolute bottom-3 left-3 z-[500] rounded-full bg-white px-3.5 py-2 text-[13px] font-semibold text-ink shadow-md">
            Done
          </button>
        )}
      </div>
      <a href={mapsUrl} target="_blank" rel="noopener" onClick={() => track("map_open_google", { id: listing.id })} className="mt-3 inline-flex items-center gap-2 rounded-full border border-line-strong px-4 py-2.5 text-[14px] font-semibold text-ink hover:border-ink">
        <Icon name="pin" size={15} /> Open the area in Google Maps
      </a>
    </div>
  );
}

/* ---------- Gallery: 1 + 4 grid (video tour as a tile), full-screen viewer ---------- */

type Media = { kind: "photo"; src: string } | { kind: "video"; src: string; poster: string | null };

export function PhotoGrid({ listing }: { listing: Listing }) {
  const [open, setOpen] = useState<number | null>(null);
  const vids: Media[] = (listing.videos ?? []).map((v) => ({ kind: "video", src: v.src, poster: v.poster }));
  const pics: Media[] = listing.photos.map((src) => ({ kind: "photo", src }));
  // Cover photo first, then the video tour(s), then the rest of the photos.
  const media: Media[] = pics.length ? [pics[0], ...vids, ...pics.slice(1)] : vids;
  const tiles = media.slice(0, 5);
  const firstVideo = media.findIndex((m) => m.kind === "video");

  return (
    <>
      <div
        className={`relative grid h-[300px] grid-cols-1 gap-2 overflow-hidden rounded-[22px] sm:h-[440px] ${
          tiles.length >= 5 ? "md:grid-cols-4 md:grid-rows-2" : tiles.length >= 2 ? `md:grid-cols-[2fr_1fr] ${tiles.length === 2 ? "md:grid-rows-1" : tiles.length === 3 ? "md:grid-rows-2" : "md:grid-rows-3"}` : ""
        }`}
      >
        {tiles.map((m, i) => (
          <button
            key={m.src}
            onClick={() => setOpen(i)}
            className={`group relative overflow-hidden bg-surface ${
              i === 0 ? (tiles.length >= 5 ? "md:col-span-2 md:row-span-2" : tiles.length >= 2 ? "md:row-span-full" : "") : "hidden md:block"
            }`}
            aria-label={m.kind === "video" ? "Play video tour" : `Open photo ${i + 1}`}
          >
            {m.kind === "photo" ? (
              <Image src={m.src} alt={`${listing.title}, photo ${i + 1}`} fill priority={i === 0} sizes={i === 0 ? "(min-width:768px) 60vw, 100vw" : "30vw"} className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
            ) : (
              <VideoTile media={m} />
            )}
          </button>
        ))}
        <div className="absolute bottom-3 right-3 flex gap-2">
          {firstVideo >= 0 && (
            <button onClick={() => setOpen(firstVideo)} className="flex h-9 items-center gap-2 rounded-full bg-brand px-3.5 text-[13px] font-semibold text-white shadow-[0_8px_20px_-8px_rgb(18_61_46/0.8)] transition-transform hover:scale-[1.03]">
              <span className="grid size-5 place-items-center rounded-full bg-white/20">
                <svg viewBox="0 0 24 24" className="ml-px size-2.5" fill="currentColor"><path d="M7 4.5v15l13-7.5Z" /></svg>
              </span>
              Video tour
            </button>
          )}
          {listing.photos.length > 1 && (
            <button onClick={() => setOpen(0)} className="flex h-9 items-center gap-2 rounded-full border border-brand/10 bg-white px-3.5 text-[13px] font-medium shadow-sm">
              <Icon name="grid" size={15} /> All {listing.photos.length} photos
            </button>
          )}
        </div>
      </div>
      {open != null && <Lightbox media={media} start={open} listing={listing} onClose={() => setOpen(null)} />}
    </>
  );
}

/** Grid tile for a video: poster, quietly plays on hover, a glowing play button. */
function VideoTile({ media }: { media: Extract<Media, { kind: "video" }> }) {
  const [hover, setHover] = useState(false);
  return (
    <span className="absolute inset-0 block" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {media.poster && <img src={media.poster} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />}
      {hover && <video src={media.src} muted loop autoPlay playsInline className="absolute inset-0 h-full w-full object-cover" />}
      <span className="absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,rgb(11_42_31/0.7))]" />
      <span className="play-ring absolute left-1/2 top-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-brand shadow-xl transition-transform group-hover:scale-110">
        <svg viewBox="0 0 24 24" className="ml-0.5 size-5" fill="currentColor"><path d="M7 4.5v15l13-7.5Z" /></svg>
      </span>
    </span>
  );
}

function Lightbox({ media, start, listing, onClose }: { media: Media[]; start: number; listing: Listing; onClose: () => void }) {
  const title = listing.title;
  const [i, setI] = useState(start);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") setI((x) => Math.min(media.length - 1, x + 1));
      if (e.key === "ArrowLeft") setI((x) => Math.max(0, x - 1));
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [media.length, onClose]);
  const m = media[i];
  // Swipe (phones) and tap the left/right third of the photo to move; the click map showed people tapping and
  // swiping the open photo with nothing happening (Dec 21).
  const touchAt = useRef<{ x: number; y: number; t: number } | null>(null);
  const go = (d: number) => setI((x) => Math.min(media.length - 1, Math.max(0, x + d)));
  const onDown = (e: React.PointerEvent) => {
    touchAt.current = { x: e.clientX, y: e.clientY, t: Date.now() };
  };
  const onUp = (e: React.PointerEvent) => {
    const s0 = touchAt.current;
    touchAt.current = null;
    if (!s0 || m.kind === "video" || (e.target as Element).closest("button")) return;
    const dx = e.clientX - s0.x;
    const dy = e.clientY - s0.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) return go(dx < 0 ? 1 : -1);
    if (dy > 90 && Math.abs(dy) > Math.abs(dx)) return onClose();
    if (Math.abs(dx) < 10 && Math.abs(dy) < 10 && Date.now() - s0.t < 600) {
      const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
      const at = (e.clientX - r.left) / r.width;
      if (at < 0.33) go(-1);
      else if (at > 0.67) go(1);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[60] flex flex-col bg-black" role="dialog" aria-modal="true" aria-label="Photos and video">
      <div className="flex items-center justify-between px-4 py-3 text-white">
        <span className="font-figure text-[14px]">
          {i + 1} / {media.length}
          {m.kind === "video" && <span className="ml-2 rounded-full bg-white/15 px-2 py-0.5 text-[11.5px] font-semibold">Video tour</span>}
        </span>
        <button onClick={onClose} aria-label="Close" className="flex h-10 w-10 items-center justify-center rounded-[12px] hover:bg-white/10">
          <Icon name="close" />
        </button>
      </div>
      <div className="relative flex-1 touch-pan-y select-none" onPointerDown={onDown} onPointerUp={onUp} data-track="photo viewer">
        {m.kind === "photo" ? (
          <Image src={m.src} alt={`${title}, photo ${i + 1}`} fill sizes="100vw" className="object-contain" />
        ) : (
          <video key={m.src} src={m.src} poster={m.poster ?? undefined} controls autoPlay playsInline className="absolute inset-0 h-full w-full object-contain" />
        )}
        {i > 0 && (
          <button onClick={() => setI(i - 1)} aria-label="Previous" className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white text-ink">
            <Icon name="chevron-left" />
          </button>
        )}
        {i < media.length - 1 && (
          <button onClick={() => setI(i + 1)} aria-label="Next" className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white text-ink">
            <Icon name="chevron-right" />
          </button>
        )}
      </div>
      <div className="snap-x-strip snap-photos flex gap-2 overflow-x-auto px-4 py-3">
        {media.map((p, j) => (
          <button key={p.src} onClick={() => setI(j)} className={`relative h-14 w-20 shrink-0 overflow-hidden rounded-[6px] bg-white/10 ${j === i ? "ring-2 ring-white" : "opacity-60"}`}>
            {p.kind === "photo" ? (
              <Image src={p.src} alt="" fill sizes="80px" className="object-cover" />
            ) : (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {p.poster && <img src={p.poster} alt="" className="absolute inset-0 h-full w-full object-cover" />}
                <span className="absolute inset-0 grid place-items-center bg-black/30 text-white">
                  <svg viewBox="0 0 24 24" className="size-4" fill="currentColor"><path d="M7 4.5v15l13-7.5Z" /></svg>
                </span>
              </>
            )}
          </button>
        ))}
      </div>
      {/* Half of listing visitors open the photos (Dec 28) and had no way to act from here. */}
      <div className="flex items-center justify-between gap-4 bg-white px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 md:justify-center md:gap-10">
        <p className="min-w-0 leading-tight text-ink">
          <span className="block whitespace-nowrap text-[18px] font-bold">{aed(listing.priceAed)}</span>
          <span className="block truncate text-[14px] text-ink-2">a month{listing.billsIncluded ? ", bills included" : ""}</span>
        </p>
        <a
          href={stayshayWhatsapp(whatsappMessage(listing, {}), { listing: listing.id })}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => pingWa("photos", `${listing.id} · ${listing.title}`)}
          className="inline-flex h-12 shrink-0 items-center gap-2 rounded-[12px] bg-whatsapp px-5 text-[16px] font-bold text-white"
        >
          <Icon name="whatsapp" size={18} /> Ask to visit
        </a>
      </div>
    </div>,
    document.body,
  );
}

/* ---------- Viewing funnel: when → who → hand-off ---------- */

const input = "w-full rounded-[12px] border border-line bg-white px-3 py-2.5 text-[15px] focus:border-brand focus:outline-none";

/** Back from Google sign-in mid-booking: ?book=1&movein=…&people=… resumes at step 2. */
function resumeParams() {
  if (typeof window === "undefined") return null;
  const p = new URLSearchParams(window.location.search);
  return p.get("book") === "1" ? { moveIn: p.get("movein") ?? "", people: p.get("people") ?? "1" } : null;
}

export function ViewingFunnel({ listing }: { listing: Listing }) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [f, setF] = useState({ moveIn: "", people: "1", name: "", phone: "", message: "" });
  const [ref, setRef] = useState("");
  const [errors, setErrors] = useState<InquiryErrors>({});
  const [busy, setBusy] = useState(false);
  const [editContact, setEditContact] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [pickDate, setPickDate] = useState(false);
  const { me, google } = useMe();
  const today = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    const r = resumeParams();
    if (r && /^\d{4}-\d{2}-\d{2}$/.test(r.moveIn)) {
      setF((x) => ({ ...x, moveIn: r.moveIn, people: r.people }));
      setStep(2);
      setShowForm(true);
    }
  }, []);

  // Signed in: their name and number fill in by themselves.
  useEffect(() => {
    if (me) setF((x) => ({ ...x, name: x.name || me.name, phone: x.phone || (me.phone ? `+${me.phone}` : "") }));
  }, [me]);
  const known = !!(me && me.phone && !editContact);
  const resumeUrl = `/listing/${listing.id.toLowerCase()}?book=1&movein=${f.moveIn}&people=${f.people}`;

  const next = () => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(f.moveIn)) return setErrors({ moveIn: "Pick a move-in date" });
    setErrors({});
    setStep(2);
  };

  const send = async () => {
    const msg = [f.people !== "1" ? `${f.people} people` : "", f.message].filter(Boolean).join(". ");
    const check = validateInquiry({ listingId: listing.id, name: f.name, phone: f.phone, moveIn: f.moveIn, budget: listing.priceAed, message: msg });
    setErrors(check.errors);
    if (!check.ok || !check.value) return;
    const tab = window.open("about:blank", "_blank");
    setBusy(true);
    const saved = await fetch("/api/inquiry", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...check.value, via: "whatsapp", refCode: ref || undefined }) }).catch(() => null);
    if (saved?.ok) trackLead("inquiry", { place_type: listing.type, area: listing.areaSlug, listing_id: listing.id, value: listing.priceAed, currency: "AED" });
    setBusy(false);
    setStep(3);
    const url = stayshayWhatsapp(whatsappMessage(listing, { ...check.value, message: [check.value.message, ref && `Referral code: ${ref}`].filter(Boolean).join(". ") }), { listing: listing.id });
    if (tab) tab.location.href = url;
    else window.location.href = url;
  };

  const err = (k: keyof InquiryErrors) => (errors[k] ? <span className="mt-1 block text-[12px] text-warn">{errors[k]}</span> : null);

  return (
    <div>
      <div className="flex items-baseline justify-between">
        <p>
          {listing.priceMaxAed ? <span className="text-[14px] text-muted">From </span> : null}
          <span className="font-figure text-[26px] font-semibold">{aed(listing.priceAed)}</span>
          <span className="text-[14px] text-muted"> / month</span>
        </p>
        {listing.billsIncluded && <span className="text-[12.5px] text-verified">Bills included</span>}
      </div>
      {confirmedLabel(listing) && <p className="mt-1 text-[12.5px] font-medium text-verified">✓ {confirmedLabel(listing)}</p>}
      <div className="mt-3 grid grid-cols-2 gap-px overflow-hidden rounded-[12px] border border-line bg-line text-[13px]">
        <div className="bg-white px-3 py-2">
          <span className="block text-muted">Deposit</span>
          <span className="font-figure font-semibold">{listing.deposit ? aed(listing.deposit) : listing.termsAsk ? "Ask us" : "None"}</span>
        </div>
        <div className="bg-white px-3 py-2">
          <span className="block text-muted">Upfront cost</span>
          <span className="font-figure font-semibold">{listing.upfrontCost ? aed(listing.upfrontCost) : listing.termsAsk ? "Ask us" : "None"}</span>
        </div>
      </div>

      <div className="mt-5">
        <ReserveButton listing={listing} />
      </div>
      <a
        href={stayshayWhatsapp(whatsappMessage(listing, {}), { listing: listing.id })}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => {
          pingWa("listing", `${listing.id} · ${listing.title}`);
        }}
        className="mt-3 flex h-13 w-full items-center justify-center gap-2 rounded-[14px] bg-whatsapp py-3.5 text-[16px] font-semibold text-white"
      >
        <Icon name="whatsapp" size={20} /> WhatsApp about this place
      </a>
      <p className="mt-2 text-center text-[12.5px] text-muted">One tap. No forms. We reply with photos, availability and a viewing time.</p>
      {!showForm && (
        <button onClick={() => setShowForm(true)} className="mt-3 w-full text-[13.5px] font-medium text-ink-2 underline underline-offset-4">
          Or claim a free viewing in 2 taps
        </button>
      )}
      {showForm && (<>
      <ol className="mt-5 flex items-center gap-2 text-[12px]" aria-label="Steps">
        {["When", "You", "Viewing"].map((label, i) => (
          <li key={label} className="flex flex-1 items-center gap-2">
            <span className={`h-1 flex-1 rounded-full ${i + 1 <= step ? "bg-brand" : "bg-line"}`} />
            <span className={i + 1 === step ? "font-medium text-ink" : "text-muted"}>{label}</span>
          </li>
        ))}
      </ol>

      {step === 1 && (
        <div className="step-in mt-4 space-y-4">
          {/* The offer, in plain truths about this listing. */}
          <div className="rounded-[16px] bg-[linear-gradient(135deg,#f2faf5,#e6f6ec)] p-3.5 ring-1 ring-[#cfeedd]">
            <p className="text-[11.5px] font-bold uppercase tracking-[0.1em] text-fresh">Your viewing offer</p>
            <ul className="mt-1.5 grid gap-1 text-[13.5px] font-semibold text-ink">
              <li className="flex items-center gap-2"><Icon name="check" size={14} className="text-verified" /> Free viewing, booked for you</li>
              <li className="flex items-center gap-2"><Icon name="check" size={14} className="text-verified" /> Pay nothing before you see it</li>
            </ul>
          </div>
          <div>
            <span className="mb-1.5 block text-[13px] font-semibold text-ink">When do you want to move in?</span>
            <div className="grid grid-cols-2 gap-2">
              {(["Today", "This week", "Next month", "Pick a date"] as const).map((q, i) => {
                const d = new Date();
                d.setDate(d.getDate() + [0, 7, 30, 0][i]);
                const iso = d.toISOString().slice(0, 10);
                const isPick = q === "Pick a date";
                const on = isPick ? pickDate || (!!f.moveIn && !["Today", "This week", "Next month"].some((_, k) => { const x = new Date(); x.setDate(x.getDate() + [0, 7, 30][k]); return x.toISOString().slice(0, 10) === f.moveIn; })) : f.moveIn === iso && !pickDate;
                return (
                  <button
                    key={q}
                    type="button"
                    onClick={() => {
                      if (isPick) setPickDate(true);
                      else {
                        setPickDate(false);
                        setF({ ...f, moveIn: iso });
                        setErrors({});
                      }
                    }}
                    className={`h-12 rounded-[12px] border text-[14px] font-semibold transition active:scale-[0.97] ${on ? "border-brand bg-brand text-white shadow-[0_8px_18px_-10px_rgb(18_61_46/0.8)]" : "border-line bg-white text-ink hover:border-ink"}`}
                  >
                    {q}
                  </button>
                );
              })}
            </div>
            {pickDate && <input type="date" min={today} autoFocus className={`step-in mt-2 ${input}`} value={f.moveIn} onChange={(e) => setF({ ...f, moveIn: e.target.value })} aria-label="Move-in date" />}
            {err("moveIn")}
          </div>
          <div>
            <span className="mb-1.5 block text-[13px] font-semibold text-ink">Who’s moving in?</span>
            <div className="grid grid-cols-3 gap-2">
              {([["1", "Just me"], ["2", "Couple / 2"], ["3", "3 or more"]] as const).map(([v, l]) => (
                <button key={v} type="button" onClick={() => setF({ ...f, people: v })} className={`h-12 rounded-[12px] border text-[13.5px] font-semibold transition active:scale-[0.97] ${f.people === v ? "border-brand bg-brand text-white" : "border-line bg-white text-ink hover:border-ink"}`}>
                  {l}
                </button>
              ))}
            </div>
          </div>
          <button onClick={next} className={`flex h-13 w-full items-center justify-center gap-2 rounded-[14px] py-3.5 text-[15.5px] font-bold text-white transition ${f.moveIn ? "bg-brand shadow-[0_12px_26px_-12px_rgb(18_61_46/0.9)]" : "bg-brand/50"}`}>
            Claim my free viewing <Icon name="arrow-right" size={16} />
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="step-in mt-4 space-y-3">
          <p className="text-[13px] text-ink-2">
            Almost done: {f.moveIn && new Date(f.moveIn + "T12:00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })} · {f.people === "1" ? "just you" : f.people === "2" ? "2 people" : "3 or more"}.{" "}
            <button type="button" onClick={() => setStep(1)} className="font-semibold text-brand underline underline-offset-2">Edit</button>
          </p>
          {known ? (
            <div className="flex items-center gap-3 rounded-[14px] bg-mint px-3.5 py-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white text-[14px] font-bold text-brand">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {me?.picture ? <img src={me.picture} alt="" className="h-full w-full object-cover" referrerPolicy="no-referrer" /> : me?.name[0]}
              </span>
              <span className="min-w-0 flex-1 text-[13.5px]">
                <span className="block font-semibold text-ink">Booking as {me?.name}</span>
                <span className="block text-muted">+{me?.phone}</span>
              </span>
              <button onClick={() => setEditContact(true)} className="text-[12.5px] font-semibold text-brand underline">
                Change
              </button>
            </div>
          ) : (
            <>
              {!me && <QuickSignIn next={resumeUrl} google={google} />}
              <label className="block">
                <span className="mb-1 block text-[12.5px] font-medium">Your name</span>
                <input className={input} autoComplete="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
                {err("name")}
              </label>
              <label className="block">
                <span className="mb-1 block text-[12.5px] font-medium">WhatsApp number</span>
                <PhoneField value={f.phone} onChange={(phone) => setF({ ...f, phone })} invalid={!!errors.phone} />
                {err("phone")}
              </label>
            </>
          )}
          <label className="block">
            <span className="mb-1 block text-[12.5px] font-medium">
              Anything to add? <span className="font-normal text-muted">(optional)</span>
            </span>
            <textarea className={`${input} min-h-[64px]`} maxLength={300} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} placeholder="Job, hours, cooking…" />
          </label>
          <RefField value={ref} onChange={setRef} />
          <button onClick={send} disabled={busy} className="flex h-12 w-full items-center justify-center gap-2 rounded-[12px] bg-whatsapp text-[15px] font-medium text-white disabled:opacity-60">
            <Icon name="whatsapp" size={18} /> Request viewing on WhatsApp
          </button>
          <button onClick={() => setStep(1)} className="w-full text-[13px] text-muted underline underline-offset-4">
            Back
          </button>
        </div>
      )}

      {step === 3 && (
        <div className="mt-4 rounded-[16px] bg-verified-bg p-4">
          <p className="flex items-center gap-2 font-medium text-verified">
            <Icon name="check" /> Viewing requested
          </p>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-2">
            Ref {listing.id}. WhatsApp opened with your details. If it didn’t, tap below. Never pay before viewing.
          </p>
          <a href={stayshayWhatsapp(whatsappMessage(listing, { name: f.name, moveIn: f.moveIn }), { listing: listing.id })} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex text-[13.5px] font-medium text-whatsapp underline underline-offset-4">
            Open WhatsApp again
          </a>
        </div>
      )}

      </>)}

      <p className="mt-4 flex items-start gap-2 text-[12px] leading-relaxed text-muted">
        <Icon name="shield" size={14} className="mt-0.5 shrink-0" /> Free to ask and to view. Your number goes only to this lister.
      </p>
    </div>
  );
}

/** Phone: price + button pinned to the bottom, funnel in a sheet. */
export function MobileBookingBar({ listing }: { listing: Listing }) {
  const [open, setOpen] = useState(false);
  // Returning from Google sign-in mid-booking on a phone: reopen the sheet.
  useEffect(() => {
    if (resumeParams() && window.matchMedia("(max-width: 1023px)").matches) setOpen(true);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);
  return (
    <>
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-3 border-t border-line bg-white px-4 py-3 lg:hidden">
        <p className="min-w-0 leading-tight">
          <span className="block whitespace-nowrap text-[18px] font-bold">{aed(listing.priceAed)}</span>
          <span className="block text-[14px] text-ink-2">a month</span>
        </p>
        <span className="flex items-center gap-2">
          {reservationFee(listing) === null ? (
            <button onClick={() => setOpen(true)} className="h-11 rounded-[12px] border border-line px-3.5 text-[13.5px] font-medium text-ink">
              Viewing
            </button>
          ) : (
            <ReserveButton listing={listing} label="Reserve" className="inline-flex h-11 items-center gap-1.5 rounded-[12px] bg-[#158256] px-4 text-[14.5px] font-semibold text-white" />
          )}
          <a
            href={stayshayWhatsapp(whatsappMessage(listing, {}), { listing: listing.id })}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => pingWa("listing", `${listing.id} · ${listing.title}`)}
            className="inline-flex h-11 items-center gap-1.5 rounded-[12px] bg-whatsapp px-4 text-[14.5px] font-semibold text-white"
          >
            <Icon name="whatsapp" size={17} /> WhatsApp
          </a>
        </span>
      </div>
      {open &&
        createPortal(
          <div className="fixed inset-0 z-50 flex items-end bg-black/45 lg:hidden" onClick={() => setOpen(false)}>
            <div className="max-h-[92vh] w-full overflow-y-auto rounded-t-[16px] bg-white p-5 pb-8" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Request viewing">
              <div className="mb-3 flex justify-between">
                <span className="mx-auto h-1 w-10 rounded-full bg-line-strong" />
              </div>
              <ViewingFunnel listing={listing} />
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

export function ShareSave({ listing }: { listing: Listing }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex items-center gap-2">
      <button
        onClick={async () => {
          const url = window.location.href;
          if (navigator.share) await navigator.share({ title: listing.title, url }).catch(() => {});
          else {
            await navigator.clipboard?.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
          }
        }}
        className="flex h-9 items-center gap-1.5 rounded-[12px] px-3 text-[13.5px] underline-offset-4 hover:bg-surface"
      >
        <Icon name="arrow-right" size={14} className="-rotate-45" /> {copied ? "Link copied" : "Share"}
      </button>
      <a href={`mailto:hello@stayshay.com?subject=${encodeURIComponent(`Report listing ${listing.id}`)}`} className="flex h-9 items-center gap-1.5 rounded-[12px] px-3 text-[13.5px] hover:bg-surface">
        <Icon name="flag" size={14} /> Report
      </a>
    </div>
  );
}
