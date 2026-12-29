import type { Metadata } from "next";
import { cityText, isCity, type CityId } from "./city-data";
import { readJson, updateJson } from "./store";

/** The city the whole site starts in, chosen in Admin → City & region (site-settings.json). "" = all of the UAE. Dubai until the team picks (Dec 29). */
export interface SiteSettings {
  city: CityId;
  updatedAt?: string;
}
const FILE = "site-settings.json";

export async function siteCity(): Promise<CityId> {
  const s = await readJson<Partial<SiteSettings>>(FILE, {});
  return isCity(s.city) ? s.city : "dubai";
}

export async function setSiteCity(city: CityId) {
  return updateJson<Partial<SiteSettings>>(FILE, {}, (cur) => ({ ...cur, city, updatedAt: new Date().toISOString() }));
}

const deep = (x: unknown, id: CityId): unknown => (typeof x === "string" ? (x.startsWith("/") || x.startsWith("http") ? x : cityText(x, id)) : Array.isArray(x) ? x.map((y) => deep(y, id)) : x && typeof x === "object" && Object.getPrototypeOf(x) === Object.prototype ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, deep(v, id)])) : x);

/**
 * Page titles and descriptions for the site's city. With no city set they stay exactly as written, because those are the
 * words people search for today; pick Abu Dhabi in the admin and every one of them says Abu Dhabi.
 */
export async function inSiteCity(m: Metadata): Promise<Metadata> {
  const id = await siteCity();
  return id ? (deep(m, id) as Metadata) : m;
}
export const cityMetadata = (m: Metadata) => () => inSiteCity(m);
