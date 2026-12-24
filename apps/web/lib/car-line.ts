import type { Vehicle } from "./fleet-data";

/**
 * The cars shown under every ride form. Prices come from the fleet (Admin → Fleet). Cars that aren't in it yet
 * (BMW, Range Rover, Escalade) are "on request" and never show a price.
 */
export interface LineCar {
  name: string;
  kind: "Mercedes" | "BMW" | "SUV" | "Sedan" | "Van";
  photo: string;
  seats: number;
  bags: number;
  /** One-way ride, from. 0 = on request. */
  from: number;
}
const ON_REQUEST: LineCar[] = [
  { name: "BMW 7 Series", kind: "BMW", photo: "/visuals/rides/line-bmw-7.webp", seats: 3, bags: 2, from: 0 },
  { name: "BMW X5", kind: "BMW", photo: "/visuals/rides/line-bmw-x5.webp", seats: 4, bags: 3, from: 0 },
  { name: "Range Rover", kind: "SUV", photo: "/visuals/rides/line-range-rover.webp", seats: 4, bags: 3, from: 0 },
  { name: "Cadillac Escalade", kind: "SUV", photo: "/visuals/rides/line-escalade.webp", seats: 6, bags: 5, from: 0 },
];
const KIND: Record<string, LineCar["kind"]> = { "e-class": "Mercedes", "s-class": "Mercedes", "v-class": "Mercedes", "g-class": "Mercedes", yukon: "SUV", "land-cruiser": "SUV", "lexus-es": "Sedan", hiace: "Van" };
const ORDER = ["Mercedes-Benz E-Class", "BMW 7 Series", "GMC Yukon Denali", "Mercedes-Benz S-Class", "BMW X5", "Lexus ES 300h", "Mercedes-Benz V-Class", "Range Rover", "Mercedes-AMG G 63", "Cadillac Escalade", "Toyota Land Cruiser", "Toyota Hiace, 12 seats"];
const rank = (n: string) => (ORDER.indexOf(n) + 1 || 99);

export function carLine(fleet: Vehicle[]): LineCar[] {
  const ours = fleet.filter((v) => v.active && KIND[v.key]).map((v) => ({ name: v.name, kind: KIND[v.key], photo: v.photo, seats: v.seats, bags: v.bags, from: v.transfer }));
  return [...ours, ...ON_REQUEST.filter((c) => !ours.some((o) => o.name === c.name))].sort((a, b) => rank(a.name) - rank(b.name));
}
