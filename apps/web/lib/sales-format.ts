/** Formatting for sale items, safe for client bundles (no file store). */
export const bedLabel = (n: number | null) => (n === null ? null : n === 0 ? "Studio" : `${n} Bed${n > 1 ? "s" : ""}`);
export const aed = (n: number | null) => (n ? `AED ${n.toLocaleString("en-US")}` : "Price on request");
export const aedShort = (n: number | null) =>
  !n ? "On request" : n >= 1e6 ? `AED ${(n / 1e6).toFixed(n >= 1e7 ? 1 : 2).replace(/\.?0+$/, "")}M` : `AED ${Math.round(n / 1000)}K`;
export const handoverLabel = (ym: string | null) => {
  if (!ym) return null;
  const [y, m] = ym.split("-").map(Number);
  return `Q${Math.ceil(m / 3)} ${y}`;
};
export const slugArea = (s: string | null) => (s ?? "").toLowerCase().replace(/\([^)]*\)/g, "").trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

/** "Tower C, Binghatti Aquarise, Business Bay, Dubai" without repeats. */
export const place = (x: { building: string | null; community: string | null; area: string | null; emirate: string }) =>
  [x.building, x.community, x.area, x.emirate].filter((v, i, a) => v && a.indexOf(v) === i).join(", ");

/** Areas with something for sale, busiest first. */
export const saleAreas = (items: { area: string | null }[]) => {
  const n = new Map<string, number>();
  for (const x of items) if (x.area) n.set(x.area, (n.get(x.area) ?? 0) + 1);
  return [...n].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([a]) => a);
};
/** Handover years on offer, this year onwards. */
export const saleYears = (items: { handover: string | null }[]) =>
  [...new Set(items.flatMap((x) => (x.handover && /^\d{4}/.test(x.handover) ? [x.handover.slice(0, 4)] : [])))].filter((y) => Number(y) >= new Date().getFullYear()).sort();
