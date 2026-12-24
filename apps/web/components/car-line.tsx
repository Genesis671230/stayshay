import { readFleet } from "@/lib/fleet";
import { carLine } from "@/lib/car-line";
import { CarRail } from "./car-rail";

/** The cars, under the form: Mercedes, BMW, SUVs and vans, each with its own price or "on request". */
export async function CarLine({ rental = false }: { rental?: boolean }) {
  return <CarRail cars={carLine(await readFleet())} rental={rental} />;
}
