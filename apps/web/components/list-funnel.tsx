"use client";

import { PhoneField } from "@/components/phone-field";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Check, CheckCircle2, Film, ImageIcon, ImagePlus, Loader2, Minus, Play, Plus, ShieldCheck, Star, UploadCloud, Video, X } from "lucide-react";
import { QuickSignIn, useMe } from "@/components/quick-signin";
import { AMENITY_LABEL, AREAS, AREA_BY_SLUG, PHOTOS, bedroomsIn, coverFor, median, parseListingMessage, type Amenity, type Area, type Gender, type ListingType } from "@stayshay/core/src/client.ts";
import { AsideStat, FunnelShell, OptionCard } from "@/components/funnel";
import { AreaCombobox } from "@/components/search-bar";
import { useMarketplace } from "@/components/marketplace";
import { Badge as Chip, Icon, aed } from "@/components/ui";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { Shay } from "@/components/shay";
import { stayshayWhatsapp } from "@/lib/contact";
import { shrink } from "@/lib/shrink";
import { trackLead, trackStep } from "@/components/analytics";

/** What people rent out, smallest first. Homes with bedrooms are stored as a studio (a whole home) with "2BHK" in the title. */
const TYPES: { id: string; type: ListingType; label: string; hint: string; beds?: number; villa?: boolean }[] = [
  { id: "bed_space", type: "bed_space", label: "Bed space", hint: "A bed in a shared room" },
  { id: "partition", type: "partition", label: "Partition", hint: "Needs the landlord’s consent and a permit" },
  { id: "room", type: "room", label: "Private room", hint: "A room in a shared flat" },
  { id: "studio", type: "studio", label: "Studio", hint: "A whole studio" },
  { id: "bhk1", type: "studio", label: "1 bedroom apartment", hint: "A whole flat", beds: 1 },
  { id: "bhk2", type: "studio", label: "2 bedroom apartment", hint: "A whole flat", beds: 2 },
  { id: "bhk3", type: "studio", label: "3 bedrooms or more", hint: "A whole flat", beds: 3 },
  { id: "villa", type: "studio", label: "Villa or townhouse", hint: "A whole house", beds: 3, villa: true },
];
const SHARED_BATHS = ["Shared Bathroom", "Private Bathroom", "Attached Bathroom"];
const OWN_BATHS = ["1 bathroom", "2 bathrooms", "3 bathrooms or more"];
const STEP_NAMES = ["", "kind", "area", "rent", "tenants", "photos", "contact"];
const HOUSEHOLD: { v: Gender | "couple"; label: string }[] = [
  { v: "male", label: "Male" },
  { v: "female", label: "Female" },
  { v: "couple", label: "Couples" },
  { v: "any", label: "Anyone" },
];
const TOTAL = 6;

export function ListFunnel({ onExit }: { onExit?: () => void }) {
  const { all: LISTINGS } = useMarketplace();
  const [step, setStep] = useState(1);
  const [kind, setKind] = useState<(typeof TYPES)[number] | null>(null);
  const type = kind?.type ?? null;
  const own = type === "studio";
  const [beds, setBeds] = useState(1);
  const [furnished, setFurnished] = useState(true);
  const [size, setSize] = useState("");
  const pickKind = (k: (typeof TYPES)[number]) => {
    setKind(k);
    setBeds(k.beds ?? 0);
    setBathroom(k.type === "studio" ? OWN_BATHS[0] : SHARED_BATHS[0]);
    if (k.type === "studio") setHousehold((h) => (h === "male" || h === "female" ? "any" : h));
  };
  const [area, setArea] = useState<Area | null>(null);
  const [rent, setRent] = useState("");
  const [billsIncluded, setBills] = useState(true);
  const [deposit, setDeposit] = useState("");
  const [spaces, setSpaces] = useState(1);
  const [household, setHousehold] = useState<Gender | "couple">("any");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  // Photos are shrunk in the browser to ~1600px JPEG data URLs: fast uploads, and they survive a Google sign-in round trip.
  const [photos, setPhotos] = useState<string[]>([]);
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const readyVideos = videos.filter((v) => v.status === "ready" && v.token);
  const videoBusy = videos.some((v) => v.status === "uploading" || v.status === "processing");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [bathroom, setBathroom] = useState("Shared Bathroom");
  const [availability, setAvailability] = useState("Ready to move");
  const [amenities, setAmenities] = useState<Amenity[]>(["wifi", "ac", "kitchen", "washer"]);
  const [submitted, setSubmitted] = useState<string | null>(null);
  const { me, google } = useMe();
  const DRAFT = "stayshay:listing-draft";

  useEffect(() => {
    if (me) {
      setName((v) => v || me.name);
      setPhone((v) => v || (me.phone ? `+${me.phone}` : ""));
      setEmail((v) => v || me.email);
    }
  }, [me]);

  // An owner's Facebook or WhatsApp ad fills the form; they land on the first question it did not answer.
  const [ad, setAd] = useState("");
  const fillFromAd = () => {
    const p = parseListingMessage(ad, AREAS);
    const bhk = Number(ad.match(/\b([1-9])\s*(?:bhk|bed\s?rooms?\b)/i)?.[1] ?? 0);
    const k = TYPES.find((x) => x.id === (/\bvilla\b/i.test(ad) && bhk ? "villa" : bhk ? `bhk${Math.min(bhk, 3)}` : p.type));
    const a = p.areaSlug ? AREA_BY_SLUG.get(p.areaSlug) : undefined;
    if (k) pickKind(k);
    if (a) setArea(a);
    if (p.priceAed) setRent(String(p.priceAed));
    if (p.deposit != null) setDeposit(String(p.deposit));
    setBills(!!p.billsIncluded);
    const who = /\bcouples?\b/i.test(ad) && !/\b(single|solo|bachelor|famil)/i.test(ad) ? "couple" : (p.gender ?? "any");
    setHousehold(k?.type === "studio" && (who === "male" || who === "female") ? "any" : who);
    if (p.title) setTitle(p.title);
    if (p.description) setDescription(p.description);
    if (p.listerPhone) setPhone((v) => v || `+${p.listerPhone}`);
    setStep(!k ? 1 : !a ? 2 : !p.priceAed ? 3 : who === "any" ? 4 : 5);
    trackStep("list_home", 1, "pasted_ad", { home_kind: k?.id });
    window.scrollTo({ top: 0 });
  };

  // Back from Google sign-in: put everything back where it was.
  useEffect(() => {
    try {
      const d = JSON.parse(sessionStorage.getItem(DRAFT) ?? "null");
      if (!d) return;
      sessionStorage.removeItem(DRAFT);
      const k = TYPES.find((x) => x.id === d.kind);
      if (k) setKind(k);
      setBeds(d.beds ?? 0);
      setFurnished(d.furnished !== false);
      setSize(d.size ?? "");
      setArea(d.areaSlug ? (AREA_BY_SLUG.get(d.areaSlug) ?? null) : null);
      setRent(d.rent);
      setBills(d.billsIncluded);
      setDeposit(d.deposit);
      setSpaces(d.spaces);
      setHousehold(d.household);
      setPhotos(d.photos ?? []);
      setVideos(d.videos ?? []);
      setTitle(d.title);
      setDescription(d.description);
      setBathroom(d.bathroom);
      setAvailability(d.availability);
      setAmenities(d.amenities);
      setStep(6);
    } catch {}
  }, []);
  const saveDraft = () => {
    try {
      sessionStorage.setItem(DRAFT, JSON.stringify({ kind: kind?.id, beds, furnished, size, areaSlug: area?.slug, rent, billsIncluded, deposit, spaces, household, photos, videos: readyVideos.map(({ preview: _p, ...v }) => v), title, description, bathroom, availability, amenities }));
    } catch {
      /* too big for session storage: they'll re-add photos */
    }
  };

  const addPhotos = async (files: FileList | null) => {
    const list = Array.from(files ?? []).filter((f) => f.type.startsWith("image/")).slice(0, 10 - photos.length);
    const shrunk = await Promise.all(list.map(shrink));
    setPhotos((p) => [...p, ...shrunk.filter((x): x is string => !!x)].slice(0, 10));
  };

  // Hero "List your place" passes ?type=; start the owner on that card.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const t = q.get("type");
    const k = TYPES.find((x) => x.id === t || x.type === t);
    if (k) pickKind(k);
    // Stayshay Manager's "List on Stayshay" also passes the area and asking rent of the empty space.
    const a = q.get("area") && AREA_BY_SLUG.get(q.get("area")!);
    if (a) setArea(a);
    if (/^\d{3,6}$/.test(q.get("price") ?? "")) setRent(q.get("price")!);
  }, []);

  // Market guidance from live listings: same type, same area first, then city-wide.
  const market = useMemo(() => {
    if (!type) return null;
    const same = LISTINGS.filter((l) => l.type === type && (type !== "studio" || (bedroomsIn(l) ?? 0) === (kind?.beds ?? 0)) && !kind?.villa);
    if (same.length < 3) return null;
    const local = area ? same.filter((l) => l.areaSlug === area.slug) : [];
    const pool = local.length >= 3 ? local : same;
    const prices = pool.map((l) => l.priceAed);
    return {
      scope: local.length >= 3 && area ? area.name : "across the UAE",
      n: pool.length,
      median: median(prices),
      low: prices.length ? Math.min(...prices) : null,
      high: prices.length ? Math.max(...prices) : null,
      billsShare: pool.length ? Math.round((pool.filter((l) => l.billsIncluded).length / pool.length) * 100) : 0,
    };
  }, [type, kind, area, LISTINGS]);

  useEffect(() => {
    if (step > 1 && step <= TOTAL) trackStep("list_home", step - 1, STEP_NAMES[step - 1], { home_kind: kind?.id });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- one report per step
  }, [step]);

  // Real renters who asked for this in the last 30 days (a number only).
  const [waiting, setWaiting] = useState<{ key: string; same: number; area: number } | null>(null);
  const wantKey = type && area ? `${type}&area=${area.slug}` : "";
  useEffect(() => {
    if (!wantKey) return;
    let on = true;
    fetch(`/api/wanted?type=${wantKey}`)
      .then((r) => r.json())
      .then((j) => on && setWaiting({ key: wantKey, same: j.same ?? 0, area: j.area ?? 0 }))
      .catch(() => {});
    return () => {
      on = false;
    };
  }, [wantKey]);
  const want = waiting?.key === wantKey ? waiting : null;
  const people = (n: number) => `${n} ${n === 1 ? "renter" : "renters"}`;
  const [told, setTold] = useState(0);

  const submit = async () => {
    const e: Record<string, string> = {};
    if (name.trim().length < 2) e.name = "Enter your name";
    if (phone.replace(/\D/g, "").length < 9) e.phone = "Enter a valid WhatsApp number";
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    const body = new FormData();
    body.set(
      "listing",
      JSON.stringify({
        type,
        areaSlug: area?.slug,
        priceAed: Number(rent),
        deposit: Number(deposit) || 0,
        billsIncluded,
        bedsInRoom: type === "bed_space" ? Math.max(2, spaces) : 1,
        bedsAvailable: spaces,
        gender: household === "male" || household === "female" ? household : "any",
        occupancy: household === "couple" ? "couple" : undefined,
        title: beds && bedroomsIn({ title }) !== beds ? `${beds}BHK ${kind?.villa ? "villa" : "apartment"}, ${title}` : title,
        description: [description, own && size && `Size: ${Number(size).toLocaleString("en-US")} sq ft.`].filter(Boolean).join("\n"),
        furnished,
        bathroom,
        availability,
        amenities,
        videos: readyVideos.map((v) => v.token),
        listerName: name,
        listerPhone: phone,
        listerEmail: email,
        source: "web",
      }),
    );
    for (const [i, url] of photos.entries()) body.append("photos", await (await fetch(url)).blob(), `photo-${i + 1}.jpg`);
    const res = await fetch("/api/listings/submit", { method: "POST", body }).catch(() => null);
    const j = await res?.json().catch(() => ({}));
    setBusy(false);
    if (!res?.ok) {
      setErrors({ form: j?.error ?? Object.values(j?.errors ?? {}).join(", ") ?? "Something went wrong. Try again." });
      if (j?.errors?.photos || j?.errors?.title) setStep(5);
      return;
    }
    trackLead("owner", { home_kind: kind?.id, area: area?.slug });
    setTold(Number(j.waiting) || 0);
    setSubmitted(j.id);
    setStep(7);
  };

  // Curated brand interior behind the proof panel; listing photos stay on the option cards.
  const image = PHOTOS.hero[step % PHOTOS.hero.length];
  const aside = market?.median ? (
    <AsideStat value={aed(market.median)} label={`Typical ${kind!.label.toLowerCase()} rent ${market.scope}`} note={`Median of ${market.n} live listings. ${market.billsShare}% include bills.`} />
  ) : (
    <AsideStat value="Free" label="to list on Stayshay" note="No commission, no card. Inquiries arrive on WhatsApp with move-in date and budget." />
  );

  if (step === 7 && submitted) {
    return (
      <div className="mx-auto grid max-w-[1100px] grid-cols-1 gap-12 px-5 py-12 md:px-10 md:py-16 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div>
          <Shay size={84} mood="happy" />
          <p className="eyebrow mt-6">Submitted · ref {submitted}</p>
          <h1 className="font-display mt-2 text-[36px] leading-[1.08] md:text-[48px]">Thanks, {name.split(" ")[0]}! We’re reviewing it now.</h1>
          <p className="mt-3 max-w-[540px] text-[15.5px] leading-relaxed text-ink-2">
            Our team checks every listing before it goes public, usually within a few hours. We’ll WhatsApp you on {phone} when it’s live, or if we need anything.
          </p>
          {told > 0 && <p className="mt-4 max-w-[540px] rounded-[16px] bg-mint px-4 py-3 text-[16px] font-semibold text-ink">{people(told)} asked us for a home like this. We tell them about yours when it goes live.</p>}
          <ol className="mt-8 space-y-5">
            {[
              ["Review", "We check the photos, price and details, and may tidy up the title."],
              ["Verification", "For partitions and bed spaces, share the landlord’s consent and permit to earn the Verified compliant badge."],
              ["Live", "Renters see it on stayshay.com and in the app. Inquiries reach you on WhatsApp with move-in date and budget."],
            ].map(([t, d], i) => (
              <li key={t} className="flex gap-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand text-[14px] font-bold text-white">{i + 1}</span>
                <span>
                  <span className="block text-[15px] font-semibold">{t}</span>
                  <span className="block text-[14px] text-muted">{d}</span>
                </span>
              </li>
            ))}
          </ol>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild variant="whatsapp" size="lg" className="h-12 px-6 text-[15px]">
              <a href={stayshayWhatsapp(`Hi Stayshay, I just submitted listing ${submitted}.`)} target="_blank" rel="noopener noreferrer">
                <Icon name="whatsapp" size={18} /> Message the team
              </a>
            </Button>
            <Button asChild variant="outline" size="lg" className="h-12 px-6 text-[15px]">
              <Link href="/list" onClick={() => window.location.reload()}>
                List another place
              </Link>
            </Button>
          </div>
        </div>
        <div>
          <p className="mb-3 text-[13px] font-semibold">Your listing (pending review)</p>
          <Card className="media-in overflow-hidden rounded-[24px]">
            <div className="relative aspect-[4/3] bg-surface">
              {readyVideos[0]?.src ? (
                <video src={readyVideos[0].preview ?? readyVideos[0].src} poster={readyVideos[0].poster ?? photos[0]} muted loop autoPlay playsInline className="h-full w-full object-cover" />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                photos[0] && <img src={photos[0]} alt="" className="h-full w-full object-cover" />
              )}
              <span className="absolute left-3 top-3 rounded-full bg-white px-2.5 py-1 text-[11.5px] font-bold text-[#8a5a14]">Pending review</span>
              <span className="absolute bottom-3 left-3 rounded-full bg-white px-3 py-1.5 text-[14px] font-extrabold shadow-md">
                {aed(Number(rent))}
                <span className="font-medium text-muted">/mo</span>
              </span>
            </div>
            <div className="p-4">
              <p className="text-[15.5px] font-bold">{title}</p>
              <p className="text-[13px] text-muted">
                {kind?.label}, {area?.name}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {billsIncluded && <Chip>Bills included</Chip>}
                {!Number(deposit) && <Chip>No deposit</Chip>}
                <Chip>{HOUSEHOLD.find((h) => h.v === household)?.label}</Chip>
                {readyVideos.length > 0 && (
                  <Chip>
                    {readyVideos.length} video{readyVideos.length > 1 ? "s" : ""}
                  </Chip>
                )}
              </div>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <>
      {step === 1 && (
        <FunnelShell step={1} total={TOTAL} title="What kind of place is it?" subtitle="Free to list. It takes about two minutes." aside={aside} image={image} onBack={onExit} onNext={() => setStep(2)} nextDisabled={!kind}>
          <div className="mb-6 rounded-[16px] border border-line p-4">
            <Label htmlFor="ad" className="text-[16px] font-bold">Already posted it on Facebook or WhatsApp?</Label>
            <p className="mt-1 text-[14px] text-ink-2">Paste your ad here and we fill in the form. You check it before you send.</p>
            <Textarea id="ad" rows={3} value={ad} onChange={(e) => setAd(e.target.value)} maxLength={4000} placeholder="Partition in Al Barsha 1, AED 1,400, bills included" className="mt-3 text-[16px]" />
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
              <Button type="button" onClick={fillFromAd} disabled={ad.trim().length < 15} className="h-11 px-5 text-[15px]">Fill in the form</Button>
              <a href={stayshayWhatsapp("Hi Stayshay, please list my place. I'm sending the photos, rent and area here.")} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center text-[15px] font-semibold text-ink underline underline-offset-4">Or send it to us on WhatsApp</a>
            </div>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {TYPES.map((t) => (
              <OptionCard key={t.id} selected={kind?.id === t.id} onClick={() => pickKind(t)} title={t.label} hint={t.hint} />
            ))}
          </div>
        </FunnelShell>
      )}

      {step === 2 && (
        <FunnelShell step={2} total={TOTAL} title="Where is it?" subtitle="Area or nearest metro. The exact address stays private until you share it." aside={aside} image={image} onBack={() => setStep(1)} onNext={() => setStep(3)} nextDisabled={!area}>
          <div className="rounded-[16px] border border-line px-4 py-3">
            <AreaCombobox value={area} onChange={setArea} />
          </div>
          {!!want?.area && (
            <p className="mt-5 rounded-[16px] bg-mint px-4 py-3 text-[16px] font-semibold text-ink">
              {want.same ? `${people(want.same)} asked us for a ${kind?.label.toLowerCase()} in ${area?.name} in the last 30 days.` : `${people(want.area)} asked us for a home in ${area?.name} in the last 30 days.`}
            </p>
          )}
          {area && type && (
            <p className="mt-3 rounded-[16px] bg-surface px-4 py-3 text-[14px]">
              <span className="font-figure font-semibold">{LISTINGS.filter((l) => l.areaSlug === area.slug).length}</span> places are listed in {area.name} right now.
              {" "}
              {!own && LISTINGS.filter((l) => l.areaSlug === area.slug && l.type === type).length > 0 && (
                <>
                  <span className="font-figure font-semibold">{LISTINGS.filter((l) => l.areaSlug === area.slug && l.type === type).length}</span> of them are {kind?.label.toLowerCase()} homes.
                </>
              )}
            </p>
          )}
        </FunnelShell>
      )}

      {step === 3 && (
        <FunnelShell step={3} total={TOTAL} title="Set your rent and terms" aside={aside} image={image} onBack={() => setStep(2)} onNext={() => setStep(4)} nextDisabled={!(Number(rent) >= 200)}>
          <Card className="p-5">
            <Label htmlFor="rent">Monthly rent</Label>
            <div className="relative mt-2">
              <span className="font-figure pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[15px] font-semibold text-muted">AED</span>
              <Input id="rent" className="font-figure h-16 rounded-[16px] pl-16 text-[26px] font-semibold" inputMode="numeric" value={rent} onChange={(e) => setRent(e.target.value.replace(/\D/g, ""))} placeholder={market?.median ? String(market.median) : "1500"} />
            </div>
            {market?.median && (
              <div className="mt-4">
                <div className="flex justify-between text-[12px] text-muted">
                  <span className="font-figure">{aed(market.low!)}</span>
                  <span>
                    Typical <span className="font-figure font-semibold text-ink">{aed(market.median)}</span> {market.scope}
                  </span>
                  <span className="font-figure">{aed(market.high!)}</span>
                </div>
                <div className="relative mt-2 h-2 rounded-full bg-[linear-gradient(90deg,#d3f0b9,#2b9a6a,#123d2e)]">
                  {Number(rent) > 0 && market.high! > market.low! && (
                    <span
                      className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white bg-brand shadow-[0_2px_8px_rgb(0_0_0/0.3)] transition-[left] duration-300"
                      style={{ left: `${Math.min(100, Math.max(0, ((Number(rent) - market.low!) / (market.high! - market.low!)) * 100))}%` }}
                    />
                  )}
                </div>
              </div>
            )}
          </Card>
          <div className="mt-5 grid grid-cols-2 gap-1 rounded-full bg-surface p-1 ring-1 ring-border">
            {[true, false].map((b) => (
              <button key={String(b)} type="button" onClick={() => setBills(b)} className={cn("h-10 rounded-full text-[14px] font-semibold transition-all", billsIncluded === b ? "bg-brand text-white shadow-[0_6px_16px_-8px_rgb(18_61_46/0.7)]" : "text-ink-2 hover:text-ink")}>
                {b ? "Bills included" : "Bills extra"}
              </button>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-1 rounded-[12px] bg-surface p-1">
            {[true, false].map((b) => (
              <button key={String(b)} type="button" aria-pressed={furnished === b} onClick={() => setFurnished(b)} className={cn("h-11 rounded-[8px] text-[14px] font-semibold", furnished === b ? "bg-brand text-white" : "text-ink")}>
                {b ? "Furnished" : "Unfurnished"}
              </button>
            ))}
          </div>
          {own && (
            <div className="mt-5 grid grid-cols-2 gap-4">
              {kind?.beds === 3 && (
                <div className="space-y-2">
                  <Label htmlFor="beds">Bedrooms</Label>
                  <select id="beds" value={beds} onChange={(e) => setBeds(Number(e.target.value))} className="h-12 w-full rounded-[12px] border border-line bg-white px-3 text-[16px]">
                    {(kind.villa ? [1, 2, 3, 4, 5] : [3, 4, 5]).map((n) => <option key={n} value={n}>{n}</option>)}
                  </select>
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="size">Size in sq ft <span className="font-normal text-muted">(optional)</span></Label>
                <Input id="size" className="h-12 text-[16px]" inputMode="numeric" value={size} onChange={(e) => setSize(e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="850" />
              </div>
            </div>
          )}
          <div className="mt-5 grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="deposit">Deposit (AED)</Label>
              <Input id="deposit" className="font-figure h-12 text-[16px]" inputMode="numeric" value={deposit} onChange={(e) => setDeposit(e.target.value.replace(/\D/g, ""))} placeholder="0" />
            </div>
            <div className="space-y-2">
              <Label>{type === "bed_space" ? "Beds available" : own ? "Homes like this" : "Spaces available"}</Label>
              <div className="flex h-12 items-center justify-between rounded-[14px] border border-border bg-white px-1.5">
                <Button variant="ghost" size="icon" onClick={() => setSpaces(Math.max(1, spaces - 1))} aria-label="Fewer">
                  <Minus />
                </Button>
                <span className="font-figure text-[18px] font-semibold">{spaces}</span>
                <Button variant="ghost" size="icon" onClick={() => setSpaces(Math.min(50, spaces + 1))} aria-label="More">
                  <Plus />
                </Button>
              </div>
            </div>
          </div>
        </FunnelShell>
      )}

      {step === 4 && (
        <FunnelShell step={4} total={TOTAL} title="Who can live there?" subtitle="Renters filter by this, so being clear brings better inquiries." aside={aside} image={image} onBack={() => setStep(3)} onNext={() => setStep(5)}>
          <div className="grid grid-cols-2 gap-3">
            {HOUSEHOLD.map((h) => (
              <OptionCard key={h.v} selected={household === h.v} onClick={() => setHousehold(h.v)} title={h.label} icon="users" />
            ))}
          </div>
          {type === "partition" && (
            <Card className="mt-6 flex gap-3 border-warn/20 bg-warn-bg/50 p-4 text-[13.5px] leading-relaxed text-ink-2">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-warn" />
              Partitions need the landlord’s written consent and a permit under the shared-housing rules. You can share them after signing up to earn the Verified compliant badge.
            </Card>
          )}
        </FunnelShell>
      )}

      {step === 5 && (
        <FunnelShell
          step={5}
          total={TOTAL}
          title="Show it off"
          subtitle="Bright photos and a short video tour get far more inquiries. Our team reviews everything before it goes live."
          aside={aside}
          image={image}
          onBack={() => setStep(4)}
          nextDisabled={videoBusy}
          footerNote={videoBusy ? "Finishing your video…" : undefined}
          onNext={() => {
            const e: Record<string, string> = {};
            if (!photos.length) e.photos = "Add at least one photo";
            if (title.trim().length < 6) e.title = "Add a short title";
            setErrors(e);
            if (!Object.keys(e).length) setStep(6);
          }}
        >
          <div className="space-y-6">
            <MediaUploader photos={photos} setPhotos={setPhotos} videos={videos} setVideos={setVideos} error={errors.photos} />
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input id="title" className="h-12 text-[15.5px]" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={kind && area ? `${kind.label} near ${area.nearMetro ?? area.name} metro` : "e.g. Partition near Mall of the Emirates metro"} maxLength={100} />
              {errors.title && <p className="text-[12.5px] font-medium text-warn">{errors.title}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="desc">
                Description <span className="font-normal text-muted">(optional)</span>
              </Label>
              <Textarea id="desc" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={3000} placeholder="What’s included, who lives there, house rules, nearby shops and transport…" />
              <p className="font-figure text-right text-[11.5px] text-muted">{description.length}/3000</p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Bathroom</Label>
                <Select value={bathroom} onValueChange={setBathroom}>
                  <SelectTrigger aria-label="Bathroom">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(own ? OWN_BATHS : SHARED_BATHS).map((o) => (
                      <SelectItem key={o} value={o}>
                        {o}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Availability</Label>
                <Select value={availability} onValueChange={setAvailability}>
                  <SelectTrigger aria-label="Availability">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {["Ready to move", "Available next week", "Available next month"].map((o) => (
                      <SelectItem key={o} value={o}>
                        {o}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2.5">
              <Label>What’s included</Label>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(AMENITY_LABEL) as Amenity[]).map((a) => {
                  const on = amenities.includes(a);
                  return (
                    <button
                      type="button"
                      key={a}
                      aria-pressed={on}
                      onClick={() => setAmenities(on ? amenities.filter((x) => x !== a) : [...amenities, a])}
                      className={cn("inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-semibold transition-all", on ? "border-fresh bg-mint text-brand" : "border-border bg-white text-ink-2 hover:border-line-strong")}
                    >
                      {on && <Check className="size-3.5" strokeWidth={3} />}
                      {AMENITY_LABEL[a]}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </FunnelShell>
      )}

      {step === 6 && (
        <FunnelShell step={6} total={TOTAL} title="Who should renters contact?" subtitle="Inquiries come to you on WhatsApp with name, move-in date and budget. Your number isn’t shown publicly." aside={aside} image={image} onBack={() => setStep(5)} onNext={submit} nextLabel="Submit for review" busy={busy}>
          <div className="space-y-5">
            {!me && <QuickSignIn next="/list?for=home" google={google} onBeforeLeave={saveDraft} note="Track your listing and get inquiries faster." />}
            <div className="space-y-2">
              <Label htmlFor="name">Your name</Label>
              <Input id="name" className="h-12 text-[15.5px]" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
              {errors.name && <p className="text-[12.5px] font-medium text-warn">{errors.name}</p>}
            </div>
            <div className="space-y-2">
              <Label>WhatsApp number</Label>
              <PhoneField value={phone} onChange={setPhone} invalid={!!errors.phone} />
              {errors.phone && <p className="text-[12.5px] font-medium text-warn">{errors.phone}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">
                Email <span className="font-normal text-muted">(optional)</span>
              </Label>
              <Input id="email" className="h-12 text-[15.5px]" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            {errors.form && <p className="rounded-[12px] bg-warn-bg px-3.5 py-2.5 text-[13.5px] font-medium text-warn">{errors.form}</p>}
            <Card className="flex items-start gap-3 bg-mint/40 p-4 text-[12.5px] leading-relaxed text-ink-2 shadow-none">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-fresh" /> Nothing goes public until our team has reviewed it. Partitions and bed spaces need landlord consent and the applicable permit.
            </Card>
          </div>
        </FunnelShell>
      )}
    </>
  );
}

/* ---------- Photos + video tours ---------- */

export type VideoItem = { id: string; name: string; status: "uploading" | "processing" | "ready" | "error"; progress: number; token?: string; src?: string; poster?: string | null; preview?: string; error?: string };
const MAX_VIDEOS = 3;
const MAX_VIDEO_MB = 100;

function uploadVideo(file: File, onProgress: (p: number) => void): Promise<{ token: string; src: string; poster: string | null }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/listings/video");
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => {
      let j: { ok?: boolean; error?: string; token?: string; src?: string; poster?: string | null } = {};
      try {
        j = JSON.parse(xhr.responseText);
      } catch {}
      if (xhr.status === 413) return reject(new Error(`Videos can be up to ${MAX_VIDEO_MB} MB`));
      if (xhr.status >= 200 && xhr.status < 300 && j.ok && j.token) resolve({ token: j.token, src: j.src!, poster: j.poster ?? null });
      else reject(new Error(j.error ?? "Upload failed. Try again."));
    };
    xhr.onerror = () => reject(new Error("Connection lost. Try again."));
    const body = new FormData();
    body.set("video", file, file.name);
    xhr.send(body);
  });
}

function MediaUploader({ photos, setPhotos, videos, setVideos, error }: { photos: string[]; setPhotos: React.Dispatch<React.SetStateAction<string[]>>; videos: VideoItem[]; setVideos: React.Dispatch<React.SetStateAction<VideoItem[]>>; error?: string }) {
  const [drag, setDrag] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const photoInput = useRef<HTMLInputElement>(null);
  const videoInput = useRef<HTMLInputElement>(null);

  const patch = (id: string, p: Partial<VideoItem>) => setVideos((vs) => vs.map((v) => (v.id === id ? { ...v, ...p } : v)));

  const addFiles = async (files: FileList | File[] | null) => {
    const all = Array.from(files ?? []);
    setNote(null);
    const imgs = all.filter((f) => f.type.startsWith("image/")).slice(0, 10 - photos.length);
    const vids = all.filter((f) => f.type.startsWith("video/") || /\.(mov|mp4|m4v|webm)$/i.test(f.name)).slice(0, MAX_VIDEOS - videos.length);
    if (all.some((f) => f.type.startsWith("video/")) && videos.length >= MAX_VIDEOS) setNote(`Up to ${MAX_VIDEOS} videos per listing.`);
    for (const f of vids) {
      if (f.size > MAX_VIDEO_MB * 1024 * 1024) {
        setNote(`${f.name} is over ${MAX_VIDEO_MB} MB. Trim it to under 90 seconds and try again.`);
        continue;
      }
      const id = Math.random().toString(36).slice(2);
      setVideos((vs) => [...vs, { id, name: f.name, status: "uploading", progress: 0, preview: URL.createObjectURL(f) }]);
      uploadVideo(f, (p) => patch(id, p >= 100 ? { progress: 100, status: "processing" } : { progress: p }))
        .then((r) => patch(id, { status: "ready", progress: 100, token: r.token, src: r.src, poster: r.poster }))
        .catch((e: Error) => patch(id, { status: "error", error: e.message }));
    }
    if (imgs.length) {
      const shrunk = await Promise.all(imgs.map(shrink));
      setPhotos((p) => [...p, ...shrunk.filter((x): x is string => !!x)].slice(0, 10));
    }
  };

  const removeVideo = (v: VideoItem) => {
    if (v.preview) URL.revokeObjectURL(v.preview);
    setVideos((vs) => vs.filter((x) => x.id !== v.id));
  };
  const empty = !photos.length && !videos.length;

  return (
    <div className="space-y-3">
      <div className="flex items-end justify-between gap-3">
        <Label>Photos &amp; video tour</Label>
        <div className="flex gap-1.5">
          <Badge variant="secondary" className="font-figure">
            <ImageIcon /> {photos.length}/10
          </Badge>
          <Badge variant="secondary" className="font-figure">
            <Film /> {videos.length}/{MAX_VIDEOS}
          </Badge>
        </div>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          addFiles(e.dataTransfer.files);
        }}
        className={cn(
          "relative overflow-hidden rounded-[22px] border-2 border-dashed p-5 transition-all duration-300",
          drag ? "scale-[1.01] border-fresh bg-mint/60" : "border-line-strong bg-[linear-gradient(160deg,#f5faf6,#ffffff)]",
          error && empty && "border-warn/50",
        )}
      >
        {empty ? (
          <div className="flex flex-col items-center py-6 text-center">
            <span className="upload-orb grid size-16 place-items-center rounded-full bg-brand text-white">
              <UploadCloud className="size-7" />
            </span>
            <p className="mt-4 text-[16px] font-bold">Drop photos and videos here</p>
            <p className="mt-1 max-w-[360px] text-[13px] text-muted">Room, bathroom, kitchen and building. A 30–60 second walk-through video gets the most messages.</p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <Button size="lg" onClick={() => photoInput.current?.click()}>
                <ImagePlus /> Add photos
              </Button>
              <Button size="lg" variant="outline" onClick={() => videoInput.current?.click()}>
                <Video /> Add a video
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
            {videos.map((v) => (
              <div key={v.id} className="media-in group relative aspect-square overflow-hidden rounded-[16px] bg-brand-deep text-white ring-1 ring-black/5">
                {v.status === "ready" && v.poster ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={v.poster} alt="" className="no-reveal h-full w-full object-cover" />
                ) : v.preview ? (
                  <video src={v.preview} muted playsInline preload="metadata" className="h-full w-full object-cover opacity-70" />
                ) : null}
                <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_40%,rgb(11_42_31/0.85))]" />
                <span className="absolute left-1.5 top-1.5 inline-flex items-center gap-1 rounded-full bg-black/45 px-2 py-0.5 text-[10.5px] font-bold backdrop-blur">
                  <Film className="size-3" /> Video
                </span>
                {v.status === "ready" && (
                  <span className="absolute left-1/2 top-1/2 grid size-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-brand shadow-lg">
                    <Play className="ml-0.5 size-4 fill-current" />
                  </span>
                )}
                <div className="absolute inset-x-2 bottom-2">
                  {v.status === "error" ? (
                    <p className="text-[10.5px] font-semibold leading-tight text-[#ffd1c2]">{v.error}</p>
                  ) : v.status === "ready" ? (
                    <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#bfeed6]">
                      <CheckCircle2 className="size-3.5" /> Ready
                    </p>
                  ) : (
                    <>
                      <p className="mb-1 flex items-center gap-1 text-[10.5px] font-semibold text-white/85">
                        <Loader2 className="size-3 animate-spin" /> {v.status === "uploading" ? `Uploading ${v.progress}%` : "Optimising…"}
                      </p>
                      <Progress value={v.status === "processing" ? 100 : v.progress} className="h-1 bg-white/20" indicatorClassName={v.status === "processing" ? "animate-pulse bg-[#6ee7b7]" : "bg-[#6ee7b7]"} />
                    </>
                  )}
                </div>
                <button type="button" onClick={() => removeVideo(v)} aria-label="Remove video" className="absolute right-1.5 top-1.5 grid size-7 place-items-center rounded-full bg-white/95 text-ink shadow transition-transform hover:scale-110">
                  <X className="size-3.5" />
                </button>
              </div>
            ))}
            {photos.map((p, i) => (
              <div key={p.slice(-40) + i} className="media-in group relative aspect-square overflow-hidden rounded-[16px] bg-surface ring-1 ring-black/5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p} alt="" className="no-reveal h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                {i === 0 ? (
                  <span className="absolute bottom-1.5 left-1.5 inline-flex items-center gap-1 rounded-full bg-brand px-2 py-0.5 text-[10.5px] font-bold text-white">
                    <Star className="size-3 fill-current" /> Cover
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setPhotos([p, ...photos.filter((_, j) => j !== i)])}
                    className="absolute bottom-1.5 left-1.5 rounded-full bg-white/95 px-2 py-0.5 text-[10.5px] font-bold text-ink opacity-100 shadow transition-opacity sm:opacity-0 sm:group-hover:opacity-100"
                  >
                    Make cover
                  </button>
                )}
                <button type="button" onClick={() => setPhotos(photos.filter((_, j) => j !== i))} aria-label="Remove photo" className="absolute right-1.5 top-1.5 grid size-7 place-items-center rounded-full bg-white/95 text-ink shadow transition-transform hover:scale-110">
                  <X className="size-3.5" />
                </button>
              </div>
            ))}
            {photos.length < 10 && (
              <button type="button" onClick={() => photoInput.current?.click()} className="flex aspect-square flex-col items-center justify-center gap-1.5 rounded-[16px] border border-border bg-white text-[12px] font-semibold text-muted transition-all hover:-translate-y-0.5 hover:border-fresh hover:text-brand">
                <ImagePlus className="size-5" /> Photos
              </button>
            )}
            {videos.length < MAX_VIDEOS && (
              <button type="button" onClick={() => videoInput.current?.click()} className="flex aspect-square flex-col items-center justify-center gap-1.5 rounded-[16px] border border-border bg-white text-[12px] font-semibold text-muted transition-all hover:-translate-y-0.5 hover:border-fresh hover:text-brand">
                <Video className="size-5" /> Video
              </button>
            )}
          </div>
        )}
        <input ref={photoInput} type="file" accept="image/*" multiple className="hidden" onChange={(e) => (addFiles(e.target.files), (e.target.value = ""))} />
        <input ref={videoInput} type="file" accept="video/mp4,video/quicktime,video/webm,video/*" className="hidden" onChange={(e) => (addFiles(e.target.files), (e.target.value = ""))} />
      </div>
      {error && <p className="text-[12.5px] font-medium text-warn">{error}</p>}
      {note && <p className="text-[12.5px] font-medium text-warn">{note}</p>}
      <p className="text-[12.5px] text-muted">The first photo is the cover. Videos up to {MAX_VIDEO_MB} MB; we keep the first 90 seconds and optimise them for phones.</p>
    </div>
  );
}

/** Downscale a picked photo to ≤1600px JPEG (data URL) in the browser. */
