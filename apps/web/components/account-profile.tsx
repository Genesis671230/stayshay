"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, Check, Mail, Pencil, Phone, ShieldCheck, X } from "lucide-react";
import { Shay } from "./shay";

type U = { name: string; email: string; phone: string | null; picture: string | null; provider: string; admin: boolean };

/** Profile header: photo you can change in one tap, name, contact details, and an edit sheet (not a settings form). */
export function ProfileCard({ user, complete, stats }: { user: U; complete: boolean; stats: { label: string; value: number; href: string }[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState(complete && !user.phone);
  const [picture, setPicture] = useState(user.picture);
  const [uploading, setUploading] = useState(false);
  const [photoErr, setPhotoErr] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  async function upload(file: File) {
    setUploading(true);
    setPhotoErr("");
    const body = new FormData();
    body.append("photo", file);
    const r = await fetch("/api/auth/avatar", { method: "POST", body }).catch(() => null);
    const j = await r?.json().catch(() => null);
    setUploading(false);
    if (j?.ok) {
      setPicture(j.picture);
      router.refresh();
    } else setPhotoErr(j?.error ?? "Upload failed");
  }

  return (
    <section className="overflow-hidden rounded-[28px] bg-white shadow-[0_20px_50px_-24px_rgb(9_44_34/0.35)] ring-1 ring-line">
      <div className="h-24 bg-[radial-gradient(120%_140%_at_0%_0%,#1f9e6c_0%,#0d4a33_55%,#072a1d_100%)] sm:h-28" />
      <div className="px-5 pb-5 sm:px-7">
        <div className="-mt-12 flex items-end justify-between gap-3">
          <button onClick={() => fileRef.current?.click()} className="group relative size-24 shrink-0 overflow-hidden rounded-full bg-mint ring-4 ring-white" aria-label="Change profile photo">
            {picture ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={picture} alt="" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
            ) : (
              <span className="flex h-full items-center justify-center text-[36px] font-bold text-brand">{user.name[0]}</span>
            )}
            <span className={`absolute inset-0 grid place-items-center bg-black/45 text-white transition-opacity ${uploading ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}>
              {uploading ? <span className="size-5 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <Camera className="size-6" />}
            </span>
            {!picture && !uploading && (
              <span className="absolute bottom-1 right-1 grid size-7 place-items-center rounded-full bg-[#158256] text-white ring-2 ring-white">
                <Camera className="size-3.5" />
              </span>
            )}
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
          <button onClick={() => setEditing(true)} className="mb-1 inline-flex h-10 items-center gap-1.5 rounded-full border border-line-strong bg-white px-4 text-[13.5px] font-semibold text-ink hover:border-ink">
            <Pencil className="size-3.5" /> Edit profile
          </button>
        </div>
        {photoErr && <p className="mt-2 text-[12.5px] font-medium text-red-600">{photoErr}</p>}
        <h1 className="mt-3 text-[26px] font-extrabold tracking-[-0.03em]">{user.name}</h1>
        <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[13.5px] text-muted">
          <span className="inline-flex items-center gap-1.5">
            <Mail className="size-3.5" /> {user.email}
          </span>
          {user.phone ? (
            <span className="inline-flex items-center gap-1.5">
              <Phone className="size-3.5" /> +{user.phone}
            </span>
          ) : (
            <button onClick={() => setEditing(true)} className="inline-flex items-center gap-1.5 font-semibold text-[#158256]">
              <Phone className="size-3.5" /> Add WhatsApp number
            </button>
          )}
          <span className="inline-flex items-center gap-1.5 text-[#158256]">
            <ShieldCheck className="size-3.5" /> {user.provider === "google" ? "Verified with Google" : "Email account"}
          </span>
        </div>
        <div className={`mt-5 grid ${stats.length > 3 ? "grid-cols-4" : "grid-cols-3"} divide-x divide-line rounded-[18px] bg-surface`}>
          {stats.map((s) => (
            <a key={s.label} href={s.href} className="px-2 py-3 text-center hover:bg-black/[0.03]">
              <span className="block font-figure text-[22px] font-bold text-ink">{s.value}</span>
              <span className="block text-[12px] font-medium text-muted">{s.label}</span>
            </a>
          ))}
        </div>
      </div>
      {editing && <EditSheet user={user} complete={complete} onClose={() => setEditing(false)} />}
    </section>
  );
}

function EditSheet({ user, complete, onClose }: { user: U; complete: boolean; onClose: () => void }) {
  const router = useRouter();
  const [f, setF] = useState({ name: user.name, phone: user.phone ? `+${user.phone}` : "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const field = "h-12 w-full rounded-[12px] border border-line-strong bg-white px-3.5 text-[15px] outline-none focus:border-ink";
  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/50 sm:items-center" onClick={onClose}>
      <form
        onClick={(e) => e.stopPropagation()}
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          const res = await fetch("/api/auth/profile", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(f) });
          const j = await res.json().catch(() => ({}));
          setBusy(false);
          if (res.ok) {
            setErrors({});
            setSaved(true);
            router.refresh();
            setTimeout(onClose, 600);
          } else setErrors(j.errors ?? {});
        }}
        className="w-full max-w-[440px] rounded-t-[22px] bg-white p-5 pb-8 sm:rounded-[22px]"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-[19px] font-bold">Edit profile</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="grid size-9 place-items-center rounded-full hover:bg-surface">
            <X className="size-4" />
          </button>
        </div>
        {complete && !user.phone && (
          <div className="mt-3 flex items-center gap-3 rounded-[16px] bg-mint p-3.5">
            <Shay size={40} mood="happy" glow={false} />
            <p className="text-[13.5px] font-medium text-brand">Add your WhatsApp so owners and our team can reach you about viewings.</p>
          </div>
        )}
        <label className="mt-4 block">
          <span className="mb-1.5 block text-[13px] font-semibold">Name</span>
          <input className={field} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
          {errors.name && <span className="mt-1 block text-[12.5px] text-warn">{errors.name}</span>}
        </label>
        <label className="mt-3 block">
          <span className="mb-1.5 block text-[13px] font-semibold">Phone / WhatsApp</span>
          <input className={field} type="tel" inputMode="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} placeholder="050 123 4567" />
          {errors.phone && <span className="mt-1 block text-[12.5px] text-warn">{errors.phone}</span>}
        </label>
        <p className="mt-3 text-[12.5px] text-muted">Email: {user.email} (can’t be changed)</p>
        <button disabled={busy} className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-[12px] bg-[#158256] text-[15px] font-semibold text-white disabled:opacity-60">
          {saved ? (
            <>
              <Check className="size-4" /> Saved
            </>
          ) : busy ? (
            "Saving…"
          ) : (
            "Save changes"
          )}
        </button>
      </form>
    </div>
  );
}

export function SignOut() {
  const router = useRouter();
  return (
    <button
      onClick={async () => {
        await fetch("/api/auth/logout", { method: "POST" });
        router.push("/");
        router.refresh();
      }}
      className="w-full py-3 text-center text-[14px] text-muted underline"
    >
      Sign out
    </button>
  );
}
