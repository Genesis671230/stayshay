import { RideFamilyHub, rideHubMetadata } from "@/components/ride-family-hub";

export const metadata = rideHubMetadata("airport-pickup");

export default function Page() {
  return <RideFamilyHub f="airport-pickup" />;
}
