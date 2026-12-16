import { areaRidePlaces, placeForSlug } from "./area-rides";
import { roadKm, driveMinutes, type Place } from "./rides";
import { RIDE_SERVICES, SERVICE_BY_KEY, fleetFor, priceFor, unitLabel, type RideService, type Vehicle } from "./fleet-data";

/** Ride service pages: /rides, /rides/<service> (Dubai-wide) and /rides/<service>/<area> (one per area). */

export const ridePagePath = (s: RideService, p?: Place) => (p ? `/rides/${s.key}/${p.area}` : `/rides/${s.key}`);
export const allRidePagePaths = () => ["/rides", ...RIDE_SERVICES.flatMap((s) => [ridePagePath(s), ...areaRidePlaces().map((p) => ridePagePath(s, p))])];

/** Dubai's centre for the Dubai-wide hub pages. */
const CENTRE = { lat: 25.197, lng: 55.274 } as Place;

export function legs(s: RideService, p?: Place) {
  const at = p ?? CENTRE;
  return s.destinations.map((d) => {
    const km = roadKm(at, d as unknown as Place);
    return { name: d.name, km, minutes: driveMinutes(km) };
  });
}

/** Each car this service uses, priced from this area (distance to the nearest destination). */
export function pricedCars(fleet: Vehicle[], s: RideService, p?: Place) {
  const near = Math.min(...legs(s, p).map((l) => l.km));
  return fleetFor(fleet, s)
    .map((v) => ({ ...v, price: priceFor(v, s, p ? near : 0) }))
    .sort((a, b) => a.price - b.price);
}

export const resolveRidePage = (service: string, area?: string) => {
  const s = SERVICE_BY_KEY.get(service as RideService["key"]);
  const p = area ? placeForSlug(area) : undefined;
  return { s, p, unit: s ? unitLabel(s.unit) : "" };
};
