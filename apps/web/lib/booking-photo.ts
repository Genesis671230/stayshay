import { carLine } from "./car-line";
import { DEFAULT_FLEET } from "./fleet-data";
import { isSelfDrive, type RideBooking } from "./ride-format";
import { RP } from "./ride-photos";
import { SUPERCARS } from "./supercars";

/** The picture on a ride's booking page: the car they picked when we have it, else a scene for that kind of trip. `line` says honestly which. */
export function ridePhoto(b: Pick<RideBooking, "car" | "mode" | "from" | "flight" | "what" | "driver">): { src: string; line: string } {
  const name = b.car?.trim().toLowerCase();
  const hit = name ? (SUPERCARS.find((c) => c.name.toLowerCase() === name)?.photo ?? carLine(DEFAULT_FLEET).find((c) => c.name.toLowerCase() === name)?.photo) : undefined;
  if (hit) return { src: hit, line: "The model you picked. Colour and details can differ." };
  const line = "Example picture, not your exact car.";
  if (b.mode === "monthly") return { src: RP.commute, line };
  if (b.flight || /airport|DXB|DWC|AUH|terminal/i.test(b.from ?? "")) return { src: RP.arrivals, line };
  if (isSelfDrive(b)) return { src: RP.sedan, line };
  return { src: RP.chauffeur, line };
}
