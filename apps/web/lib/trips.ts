/** Trips people take most, one tap to a price. Used by the ride form and the search panel (no heavy imports: it ships to the browser). */
export type Pin = { name: string; lat: number; lng: number };
const T3: Pin = { name: "DXB Terminal 3", lat: 25.2457, lng: 55.3587 };
export const TRIPS: { label: string; note: string; photo: string; from: Pin; to: Pin }[] = [
  { label: "Marina", note: "from DXB T3", photo: "/visuals/places/marina.webp", from: T3, to: { name: "Dubai Marina", lat: 25.0805, lng: 55.1403 } },
  { label: "Downtown", note: "from DXB T3", photo: "/visuals/places/downtown.webp", from: T3, to: { name: "Downtown Dubai", lat: 25.1972, lng: 55.2744 } },
  { label: "JVC", note: "from DXB T3", photo: "/photos/area-jvc.jpg", from: T3, to: { name: "Jumeirah Village Circle", lat: 25.0602, lng: 55.2094 } },
  { label: "JLT", note: "from DXB T3", photo: "/visuals/places/jlt.webp", from: T3, to: { name: "Jumeirah Lake Towers", lat: 25.0695, lng: 55.1415 } },
  { label: "Yas Island", note: "from DXB T3", photo: "/visuals/trips/yas-island.webp", from: T3, to: { name: "Yas Island, Abu Dhabi", lat: 24.4988, lng: 54.6054 } },
];
