"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AMENITY_LABEL, AREAS, AREA_BY_SLUG, TYPE_LABEL, parseListingMessage, type Amenity, type Listing, type ListingType } from "@stayshay/core/src/client.ts";
import { AreaCombobox } from "./search-bar";
import { Icon, Logo, aed } from "./ui";

const field = "w-full rounded-[12px] border border-line bg-white px-3.5 py-2.5 text-[14.5px] focus:border-brand focus:outline-none";
const TYPES: ListingType[] = ["bed_space", "partition", "room", "studio", "roommate"];

export function AdminLogin() {
  const router = useRouter();
  const [pw, setPw] = useState("");
  const [error, setError] = useState("");
  return (
    <main className="flex min-h-screen items-center justify-center bg-surface px-4">
      <form
        className="w-full max-w-[380px] rounded-[24px] bg-white p-7 shadow-[0_20px_60px_rgb(0_0_0/0.08)]"
        onSubmit={async (e) => {
          e.preventDefault();
          const res = await fetch("/api/admin/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ password: pw }) });
          const j = await res.json().catch(() => ({}));
          if (res.ok) router.refresh();
          else setError(j.error ?? "Could not sign in");
        }}
      >
        <Logo />
        <h1 className="mt-6 text-[22px] font-bold">Admin</h1>
        <p className="mt-1 text-[14px] text-muted">Create listings from details listers send on WhatsApp.</p>
        <input type="password" autoFocus className={`${field} mt-5`} placeholder="Admin password" value={pw} onChange={(e) => setPw(e.target.value)} />
        {error && <p className="mt-2 text-[13px] text-warn">{error}</p>}
        <button className="mt-4 h-11 w-full rounded-[12px] bg-brand text-[15px] font-semibold text-white">Sign in</button>
      </form>
    </main>
  );
}

export type Draft = Partial<Listing> & { amenities: Amenity[] };

export const EMPTY: Draft = {
  type: "bed_space",
  title: "",
  areaSlug: "",
  priceAed: undefined,
  deposit: 0,
  upfrontCost: 0,
  billsIncluded: true,
  gender: "any",
  occupancy: "single",
  bedsInRoom: 2,
  bedsAvailable: 1,
  amenities: ["wifi", "ac", "kitchen", "washer"],
  availability: "Ready to move",
  minimumStay: "1 month",
  noticePeriod: "1 month",
  bathroom: "Shared Bathroom",
  sleepingSet: "Full Sleeping Set",
  listerName: "",
  listerPhone: "",
  verifiedLister: false,
  compliance: { landlordConsent: false, dmPermit: false },
  description: "",
  photos: [],
  status: "live",
};

export function ListingForm({ initial, onSaved, onCancel }: { initial: Draft; onSaved: (l: Listing) => void; onCancel: () => void }) {
  const [d, setD] = useState<Draft>(initial);
  const [files, setFiles] = useState<File[]>([]);
  const [vids, setVids] = useState<{ token: string; src: string; poster: string | null }[]>([]);
  const [vidBusy, setVidBusy] = useState("");
  const [paste, setPaste] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const area = d.areaSlug ? AREA_BY_SLUG.get(d.areaSlug) ?? null : null;
  const previews = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files]);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));

  const fill = () => {
    const p = parseListingMessage(paste, AREAS);
    setD((x) => ({
      ...x,
      ...(p.type && { type: p.type }),
      ...(p.title && { title: p.title }),
      ...(p.areaSlug && { areaSlug: p.areaSlug }),
      ...(p.priceAed && { priceAed: p.priceAed }),
      ...(p.deposit != null && { deposit: p.deposit }),
      ...(p.billsIncluded != null && { billsIncluded: p.billsIncluded, utilities: p.billsIncluded ? "All Utilities Included" : x.utilities }),
      ...(p.gender && { gender: p.gender }),
      ...(p.metro && { metro: p.metro }),
      ...(p.listerPhone && { listerPhone: p.listerPhone }),
      ...(p.description && { description: p.description }),
    }));
  };

  const addVideo = async (file: File | undefined) => {
    if (!file) return;
    if ((d.videos?.length ?? 0) + vids.length >= 3) return setError("Up to 3 videos per listing.");
    setError("");
    setVidBusy(`Uploading ${file.name}… (large videos take a minute)`);
    const fd = new FormData();
    fd.set("video", file);
    const res = await fetch("/api/listings/video", { method: "POST", body: fd }).catch(() => null);
    const j = res ? await res.json().catch(() => ({})) : {};
    setVidBusy("");
    if (!res?.ok || !j.token) return setError(j.error ?? "Video upload failed");
    setVids((v) => [...v, { token: j.token, src: j.src, poster: j.poster }]);
  };

  const save = async () => {
    setError("");
    if (vidBusy) return setError("Wait for the video to finish uploading.");
    if (!d.title || !d.areaSlug || !(Number(d.priceAed) > 0)) return setError("Title, area and price are required.");
    if (d.sourceUrl && !d.consentAt && (d.status ?? "live") === "live") return setError("This came from a post. Ask the poster on WhatsApp first, tick “Poster said YES”, then publish. Or save it as a Draft for now.");
    setBusy(true);
    const body = new FormData();
    const a = AREA_BY_SLUG.get(d.areaSlug);
    body.set(
      "listing",
      JSON.stringify({
        ...d,
        priceAed: Number(d.priceAed),
        deposit: Number(d.deposit) || 0,
        upfrontCost: Number(d.upfrontCost) || 0,
        building: d.metro ? `Near ${d.metro} Metro` : a?.name ?? "",
        areaName: a?.name,
        city: a?.emirate,
        utilities: d.billsIncluded ? d.utilities || "All Utilities Included" : d.utilities || "Not included",
        videoTokens: vids.map((v) => v.token),
        preferredTenant: d.gender === "female" ? ["Female"] : d.gender === "male" ? ["Male"] : d.occupancy === "couple" ? ["Male", "Female", "Couple"] : ["Male", "Female"],
      }),
    );
    files.forEach((f) => body.append("photos", f));
    const res = await fetch("/api/admin/listings", { method: "POST", body });
    const j = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setError(j.error ?? "Could not save");
    onSaved(j.listing);
  };

  const label = (t: string, el: React.ReactNode, hint?: string) => (
    <label className="block">
      <span className="mb-1 block text-[12.5px] font-semibold">
        {t} {hint && <span className="font-normal text-muted">{hint}</span>}
      </span>
      {el}
    </label>
  );

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
      <div className="space-y-3">
        <div className="rounded-[20px] bg-mint p-5">
          <p className="flex items-center gap-2 text-[14px] font-bold text-brand">
            <Icon name="whatsapp" size={16} /> Paste the lister’s WhatsApp message
          </p>
          <textarea className={`${field} mt-3 min-h-[200px]`} value={paste} onChange={(e) => setPaste(e.target.value)} placeholder={"Partition available in Al Barsha 1\nAED 1,400 all bills included\nLadies only, near Mall of the Emirates metro\nCall 050 123 4567"} />
          <button type="button" onClick={fill} disabled={!paste.trim()} className="mt-3 h-10 w-full rounded-[12px] bg-brand text-[14px] font-semibold text-white disabled:opacity-40">
            Fill the form from this message
          </button>
          <p className="mt-2 text-[12px] text-brand/80">Price, area, type, gender, bills, deposit, metro and phone are picked up. Check every field before publishing.</p>
        </div>
        <ConsentBox d={d} setD={setD} />
        <div className="rounded-[20px] border border-line p-5">
          <p className="text-[13px] font-bold">Photos</p>
          <div className="mt-3 grid grid-cols-4 gap-2">
            {(d.photos ?? []).map((p) => (
              <button key={p} type="button" onClick={() => set("photos", (d.photos ?? []).filter((x) => x !== p))} className="group relative aspect-square overflow-hidden rounded-[10px] bg-surface" title="Remove">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p} alt="" className="h-full w-full object-cover" />
                <span className="absolute inset-0 hidden items-center justify-center bg-black/50 text-white group-hover:flex">
                  <Icon name="close" />
                </span>
              </button>
            ))}
            {previews.map((src, i) => (
              <button key={src} type="button" onClick={() => setFiles(files.filter((_, j) => j !== i))} className="group relative aspect-square overflow-hidden rounded-[10px] bg-surface" title="Remove">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="h-full w-full object-cover" />
                <span className="absolute inset-0 hidden items-center justify-center bg-black/50 text-white group-hover:flex">
                  <Icon name="close" />
                </span>
              </button>
            ))}
            <label className="flex aspect-square cursor-pointer flex-col items-center justify-center rounded-[10px] border border-dashed border-line-strong text-[11.5px] text-muted hover:border-brand hover:text-brand">
              <Icon name="grid" />
              Add
              <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple className="hidden" onChange={(e) => setFiles([...files, ...Array.from(e.target.files ?? [])].slice(0, 12))} />
            </label>
          </div>
          <p className="mt-2 text-[12px] text-muted">Save the photos from WhatsApp, then add them here. JPG/PNG/WebP, up to 8 MB each.</p>
        </div>
        <div className="rounded-[20px] border border-line p-5">
          <p className="text-[13px] font-bold">Video tour <span className="font-normal text-muted">up to 3, MP4 or MOV from a phone, 100 MB, first 90 seconds kept</span></p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {(d.videos ?? []).map((v) => (
              <div key={v.src} className="relative aspect-[3/4] overflow-hidden rounded-[10px] bg-black">
                <video src={v.src} poster={v.poster ?? undefined} className="h-full w-full object-cover" muted playsInline controls preload="metadata" />
                <button type="button" onClick={() => set("videos", (d.videos ?? []).filter((x) => x.src !== v.src))} className="absolute right-1 top-1 grid size-6 place-items-center rounded-full bg-black/60 text-white" title="Remove">
                  <Icon name="close" size={12} />
                </button>
              </div>
            ))}
            {vids.map((v) => (
              <div key={v.token} className="relative aspect-[3/4] overflow-hidden rounded-[10px] bg-black">
                <video src={v.src} poster={v.poster ?? undefined} className="h-full w-full object-cover" muted playsInline controls preload="metadata" />
                <button type="button" onClick={() => setVids(vids.filter((x) => x.token !== v.token))} className="absolute right-1 top-1 grid size-6 place-items-center rounded-full bg-black/60 text-white" title="Remove">
                  <Icon name="close" size={12} />
                </button>
              </div>
            ))}
            {(d.videos?.length ?? 0) + vids.length < 3 && (
              <label className={`flex aspect-[3/4] cursor-pointer flex-col items-center justify-center gap-1 rounded-[10px] border border-dashed border-line-strong text-center text-[11.5px] text-muted hover:border-brand hover:text-brand ${vidBusy ? "pointer-events-none opacity-50" : ""}`}>
                <span className="text-[20px] leading-none">▶</span>
                Add video
                <input type="file" accept="video/mp4,video/quicktime,video/webm,video/x-m4v,video/3gpp" className="hidden" onChange={(e) => { addVideo(e.target.files?.[0]); e.target.value = ""; }} />
              </label>
            )}
          </div>
          {vidBusy && <p className="mt-2 text-[12px] font-semibold text-brand">{vidBusy}</p>}
          <p className="mt-2 text-[12px] text-muted">Listings with a video tour get a ▶ badge and play in the gallery.</p>
        </div>
      </div>

      <div className="space-y-5 rounded-[20px] border border-line p-5">
        <div className="flex flex-wrap gap-2">
          {TYPES.map((t) => (
            <button type="button" key={t} onClick={() => set("type", t)} className={`h-9 rounded-full border px-4 text-[13.5px] font-medium ${d.type === t ? "border-brand bg-brand text-white" : "border-line"}`}>
              {TYPE_LABEL[t]}
            </button>
          ))}
        </div>
        {label("Title", <input className={field} value={d.title ?? ""} onChange={(e) => set("title", e.target.value)} placeholder="Partition near Mall of the Emirates metro (ladies)" />)}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {label("Area", <div className="rounded-[12px] border border-line px-3.5 py-2"><AreaCombobox value={area} onChange={(a) => set("areaSlug", a?.slug ?? "")} /></div>)}
          {label("Nearest metro", <input className={field} value={d.metro ?? ""} onChange={(e) => set("metro", e.target.value)} placeholder="Mall of the Emirates" />)}
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {label("Rent (AED/mo)", <input className={field} inputMode="numeric" value={d.priceAed ?? ""} onChange={(e) => set("priceAed", Number(e.target.value.replace(/\D/g, "")) || undefined)} />)}
          {label("Up to", <input className={field} inputMode="numeric" value={d.priceMaxAed ?? ""} onChange={(e) => set("priceMaxAed", Number(e.target.value.replace(/\D/g, "")) || null)} />, "(range)")}
          {label("Deposit", <input className={field} inputMode="numeric" value={d.deposit ?? 0} onChange={(e) => set("deposit", Number(e.target.value.replace(/\D/g, "")) || 0)} />)}
          {d.termsAsk && <label className="flex items-center gap-2 text-[13px]"><input type="checkbox" checked onChange={() => set("termsAsk", false)} /> Deposit and agent’s fee not known (untick when you know them)</label>}
          {label("Upfront cost", <input className={field} inputMode="numeric" value={d.upfrontCost ?? 0} onChange={(e) => set("upfrontCost", Number(e.target.value.replace(/\D/g, "")) || 0)} />)}
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {label(
            "Who can live",
            <select className={field} value={d.occupancy === "couple" ? "couple" : d.gender} onChange={(e) => (e.target.value === "couple" ? setD({ ...d, gender: "any", occupancy: "couple" }) : setD({ ...d, gender: e.target.value as Draft["gender"], occupancy: d.type === "bed_space" ? "shared" : "single" }))}>
              <option value="any">Anyone</option>
              <option value="female">Female only</option>
              <option value="male">Male only</option>
              <option value="couple">Couples welcome</option>
            </select>,
          )}
          {label("Beds in room", <input className={field} inputMode="numeric" value={d.bedsInRoom ?? 1} onChange={(e) => set("bedsInRoom", Number(e.target.value) || 1)} />)}
          {label("Beds free", <input className={field} inputMode="numeric" value={d.bedsAvailable ?? 1} onChange={(e) => set("bedsAvailable", Number(e.target.value) || 1)} />)}
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {label("Bathroom", <select className={field} value={d.bathroom ?? ""} onChange={(e) => set("bathroom", e.target.value)}><option>Shared Bathroom</option><option>Private Bathroom</option><option>Attached Bathroom</option></select>)}
          {label("Availability", <input className={field} value={d.availability ?? ""} onChange={(e) => set("availability", e.target.value)} />)}
          {label("Minimum stay", <input className={field} value={d.minimumStay ?? ""} onChange={(e) => set("minimumStay", e.target.value)} />)}
        </div>
        <div>
          <span className="mb-1.5 block text-[12.5px] font-semibold">Included</span>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => set("billsIncluded", !d.billsIncluded)} className={`h-9 rounded-full border px-3.5 text-[13px] font-medium ${d.billsIncluded ? "border-brand bg-mint text-brand" : "border-line"}`}>
              Bills included
            </button>
            {(Object.keys(AMENITY_LABEL) as Amenity[]).map((a) => (
              <button type="button" key={a} onClick={() => set("amenities", d.amenities.includes(a) ? d.amenities.filter((x) => x !== a) : [...d.amenities, a])} className={`h-9 rounded-full border px-3.5 text-[13px] font-medium ${d.amenities.includes(a) ? "border-brand bg-mint text-brand" : "border-line"}`}>
                {AMENITY_LABEL[a]}
              </button>
            ))}
          </div>
        </div>
        {label("Description", <textarea className={`${field} min-h-[120px]`} value={d.description ?? ""} onChange={(e) => set("description", e.target.value)} />, "(one point per line)")}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {label("Lister name", <input className={field} value={d.listerName ?? ""} onChange={(e) => set("listerName", e.target.value)} />)}
          {label("Lister WhatsApp", <input className={field} value={d.listerPhone ?? ""} onChange={(e) => set("listerPhone", e.target.value)} />, "(private, never shown)")}
        </div>
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["Lister phone + ID checked", d.verifiedLister, () => set("verifiedLister", !d.verifiedLister)],
              ["Landlord consent seen", d.compliance?.landlordConsent, () => set("compliance", { landlordConsent: !d.compliance?.landlordConsent, dmPermit: !!d.compliance?.dmPermit })],
              ["Partition permit seen", d.compliance?.dmPermit, () => set("compliance", { landlordConsent: !!d.compliance?.landlordConsent, dmPermit: !d.compliance?.dmPermit })],
            ] as [string, boolean | undefined, () => void][]
          ).map(([t, on, toggle]) => (
            <button type="button" key={t} onClick={toggle} className={`flex h-9 items-center gap-1.5 rounded-[12px] border px-3.5 text-[13px] font-medium ${on ? "border-brand bg-brand text-white" : "border-line"}`}>
              {on && <Icon name="check" size={13} />} {t}
            </button>
          ))}
        </div>
        {error && <p className="text-[13px] font-medium text-warn">{error}</p>}
        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-line pt-4">
          <button type="button" onClick={onCancel} className="h-11 px-4 text-[14px] font-medium text-muted">
            Cancel
          </button>
          <select className="h-11 rounded-full border border-line px-4 text-[14px]" value={d.status ?? "live"} onChange={(e) => set("status", e.target.value as Draft["status"])}>
            <option value="live">Live</option>
            <option value="draft">Draft (hidden)</option>
            <option value="rented">Rented (hidden)</option>
          </select>
          <button type="button" onClick={save} disabled={busy} className="h-11 rounded-[12px] bg-brand px-6 text-[14.5px] font-semibold text-white disabled:opacity-50">
            {busy ? "Saving…" : d.id ? "Save changes" : "Publish listing"}
          </button>
        </div>
      </div>
    </div>
  );
}



/** Consent template: sent from the team's WhatsApp to the person who posted the room. */
export const consentMessage = (d: Draft) => {
  const area = AREA_BY_SLUG.get(d.areaSlug ?? "")?.name;
  const what = [d.type ? TYPE_LABEL[d.type].toLowerCase() : "place", area && `in ${area}`].filter(Boolean).join(" ");
  return `Hi${d.listerName && d.listerName !== "Owner" ? ` ${d.listerName}` : ""}, this is Stayshay (stayshay.com). We saw your post about the ${what}${d.priceAed ? ` for AED ${Number(d.priceAed).toLocaleString("en-US")}` : ""}. We'd like to list it on Stayshay for free: zero commission, and we send you serious tenants on WhatsApp. Reply YES and it goes live today. Any other rooms available? Send them too.`;
};

/**
 * Posts found in Facebook groups or elsewhere only go live once the poster agrees. Paste the post link, message the
 * poster with the template, then tick "Poster said YES". Until then the listing saves as a hidden draft.
 */
function ConsentBox({ d, setD }: { d: Draft; setD: React.Dispatch<React.SetStateAction<Draft>> }) {
  const digits = (d.listerPhone ?? "").replace(/\D/g, "").replace(/^00/, "").replace(/^0(?=5)/, "971");
  const wa = digits.length >= 9 ? `https://wa.me/${digits}?text=${encodeURIComponent(consentMessage(d))}` : null;
  return (
    <div className="rounded-[20px] border border-line p-5">
      <p className="text-[13px] font-bold">Found it in a group or on another site?</p>
      <input
        className={`${field} mt-2`}
        value={d.sourceUrl ?? ""}
        onChange={(e) => {
          const v = e.target.value.trim();
          setD((x) => ({ ...x, sourceUrl: v || undefined, ...(v && !x.consentAt && !x.id && { status: "draft" }) }));
        }}
        placeholder="Paste the post link (Facebook group, Dubizzle…)"
      />
      {d.sourceUrl && (
        <div className="mt-3 space-y-2">
          {wa ? (
            <a href={wa} target="_blank" rel="noopener noreferrer" className="flex h-10 w-full items-center justify-center gap-2 rounded-[12px] bg-whatsapp text-[14px] font-semibold text-white">
              <Icon name="whatsapp" size={16} /> Ask the poster for permission
            </a>
          ) : (
            <p className="text-[12px] text-muted">Add the poster’s WhatsApp number below to message them.</p>
          )}
          <button
            type="button"
            onClick={() => setD((x) => (x.consentAt ? { ...x, consentAt: undefined, status: "draft" } : { ...x, consentAt: new Date().toISOString(), compliance: { landlordConsent: true, dmPermit: !!x.compliance?.dmPermit }, status: "live" }))}
            className={`flex h-10 w-full items-center justify-center gap-1.5 rounded-[12px] border text-[13.5px] font-semibold ${d.consentAt ? "border-brand bg-brand text-white" : "border-line"}`}
          >
            {d.consentAt && <Icon name="check" size={14} />} {d.consentAt ? `Poster said YES · ${d.consentAt.slice(0, 10)}` : "Poster said YES on WhatsApp"}
          </button>
          <p className="text-[12px] text-muted">Saved as a hidden draft until the poster agrees. Their number stays private, renters contact Stayshay.</p>
        </div>
      )}
    </div>
  );
}
