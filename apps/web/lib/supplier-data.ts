import { cityOf, isCity, type CityId } from "./city-data";
import { SERVICES } from "./services";

/** Cars, drivers and care professionals who list with us. Shared by the public form, the admin and the server. */
export type SupplierKind = "ride" | "care";
export type SupplierStatus = "pending" | "live" | "hidden" | "archived";
export type RideOffer = "with_driver" | "car_only" | "driver_only";
export const STATUS_NAME: Record<SupplierStatus, string> = { pending: "Waiting for review", live: "Live", hidden: "Hidden", archived: "Archived" };

export const RIDE_OFFERS: { id: RideOffer; name: string; hint: string; photo: string }[] = [
  { id: "with_driver", name: "Car with a driver", hint: "You drive, or someone drives for you", photo: "/visuals/gen/door-pickup.webp" },
  { id: "car_only", name: "Car to rent out", hint: "The customer drives it", photo: "/visuals/rides/luxury.webp" },
  { id: "driver_only", name: "Driver without a car", hint: "You drive our partners’ cars", photo: "/visuals/gen/highway-night.webp" },
];
export const RIDE_JOBS: [string, string][] = [
  ["airport", "Airport pick-up"], ["city", "City to city"], ["lift", "Monthly car lift"], ["hourly", "By the hour"],
  ["tours", "Tours and desert"], ["school", "School transport"], ["events", "Weddings and events"], ["rental", "Daily or monthly rental"],
];
export const CAR_TYPES = ["Sedan", "SUV", "Luxury sedan", "Luxury SUV", "Van (up to 8)", "Minibus (9 to 30)", "Bus", "Limousine", "4x4 for the desert"];
export const LANGUAGES = ["English", "Arabic", "Hindi", "Urdu", "Tagalog", "Malayalam", "Bengali", "Tamil", "Russian", "French", "Chinese", "Persian"];
export const PERMITS: [string, string][] = [["yes", "Yes, valid"], ["applying", "Applied for it"], ["no", "Not yet"]];
/** What someone can offer at a home: care first, then the household jobs. */
export const CARE_JOBS: [string, string][] = SERVICES.filter((s) => s.group === "care" ? !!s.parent : s.group === "maintenance" && s.slug !== "pick-and-drop").map((s) => [s.slug, s.name.replace(/ at home$/i, "")]);
const JOBS: Record<SupplierKind, Map<string, string>> = { ride: new Map(RIDE_JOBS), care: new Map(CARE_JOBS) };
export const jobName = (k: SupplierKind, id: string) => JOBS[k].get(id) ?? id;

export const RATES: Record<SupplierKind, [keyof Rates, string][]> = {
  ride: [["trip", "Airport trip"], ["hour", "Per hour"], ["day", "Per day"], ["month", "Per month"]],
  care: [["visit", "Per visit"], ["hour", "Per hour"]],
};
export interface Rates {
  trip?: number;
  hour?: number;
  day?: number;
  month?: number;
  visit?: number;
}

export interface SupplierInput {
  kind: SupplierKind;
  offer?: RideOffer;
  city: CityId;
  areas: string;
  jobs: string[];
  about: string;
  car?: { model: string; year: number; type: string; seats: number; bags: number; color: string; plate: string; count: number };
  /** The driver, or the care professional. */
  person?: { name: string; gender: "" | "woman" | "man"; years: number; permit: string; languages: string[]; business: string };
  rates: Rates;
  name: string;
  phone: string;
  email: string;
}
export interface Supplier extends SupplierInput {
  id: string;
  status: SupplierStatus;
  photos: string[];
  adminNote?: string;
  userId?: string | null;
  source: "web" | "admin";
  createdAt: string;
  updatedAt: string;
}
/** What visitors may see. No phone, plate, full name, email or notes. */
export interface PublicSupplier {
  id: string;
  kind: SupplierKind;
  title: string;
  line: string;
  photo: string | null;
  jobs: string[];
}

export const blankSupplier = (kind: SupplierKind, city: CityId = ""): SupplierInput => ({
  kind,
  ...(kind === "ride" && { offer: "with_driver" as RideOffer, car: { model: "", year: 0, type: CAR_TYPES[0], seats: 4, bags: 2, color: "", plate: "", count: 1 } }),
  city, areas: "", jobs: [], about: "",
  person: { name: "", gender: "", years: 0, permit: "", languages: ["English"], business: "" },
  rates: {}, name: "", phone: "", email: "",
});

export const hasCar = (s: Pick<SupplierInput, "kind" | "offer">) => s.kind === "ride" && s.offer !== "driver_only";
export const hasPerson = (s: Pick<SupplierInput, "kind" | "offer">) => s.kind === "care" || s.offer !== "car_only";
const first = (n: string) => n.trim().split(/\s+/)[0] ?? "";

export function supplierTitle(s: SupplierInput): string {
  if (hasCar(s) && s.car?.model) return `${s.car.model}${s.car.year ? ` ${s.car.year}` : ""}`;
  if (s.kind === "ride") return `${first(s.person?.name || s.name)}, driver`;
  return s.person?.business || first(s.person?.name || s.name);
}
export function supplierLine(s: SupplierInput): string {
  const p = s.person;
  return [
    hasCar(s) && s.car && `${s.car.seats} seats`,
    hasCar(s) && s.offer === "with_driver" && "with a driver",
    s.offer === "car_only" && "you drive",
    s.kind === "care" && s.jobs.slice(0, 2).map((j) => jobName("care", j)).join(" and "),
    p && hasPerson(s) && p.years > 0 && `${p.years} years of work`,
    s.city && `in ${cityOf(s.city).name}`,
  ].filter(Boolean).join(", ");
}

const str = (x: unknown, n: number) => (typeof x === "string" ? x.replace(/[\u0000-\u0009\u000b-\u001f]/g, " ").trim().slice(0, n) : "");
const num = (x: unknown, max: number, min = 0) => Math.max(min, Math.min(max, Math.round(Number(x) || 0)));

/** Clean what was sent and say what is missing, field by field. `phone` is checked by the caller's own rules. */
export function cleanSupplier(raw: unknown): { value: SupplierInput; errors: Record<string, string> } {
  const b = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const c = (b.car ?? {}) as Record<string, unknown>;
  const p = (b.person ?? {}) as Record<string, unknown>;
  const r = (b.rates ?? {}) as Record<string, unknown>;
  const kind: SupplierKind = b.kind === "care" ? "care" : "ride";
  const offer = kind === "ride" ? (RIDE_OFFERS.find((o) => o.id === b.offer)?.id ?? "with_driver") : undefined;
  const value: SupplierInput = {
    kind,
    ...(offer && { offer }),
    city: isCity(b.city) ? b.city : "",
    areas: str(b.areas, 200),
    jobs: (Array.isArray(b.jobs) ? b.jobs : []).map(String).filter((j) => JOBS[kind].has(j)).slice(0, 20),
    about: str(b.about, 1200),
    rates: Object.fromEntries(RATES[kind].map(([k]) => [k, num(r[k], 200000)]).filter(([, v]) => v)) as Rates,
    name: str(b.name, 60),
    phone: str(b.phone, 30),
    email: /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(str(b.email, 200)) ? str(b.email, 200).toLowerCase() : "",
  };
  if (hasCar(value)) value.car = { model: str(c.model, 60), year: num(c.year, 2030), type: CAR_TYPES.includes(String(c.type)) ? String(c.type) : CAR_TYPES[0], seats: num(c.seats, 80, 1), bags: num(c.bags, 80), color: str(c.color, 30), plate: str(c.plate, 20), count: num(c.count, 500, 1) };
  if (hasPerson(value)) value.person = { name: str(p.name, 60) || value.name, gender: p.gender === "woman" || p.gender === "man" ? p.gender : "", years: num(p.years, 60), permit: PERMITS.some(([k]) => k === p.permit) ? String(p.permit) : "", languages: (Array.isArray(p.languages) ? p.languages : []).map(String).filter((l) => LANGUAGES.includes(l)), business: str(p.business, 80) };
  const errors: Record<string, string> = {};
  if (!value.jobs.length) errors.jobs = "Choose at least one.";
  if (value.car && value.car.model.length < 2) errors.model = "Which car is it?";
  if (value.car && value.car.year && value.car.year < 1980) errors.year = "Check the year.";
  if (value.name.length < 2) errors.name = "Enter your name.";
  return { value, errors };
}
