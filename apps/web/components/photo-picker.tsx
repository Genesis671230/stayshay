"use client";

import { ImagePlus, X } from "lucide-react";
import { shrink } from "@/lib/shrink";

/** Photos as small data URLs. The first one is the cover. */
export function PhotoPicker({ photos, onChange, max = 8, hint }: { photos: string[]; onChange: (p: string[]) => void; max?: number; hint?: string }) {
  const add = async (files: FileList | null) => {
    const list = [...(files ?? [])].filter((f) => f.type.startsWith("image/")).slice(0, max - photos.length);
    const small = await Promise.all(list.map(shrink));
    onChange([...photos, ...small.filter((x): x is string => !!x)].slice(0, max));
  };
  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
      {photos.map((p, i) => (
        <span key={p.slice(-40) + i} className="relative block aspect-[4/3] overflow-hidden rounded-[12px] bg-surface">
          {/* eslint-disable-next-line @next/next/no-img-element -- a photo the person just picked */}
          <img src={p} alt={`Photo ${i + 1}`} className="size-full object-cover" />
          {i === 0 && <span className="absolute bottom-1.5 left-1.5 rounded-[8px] bg-white px-2 py-0.5 text-[12px] font-bold text-ink">Cover</span>}
          <button type="button" aria-label={`Remove photo ${i + 1}`} onClick={() => onChange(photos.filter((_, n) => n !== i))} className="absolute right-0 top-0 grid size-11 place-items-center"><span className="grid size-7 place-items-center rounded-full bg-white text-ink"><X className="size-4" /></span></button>
        </span>
      ))}
      {photos.length < max && (
        <label className={`relative flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[12px] border-2 border-dashed border-line-strong bg-surface text-center text-ink focus-within:border-brand hover:border-brand ${photos.length ? "aspect-[4/3]" : "col-span-full h-[180px]"}`}>
          <ImagePlus className="size-6" aria-hidden />
          <span className="text-[16px] font-semibold">{photos.length ? "Add more" : "Add photos"}</span>
          {!photos.length && hint && <span className="px-6 text-[14px] text-ink-2">{hint}</span>}
          <input type="file" accept="image/*" multiple aria-label="Add photos" onChange={(e) => (void add(e.target.files), (e.target.value = ""))} className="absolute inset-0 size-full cursor-pointer opacity-0" />
        </label>
      )}
    </div>
  );
}
