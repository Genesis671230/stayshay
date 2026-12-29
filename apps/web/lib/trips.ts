/** Trips people take most, one tap to a price. Used by the ride form and the search panel (no heavy imports: it ships to the browser). */
export type Pin = { id?: string; name: string; lat: number; lng: number };
/** Where the car meets you at each airport, by place id (lib/rides.ts PLACES). The only copy: the forms, the search and the prices all read it. */
export const AIRPORT_PINS = {
  dxb: { name: "Dubai International Airport (DXB)", where: "Dubai", lat: 25.2486, lng: 55.3525 },
  "dxb-t1": { name: "DXB Terminal 1", where: "Dubai Airport", lat: 25.2487, lng: 55.3528 },
  "dxb-t2": { name: "DXB Terminal 2", where: "Dubai Airport, Al Qusais side", lat: 25.266, lng: 55.3572 },
  "dxb-t3": { name: "DXB Terminal 3", where: "Dubai Airport, Emirates", lat: 25.2457, lng: 55.3587 },
  dwc: { name: "Al Maktoum International Airport (DWC)", where: "Dubai South", lat: 24.8857, lng: 55.1583 },
  auh: { name: "Zayed International Airport, Abu Dhabi (AUH)", where: "Abu Dhabi", lat: 24.4431, lng: 54.6511 },
  shj: { name: "Sharjah International Airport (SHJ)", where: "Sharjah", lat: 25.3214, lng: 55.5203 },
  rkt: { name: "Ras Al Khaimah International Airport (RKT)", where: "Ras Al Khaimah", lat: 25.613, lng: 55.9404 },
  fjr: { name: "Fujairah International Airport (FJR)", where: "Fujairah", lat: 25.1127, lng: 56.3337 },
  aan: { name: "Al Ain International Airport (AAN)", where: "Al Ain", lat: 24.2608, lng: 55.6138 },
} as const;
export type AirportId = keyof typeof AIRPORT_PINS;
export const airportPin = (id: AirportId): Pin => ({ id, name: AIRPORT_PINS[id].name, lat: AIRPORT_PINS[id].lat, lng: AIRPORT_PINS[id].lng });
const T3 = airportPin("dxb-t3");
export const TRIPS: { label: string; note: string; photo: string; from: Pin; to: Pin }[] = [
  { label: "Marina", note: "from DXB T3", photo: "/visuals/places/marina.webp", from: T3, to: { name: "Dubai Marina", lat: 25.0805, lng: 55.1403 } },
  { label: "Downtown", note: "from DXB T3", photo: "/visuals/places/downtown.webp", from: T3, to: { name: "Downtown Dubai", lat: 25.1972, lng: 55.2744 } },
  { label: "JVC", note: "from DXB T3", photo: "/photos/area-jvc.jpg", from: T3, to: { name: "Jumeirah Village Circle", lat: 25.0602, lng: 55.2094 } },
  { label: "JLT", note: "from DXB T3", photo: "/visuals/places/jlt.webp", from: T3, to: { name: "Jumeirah Lake Towers", lat: 25.0695, lng: 55.1415 } },
  { label: "Yas Island", note: "from DXB T3", photo: "/visuals/trips/yas-island.webp", from: T3, to: { name: "Yas Island, Abu Dhabi", lat: 24.4988, lng: 54.6054 } },
];
