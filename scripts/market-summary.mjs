/** Listings in, medians out. Kept apart from the importer so it can be tested without spending money. */
const km = (a, b) => {
  const r = (x) => (x * Math.PI) / 180;
  const h = Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lng - a.lng) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
};
const at = (list, q) => {
  const i = (list.length - 1) * q;
  return list[Math.floor(i)] + (list[Math.ceil(i)] - list[Math.floor(i)]) * (i % 1);
};
const tidy = (n, buy) => Math.round(n / (buy ? 5000 : 500)) * (buy ? 5000 : 500);
export const MIN_SAMPLE = 5;

/** Yearly rent in AED. Null when the period is short-term or unknown, so weekly prices never count as yearly ones. */
export function yearly(row) {
  const p = String(row.pricePeriod ?? "").toLowerCase();
  return /year|annual/.test(p) ? row.priceAmount : /month/.test(p) ? row.priceAmount * 12 : null;
}
export function beds(row) {
  const v = String(row.numBedrooms ?? "").toLowerCase();
  if (v.includes("studio")) return 0;
  const n = parseInt(v, 10);
  return Number.isInteger(n) && n >= 0 && n <= 3 ? n : null;
}

/** results: [{ source, purpose, rows }]. A wrong place name can return the whole city, so every row must sit within 4 km. */
export function summarise(area, results) {
  const groups = { rent: {}, buy: {} };
  const seen = new Set();
  const sources = new Set();
  let used = 0;
  let dropped = 0;
  const why = {};
  for (const { source, purpose, rows } of results)
    for (const r of rows) {
      const geo = r.geo?.lat != null ? r.geo : r.latitude != null ? { lat: r.latitude, lng: r.longitude } : null;
      const b = beds(r);
      const price = purpose === "rent" ? yearly(r) : r.priceAmount;
      const sane = purpose === "rent" ? price >= 8000 && price <= 2_000_000 : price >= 100_000 && price <= 60_000_000;
      const no = (r.rowType && r.rowType !== "listing") || (r.currency && r.currency !== "AED") ? "not a listing in AED" : !geo ? "no location" : km(area, geo) > 4 ? "another area" : b == null ? "no bedrooms" : !sane ? "no usable price" : null;
      if (no) {
        why[no] = (why[no] ?? 0) + 1;
        dropped++;
        continue;
      }
      // The same flat is often on both sites: same size, beds and price counts once.
      const id = r.size ? `${purpose}:${b}:${Math.round(r.size)}:${price}` : `${source}:${r.id ?? r.url}`;
      if (seen.has(id)) continue;
      seen.add(id);
      (groups[purpose][b] ??= []).push(price);
      sources.add(source);
      used++;
    }
  const sum = (g, buy) =>
    Object.fromEntries(
      Object.entries(g)
        .filter(([, v]) => v.length >= MIN_SAMPLE)
        .map(([b, v]) => {
          v.sort((x, y) => x - y);
          return [b, { n: v.length, median: tidy(at(v, 0.5), buy), low: tidy(at(v, 0.25), buy), high: tidy(at(v, 0.75), buy) }];
        }),
    );
  return { rent: sum(groups.rent, false), buy: sum(groups.buy, true), sources: [...sources], used, dropped, why };
}
