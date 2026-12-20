import { SITE } from "@/lib/seo";

/** A2A agent card at /.well-known/agent-card.json and /.well-known/agent.json (rewrites). Endpoint: /a2a (JSON-RPC). */
export function GET() {
  const skill = (id: string, name: string, description: string, tags: string[], examples: string[]) => ({ id, name, description, tags, examples });
  return Response.json(
    {
      protocolVersion: "0.3.0",
      name: "Stayshay",
      description: "Finds monthly rooms, bed spaces, partitions, studios and family homes in the UAE, quotes private rides and airport pick-ups, and lists care-at-home services. For bookings, use the MCP server at /mcp (book_ride, request_viewing, reserve_place, book_service).",
      supportedInterfaces: [{ url: `${SITE}/a2a`, protocolBinding: "JSONRPC", protocolVersion: "1.0" }],
      url: `${SITE}/a2a`,
      preferredTransport: "JSONRPC",
      version: "1.0.0",
      provider: { organization: "Stayshay", url: SITE },
      documentationUrl: `${SITE}/auth.md`,
      capabilities: { streaming: false, pushNotifications: false, stateTransitionHistory: false },
      defaultInputModes: ["text/plain"],
      defaultOutputModes: ["text/plain", "application/json"],
      skills: [
        skill("find-home", "Find a monthly home", "Live bed spaces, partitions, rooms and studios with prices and links.", ["rent", "dubai", "bed space", "studio"], ["female bed space in Karama under 900", "studio in JVC under 4000"]),
        skill("ride-quote", "Quote a ride or airport pick-up", "Starting prices for private transfers and city-to-city rides in the UAE.", ["airport", "transfer", "taxi"], ["DXB to Dubai Marina", "Dubai to Al Ain"]),
        skill("care-services", "Care at home and home services", "Salon, grooming, nails, massage, physio, cleaning, AC and handyman at the person's door.", ["salon", "massage", "cleaning"], ["massage at home", "AC service"]),
      ],
    },
    { headers: { "access-control-allow-origin": "*", "cache-control": "public, max-age=3600" } },
  );
}
