"use client";

import { useMemo, useState } from "react";
import type { PartnerData, PartnerListing, PartnerProject } from "@/lib/partner-projects";

const aed = (n: number) => `AED ${Math.round(n).toLocaleString("en-US")}`;
const short = (n: number) => (n >= 1_000_000 ? `AED ${(n / 1_000_000).toFixed(n >= 10_000_000 ? 0 : 2).replace(/\.?0+$/, "")}M` : aed(n));
const year = (d: string | null) => (d ? new Date(d).getFullYear() : null);
const field = "h-10 rounded-[10px] border border-line bg-white px-3 text-[14px]";

type Tab = "projects" | "listings" | "arbitrage";

export function PartnerProjects({ data, roomRent, partitionRent }: { data: PartnerData; roomRent: number; partitionRent: number }) {
  const [tab, setTab] = useState<Tab>("projects");
  const [open, setOpen] = useState<PartnerProject | null>(null);
  const [pickedLease, setPickedLease] = useState<PartnerListing | null>(null);
  const [pickedBuy, setPickedBuy] = useState<PartnerProject | null>(null);

  if (!data.projects.length && !data.listings.length) {
    return (
      <main className="mx-auto max-w-[760px] px-4 py-16">
        <h1 className="text-[26px] font-bold">Partner projects</h1>
        <p className="mt-3 text-ink-2">No partner data on this server yet. Run <code>node scripts/import-hausandhaus.mjs</code> with STAYSHAY_DATA_DIR set.</p>
      </main>
    );
  }

  return (
    <main className="admin-in mx-auto max-w-[1240px] px-4 py-5 md:px-8 md:py-8">
      <div className="rounded-[14px] border border-warn/30 bg-warn-bg px-4 py-3 text-[13px] text-warn">
        Private: haus &amp; haus data shared for internal testing and stakeholder demos only. Not public, not indexed, not for resale or advertising. Every
        project keeps its DLD permit number and photos as supplied.
      </div>
      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[12.5px] font-semibold uppercase tracking-[0.14em] text-muted">Partner inventory · haus &amp; haus</p>
          <h1 className="mt-1 text-[24px] font-extrabold leading-tight tracking-[-0.02em] md:text-[30px]">Projects, listings and the arbitrage maths</h1>
          <p className="mt-1 text-[13.5px] text-muted">
            {data.projects.length} off-plan projects · {data.listings.length} sample listings
            {data.importedAt ? ` · imported ${new Date(data.importedAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dubai" })}` : ""}
          </p>
        </div>
        <div className="flex gap-1.5 rounded-full bg-surface p-1">
          {(
            [
              ["projects", `Off-plan (${data.projects.length})`],
              ["listings", `Ready (${data.listings.length})`],
              ["arbitrage", "Arbitrage"],
            ] as [Tab, string][]
          ).map(([t, label]) => (
            <button key={t} onClick={() => setTab(t)} className={`h-9 rounded-full px-4 text-[13.5px] font-semibold ${tab === t ? "bg-ink text-white" : "text-ink-2"}`}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {tab === "projects" && <Projects projects={data.projects} onOpen={setOpen} />}
      {tab === "listings" && (
        <Listings
          listings={data.listings}
          onLease={(l) => {
            setPickedLease(l);
            setTab("arbitrage");
          }}
        />
      )}
      {tab === "arbitrage" && (
        <Arbitrage
          projects={data.projects}
          leases={data.listings.filter((l) => l.kind === "rent" && l.department === "residential")}
          lease={pickedLease}
          setLease={setPickedLease}
          buy={pickedBuy}
          setBuy={setPickedBuy}
          roomRent={roomRent}
          partitionRent={partitionRent}
        />
      )}
      {open && (
        <ProjectSheet
          p={open}
          onClose={() => setOpen(null)}
          onYield={() => {
            setPickedBuy(open);
            setOpen(null);
            setTab("arbitrage");
          }}
        />
      )}
    </main>
  );
}

/* ---------- off-plan projects ---------- */

function Projects({ projects, onOpen }: { projects: PartnerProject[]; onOpen: (p: PartnerProject) => void }) {
  const [q, setQ] = useState("");
  const [area, setArea] = useState("");
  const [dev, setDev] = useState("");
  const [status, setStatus] = useState("");
  const [max, setMax] = useState("");
  const [sort, setSort] = useState<"new" | "cheap" | "soon">("new");
  const areas = useMemo(() => [...new Set(projects.map((p) => p.area))].sort(), [projects]);
  const devs = useMemo(() => [...new Set(projects.map((p) => p.developer))].sort(), [projects]);
  const statuses = useMemo(() => [...new Set(projects.map((p) => p.status))].sort(), [projects]);
  const shown = useMemo(() => {
    const m = Number(max) || Infinity;
    const needle = q.trim().toLowerCase();
    const xs = projects.filter(
      (p) =>
        (!area || p.area === area) &&
        (!dev || p.developer === dev) &&
        (!status || p.status === status) &&
        (p.priceFrom ?? 0) <= m &&
        (!needle || `${p.title} ${p.developer} ${p.area} ${p.type}`.toLowerCase().includes(needle)),
    );
    if (sort === "cheap") xs.sort((a, b) => (a.priceFrom ?? Infinity) - (b.priceFrom ?? Infinity));
    if (sort === "soon") xs.sort((a, b) => (a.completion ?? "9999").localeCompare(b.completion ?? "9999"));
    return xs;
  }, [projects, q, area, dev, status, max, sort]);
  const priced = shown.filter((p) => p.priceFrom);

  return (
    <section className="mt-6">
      <div className="flex flex-wrap gap-2">
        <input className={`${field} min-w-[200px] flex-1`} placeholder="Search project, developer, area" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className={field} value={area} onChange={(e) => setArea(e.target.value)} aria-label="Area">
          <option value="">All areas ({areas.length})</option>
          {areas.map((a) => (
            <option key={a}>{a}</option>
          ))}
        </select>
        <select className={field} value={dev} onChange={(e) => setDev(e.target.value)} aria-label="Developer">
          <option value="">All developers ({devs.length})</option>
          {devs.map((a) => (
            <option key={a}>{a}</option>
          ))}
        </select>
        <select className={field} value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status">
          <option value="">Any status</option>
          {statuses.map((a) => (
            <option key={a}>{a}</option>
          ))}
        </select>
        <select className={field} value={max} onChange={(e) => setMax(e.target.value)} aria-label="Budget">
          <option value="">Any budget</option>
          {[750_000, 1_000_000, 1_500_000, 2_000_000, 3_000_000, 5_000_000, 10_000_000].map((v) => (
            <option key={v} value={v}>
              Up to {short(v)}
            </option>
          ))}
        </select>
        <select className={field} value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} aria-label="Sort">
          <option value="new">Recently updated</option>
          <option value="cheap">Lowest price</option>
          <option value="soon">Earliest handover</option>
        </select>
      </div>
      <p className="mt-3 text-[13px] text-muted">
        {shown.length} projects
        {priced.length ? ` · from ${short(Math.min(...priced.map((p) => p.priceFrom!)))} · median ${short(priced.map((p) => p.priceFrom!).sort((a, b) => a - b)[Math.floor(priced.length / 2)])}` : ""}
      </p>
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {shown.slice(0, 120).map((p) => (
          <button key={p.id} onClick={() => onOpen(p)} className="overflow-hidden rounded-[18px] border border-line bg-white text-left transition-shadow hover:shadow-[0_12px_32px_rgb(0_0_0/0.08)]">
            <div className="relative aspect-[4/3] bg-surface">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {p.images[0] && <img src={p.images[0]} alt={p.title} loading="lazy" className="h-full w-full object-cover" />}
              <span className="absolute left-2.5 top-2.5 rounded-full bg-white/95 px-2.5 py-1 text-[11.5px] font-semibold">{p.status}</span>
            </div>
            <div className="p-3.5">
              <p className="line-clamp-1 text-[15px] font-bold">{p.title}</p>
              <p className="mt-0.5 line-clamp-1 text-[12.5px] text-muted">
                {p.developer} · {p.area}
              </p>
              <div className="mt-2.5 flex items-center justify-between text-[13px]">
                <span className="font-bold">{p.priceFrom ? `From ${short(p.priceFrom)}` : "Price on request"}</span>
                <span className="text-muted">{year(p.completion) ? `Handover ${year(p.completion)}` : ""}</span>
              </div>
              {p.bedrooms.length > 0 && <p className="mt-1 line-clamp-1 text-[12px] text-ink-2">{p.bedrooms.map((b) => `${b.kind} ${b.beds.join("/")} BR`).join(" · ")}</p>}
            </div>
          </button>
        ))}
      </div>
      {shown.length > 120 && <p className="mt-4 text-center text-[13px] text-muted">Showing 120 of {shown.length}. Narrow the filters to see the rest.</p>}
    </section>
  );
}

function ProjectSheet({ p, onClose, onYield }: { p: PartnerProject; onClose: () => void; onYield: () => void }) {
  const [i, setI] = useState(0);
  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/50 md:items-center" onClick={onClose} role="dialog" aria-modal="true" aria-label={p.title}>
      <div className="max-h-[92vh] w-full max-w-[880px] overflow-y-auto rounded-t-[22px] bg-white md:rounded-[22px]" onClick={(e) => e.stopPropagation()}>
        <div className="relative aspect-[16/9] bg-surface">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {p.images[i] && <img src={p.images[i]} alt={`${p.title}, photo ${i + 1}`} className="h-full w-full object-cover" />}
          <button onClick={onClose} className="absolute right-3 top-3 h-9 rounded-full bg-white px-3.5 text-[13px] font-semibold">
            Close
          </button>
        </div>
        {p.images.length > 1 && (
          <div className="flex gap-2 overflow-x-auto px-4 pt-3">
            {p.images.map((src, j) => (
              <button key={src} onClick={() => setI(j)} className={`h-14 w-20 shrink-0 overflow-hidden rounded-[8px] ${j === i ? "ring-2 ring-ink" : "opacity-70"}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}
        <div className="p-5 md:p-6">
          <h2 className="text-[24px] font-bold leading-tight">{p.title}</h2>
          <p className="mt-1 text-[14px] text-ink-2">
            {p.developer} · {p.area} · {p.type || "Residential"}
          </p>
          <dl className="mt-4 grid grid-cols-2 gap-3 text-[14px] md:grid-cols-4">
            <Fact k="Starting price" v={p.priceFrom ? aed(p.priceFrom) : "On request"} />
            <Fact k="Status" v={p.status} />
            <Fact k="Expected handover" v={p.completion ? new Date(p.completion).toLocaleDateString("en-GB", { month: "short", year: "numeric" }) : "TBC"} />
            <Fact k="DLD permit" v={p.permit ?? "Not supplied"} />
          </dl>
          {p.bedrooms.length > 0 && <p className="mt-4 text-[14px]">{p.bedrooms.map((b) => `${b.kind[0].toUpperCase()}${b.kind.slice(1)}s: ${b.beds.join(", ")} bedrooms`).join(" · ")}</p>}
          <div className="mt-5 flex flex-wrap gap-2">
            {p.priceFrom && (
              <button onClick={onYield} className="h-10 rounded-full bg-ink px-4 text-[14px] font-semibold text-white">
                Run yield maths
              </button>
            )}
          </div>
          <p className="mt-4 text-[12px] text-muted">Source: haus &amp; haus (ref {p.id}). Figures as supplied by the partner; verify price, payment plan and permit before quoting to a client.</p>
        </div>
      </div>
    </div>
  );
}

const Fact = ({ k, v }: { k: string; v: string }) => (
  <div className="rounded-[12px] bg-surface p-3">
    <dt className="text-[11.5px] text-muted">{k}</dt>
    <dd className="mt-0.5 font-semibold">{v}</dd>
  </div>
);

/* ---------- ready listings ---------- */

function Listings({ listings, onLease }: { listings: PartnerListing[]; onLease: (l: PartnerListing) => void }) {
  return (
    <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {listings.map((l) => (
        <div key={l.id} className="overflow-hidden rounded-[18px] border border-line bg-white">
          <div className="relative aspect-[4/3] bg-surface">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {l.images[0] && <img src={l.images[0]} alt={l.title} loading="lazy" className="h-full w-full object-cover" />}
            <span className="absolute left-2.5 top-2.5 rounded-full bg-white/95 px-2.5 py-1 text-[11.5px] font-semibold">
              {l.kind === "rent" ? "To rent" : "For sale"} · {l.department}
            </span>
          </div>
          <div className="p-3.5">
            <p className="text-[15px] font-bold">{l.title}</p>
            <p className="mt-0.5 line-clamp-1 text-[12.5px] text-muted">{l.address}</p>
            <p className="mt-2 text-[14px] font-bold">
              {aed(l.price)}
              <span className="font-medium text-muted">{l.kind === "rent" ? " / year" : ""}</span>
              {l.kind === "rent" && <span className="ml-1.5 text-[12.5px] font-medium text-muted">({aed(l.price / 12)}/mo)</span>}
            </p>
            <p className="mt-1 line-clamp-1 text-[12.5px] text-ink-2">
              {[l.bedrooms != null ? `${l.bedrooms} BR` : null, l.sqft ? `${l.sqft.toLocaleString("en-US")} sq ft` : null, l.intro].filter(Boolean).join(" · ")}
            </p>
            <div className="mt-3 flex items-center gap-3">
              {l.kind === "rent" && l.department === "residential" && (
                <button onClick={() => onLease(l)} className="h-9 rounded-full bg-ink px-3.5 text-[13px] font-semibold text-white">
                  Model as rent-to-rooms
                </button>
              )}
              <a href={l.url} target="_blank" rel="noopener noreferrer" className="text-[13px] text-brand underline">
                Source
              </a>
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}

/* ---------- arbitrage ---------- */

const num = (s: string) => Number(s.replace(/[^\d.]/g, "")) || 0;

function Input({ label, value, onChange, hint }: { label: string; value: string; onChange: (v: string) => void; hint?: string }) {
  return (
    <label className="block">
      <span className="text-[12.5px] font-medium text-ink-2">{label}</span>
      <input className={`${field} mt-1 w-full`} inputMode="decimal" value={value} onChange={(e) => onChange(e.target.value)} />
      {hint && <span className="mt-0.5 block text-[11.5px] text-muted">{hint}</span>}
    </label>
  );
}

function Out({ k, v, strong }: { k: string; v: string; strong?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-line py-2 last:border-0">
      <span className="text-[13.5px] text-ink-2">{k}</span>
      <span className={`font-figure ${strong ? "text-[18px] font-bold" : "text-[14px] font-semibold"}`}>{v}</span>
    </div>
  );
}

function Arbitrage(props: {
  projects: PartnerProject[];
  leases: PartnerListing[];
  lease: PartnerListing | null;
  setLease: (l: PartnerListing | null) => void;
  buy: PartnerProject | null;
  setBuy: (p: PartnerProject | null) => void;
  roomRent: number;
  partitionRent: number;
}) {
  return (
    <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
      <RentToRooms {...props} />
      <BuyToLet {...props} />
    </section>
  );
}

/** Stayshay's own model: lease a whole unit yearly, let it room by room monthly. */
function RentToRooms({ leases, lease, setLease, roomRent, partitionRent }: Parameters<typeof Arbitrage>[0]) {
  const [annual, setAnnual] = useState(String(lease?.price ?? 120000));
  const [rooms, setRooms] = useState(String(Math.max(2, lease?.bedrooms ?? 3)));
  const [perRoom, setPerRoom] = useState(String(roomRent));
  const [occ, setOcc] = useState("90");
  const [bills, setBills] = useState("1500");
  const [setup, setSetup] = useState("25000");
  const [last, setLast] = useState(lease?.id);
  if (lease && lease.id !== last) {
    setLast(lease.id);
    setAnnual(String(lease.price));
    setRooms(String(Math.max(2, lease.bedrooms ?? 3)));
  }
  const cost = num(annual) / 12 + num(bills);
  const income = num(rooms) * num(perRoom) * (num(occ) / 100);
  const margin = income - cost;
  const payback = margin > 0 ? num(setup) / margin : null;

  return (
    <div className="rounded-[20px] border border-line bg-white p-5">
      <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-muted">Model 1</p>
      <h2 className="mt-1 text-[20px] font-bold">Rent-to-rooms (lease yearly, let monthly)</h2>
      <p className="mt-1 text-[13.5px] text-ink-2">Lease a whole unit on a yearly contract and let each room monthly on Stayshay. Room rent defaults to today&apos;s Stayshay median.</p>
      <select className={`${field} mt-4 w-full`} value={lease?.id ?? ""} onChange={(e) => setLease(leases.find((l) => l.id === e.target.value) ?? null)} aria-label="Partner rental">
        <option value="">Custom unit</option>
        {leases.map((l) => (
          <option key={l.id} value={l.id}>
            {l.title}, {l.area} · {aed(l.price)}/yr
          </option>
        ))}
      </select>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Input label="Yearly lease (AED)" value={annual} onChange={setAnnual} />
        <Input label="Lettable rooms" value={rooms} onChange={setRooms} hint="Bedrooms (+ maid's room if permitted)" />
        <Input label="Rent per room / month" value={perRoom} onChange={setPerRoom} hint={`Stayshay median: room ${aed(roomRent)}, partition ${aed(partitionRent)}`} />
        <Input label="Occupancy %" value={occ} onChange={setOcc} />
        <Input label="Bills you cover / month" value={bills} onChange={setBills} hint="DEWA, chiller, Wi-Fi, cleaning" />
        <Input label="Setup (furniture, deposit, fees)" value={setup} onChange={setSetup} />
      </div>
      <div className="mt-4 rounded-[14px] bg-surface px-4 py-2">
        <Out k="Monthly cost (lease + bills)" v={aed(cost)} />
        <Out k="Monthly room income" v={aed(income)} />
        <Out k="Monthly margin" v={aed(margin)} strong />
        <Out k="Yearly margin" v={aed(margin * 12)} />
        <Out k="Payback on setup" v={payback ? `${payback.toFixed(1)} months` : "No payback"} />
      </div>
      <p className="mt-3 text-[11.5px] text-muted">Needs the landlord&apos;s written consent to sublet and must follow Dubai Municipality occupancy rules (no overcrowding, permitted partitions only).</p>
    </div>
  );
}

/** Off-plan or ready purchase, let long-term or room by room. */
function BuyToLet({ projects, buy, setBuy, roomRent }: Parameters<typeof Arbitrage>[0]) {
  const priced = useMemo(() => projects.filter((p) => p.priceFrom).sort((a, b) => a.priceFrom! - b.priceFrom!), [projects]);
  const [price, setPrice] = useState(String(buy?.priceFrom ?? priced[0]?.priceFrom ?? 1_000_000));
  const [rent, setRent] = useState("85000");
  const [svc, setSvc] = useState("15000");
  const [rooms, setRooms] = useState("2");
  const [last, setLast] = useState(buy?.id);
  if (buy && buy.id !== last) {
    setLast(buy.id);
    setPrice(String(buy.priceFrom ?? 0));
  }
  const p = num(price);
  const fees = p * 0.04 + p * 0.02 + 4_000; // DLD 4%, agency ~2%, admin/trustee (approx.)
  const gross = p ? (num(rent) / p) * 100 : 0;
  const net = p ? ((num(rent) - num(svc)) / (p + fees)) * 100 : 0;
  const roomsYear = num(rooms) * roomRent * 12 * 0.9;
  const roomsNet = p ? ((roomsYear - num(svc) - 18_000) / (p + fees)) * 100 : 0;

  return (
    <div className="rounded-[20px] border border-line bg-white p-5">
      <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-muted">Model 2</p>
      <h2 className="mt-1 text-[20px] font-bold">Buy-to-let yield (off-plan or ready)</h2>
      <p className="mt-1 text-[13.5px] text-ink-2">Pick a partner project or type a price. Compares a normal yearly tenant with letting room by room through Stayshay.</p>
      <select className={`${field} mt-4 w-full`} value={buy?.id ?? ""} onChange={(e) => setBuy(priced.find((x) => x.id === e.target.value) ?? null)} aria-label="Partner project">
        <option value="">Custom price</option>
        {priced.slice(0, 200).map((x) => (
          <option key={x.id} value={x.id}>
            {x.title} · from {short(x.priceFrom!)}
          </option>
        ))}
      </select>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Input label="Purchase price (AED)" value={price} onChange={setPrice} />
        <Input label="Yearly rent, one tenant" value={rent} onChange={setRent} hint="Use comparable rentals in the same area" />
        <Input label="Service charge / year" value={svc} onChange={setSvc} />
        <Input label="Rooms if let by room" value={rooms} onChange={setRooms} hint={`At Stayshay median ${aed(roomRent)}/room, 90% occupied`} />
      </div>
      <div className="mt-4 rounded-[14px] bg-surface px-4 py-2">
        <Out k="Purchase costs (DLD 4%, agency ~2%, admin)" v={aed(fees)} />
        <Out k="Gross yield, one tenant" v={`${gross.toFixed(2)}%`} />
        <Out k="Net yield, one tenant" v={`${net.toFixed(2)}%`} strong />
        <Out k="Yearly income, room by room" v={aed(roomsYear)} />
        <Out k="Net yield, room by room" v={`${roomsNet.toFixed(2)}%`} strong />
      </div>
      <p className="mt-3 text-[11.5px] text-muted">
        Indicative only. Room-by-room assumes AED 18,000/yr for bills, furnishing wear and management. Off-plan returns start at handover; check the developer&apos;s payment plan and resale rules.
      </p>
    </div>
  );
}
