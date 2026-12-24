import { RideBooking } from "./ride-booking";

export type RideCar = { key: string; name: string; class: string; seats: number; bags: number; photo: string; price: number; minHours: number };

/** Booking card for the priced services (safari, hourly driver, day trips): the same short form, at the page's own lowest price. */
export function RideRequest({ serviceName, unitLabel, unit, area, cars, destinations, wa }: { service: string; serviceName: string; unitLabel: string; unit: "transfer" | "safari" | "hour" | "day" | "month" | "package5"; area: string; cars: RideCar[]; destinations: string[]; wa: string; dark?: boolean }) {
  if (!cars.length) return null;
  const hourly = unit === "hour";
  const low = cars.reduce((a, b) => (b.price * (hourly ? b.minHours : 1) < a.price * (hourly ? a.minHours : 1) ? b : a));
  return (
    <div className="mx-auto max-w-[760px]">
      <RideBooking mode="service" what={serviceName} area={area} destinations={destinations} price={low.price} unitLabel={unitLabel} hourly={hourly} minHours={low.minHours} wa={wa} />
    </div>
  );
}
