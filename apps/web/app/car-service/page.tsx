import { RideFamilyHub, rideHubMetadata } from "@/components/ride-family-hub";

export const metadata = rideHubMetadata("car-service");

export default function Page() {
  return <RideFamilyHub f="car-service" />;
}
