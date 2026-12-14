/** Photos for ride, car and stay pages: free-licence stock (public/visuals/rides/SOURCES.md) and Stayshay-made images (public/visuals/gen/SOURCES.md). */
const g = (k: string) => `/visuals/gen/${k}.webp`;
const p = (k: string) => `/visuals/rides/${k}.webp`;
export const RP = {
  night: p("night"),
  arrivals: g("chauffeur-arrivals"),
  arrivalsHall: p("arrivals"),
  chauffeur: p("chauffeur"),
  sedan: p("sedan"),
  suv: p("suv"),
  gclass: p("gclass"),
  van: p("van"),
  luxury: p("luxury"),
  interior: p("interior"),
  supercar: p("supercar"),
  commute: g("office-commute"),
  marina: p("marina"),
  abudhabi: p("abudhabi"),
  studio: p("studio"),
  luxuryApartment: g("studio-marina"),
  sharedRoom: g("shared-room"),
  terminal: g("terminal-arrivals"),
  departures: g("departures-curb"),
  doorPickup: g("door-pickup"),
  familyVan: g("family-van"),
  auhArrivals: g("auh-arrivals"),
  nightArrival: g("night-arrival"),
  metroPickup: g("metro-pickup"),
  highway: g("highway-night"),
  sharjahCommute: g("sharjah-commute"),
  hallway: g("move-in-hallway"),
  creek: g("creek-pickup"),
} as const;

export const VEHICLE_PHOTO: Record<string, string> = { sedan: RP.sedan, suv: RP.suv, van: RP.van, luxury: RP.luxury };
