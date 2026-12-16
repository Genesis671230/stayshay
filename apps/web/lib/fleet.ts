import { readJson, updateJson } from "./store";
import { DEFAULT_FLEET, type ServiceKey, type Vehicle } from "./fleet-data";

/** The live fleet (fleet.json in the data dir), edited in Admin → Fleet. Falls back to the defaults. */
export async function readFleet(): Promise<Vehicle[]> {
  const list = await readJson<Vehicle[] | null>("fleet.json", null);
  return list?.length ? list : DEFAULT_FLEET;
}

const SERVICES: ServiceKey[] = ["airport-pickup", "desert-safari", "city-tours", "weekend-trips", "student-transport", "student-limousine", "corporate-fleet", "wedding-cars"];

/** Clean one vehicle from the admin form. Throws a readable message when it can't be saved. */
export function cleanVehicle(v: Partial<Vehicle>): Vehicle {
  const str = (x: unknown, n: number) => (typeof x === "string" ? x.trim().slice(0, n) : "");
  const num = (x: unknown, max = 100000) => Math.max(0, Math.min(max, Math.round(Number(x) || 0)));
  const name = str(v.name, 60);
  if (name.length < 2) throw new Error("Give the car a name");
  const photo = str(v.photo, 400);
  if (!/^(\/|https:\/\/)/.test(photo)) throw new Error("Photo must be a /path or an https link");
  const key = (str(v.key, 40) || name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return {
    key,
    name,
    class: str(v.class, 60) || "Car",
    seats: Math.max(1, num(v.seats, 60)),
    bags: num(v.bags, 60),
    photo,
    hour: num(v.hour),
    minHours: Math.max(1, num(v.minHours, 24)),
    day: num(v.day),
    transfer: num(v.transfer),
    month: num(v.month),
    safari: num(v.safari),
    package5: num(v.package5),
    services: (Array.isArray(v.services) ? v.services : []).filter((s): s is ServiceKey => SERVICES.includes(s as ServiceKey)),
    active: v.active !== false,
    note: str(v.note, 200) || undefined,
  };
}

export async function saveVehicle(v: Partial<Vehicle>, prevKey?: string) {
  const item = cleanVehicle(v);
  return updateJson<Vehicle[]>("fleet.json", [], async (cur) => {
    const list = cur.length ? cur : DEFAULT_FLEET;
    const rest = list.filter((x) => x.key !== (prevKey || item.key) && x.key !== item.key);
    const at = list.findIndex((x) => x.key === (prevKey || item.key));
    if (at < 0) return [...rest, item];
    rest.splice(Math.min(at, rest.length), 0, item);
    return rest;
  });
}

export async function removeVehicle(key: string) {
  return updateJson<Vehicle[]>("fleet.json", [], (cur) => (cur.length ? cur : DEFAULT_FLEET).filter((x) => x.key !== key));
}
