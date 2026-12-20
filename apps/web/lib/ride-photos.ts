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
  ghost: p("fleet-ghost"),
  stretch: p("fleet-stretch"),
} as const;

/**
 * One photo per car-rental page, each checked by eye against the page (20 Dec 2026): the hero and the card on
 * /car-rental use it. Never fall back to a generic image: add a slug here when a new rental page is added.
 */
export const RENTAL_PHOTO: Record<string, string> = {
  "monthly-transport-dubai": RP.commute,
  "sharjah-to-dubai-monthly-transport": RP.sharjahCommute,
  "ajman-to-dubai-monthly-transport": RP.highway,
  "abu-dhabi-to-dubai-monthly-transport": p("commute"),
  "ladies-car-lift-dubai": RP.nightArrival,
  "school-transport-dubai": RP.familyVan,
  "monthly-car-rental-dubai": RP.sedan,
  "cheap-car-rental-dubai": RP.metroPickup,
  "weekly-car-rental-dubai": RP.creek,
  "car-rental-no-deposit-dubai": RP.sedan,
  "car-rental-dubai-airport": RP.departures,
  "car-rental-abu-dhabi": RP.abudhabi,
  "monthly-car-rental-abu-dhabi": RP.abudhabi,
  "car-rental-sharjah": RP.sharjahCommute,
  "monthly-car-rental-sharjah": RP.metroPickup,
  "suv-rental-dubai": RP.suv,
  "7-seater-van-rental-dubai": RP.familyVan,
  "car-rental-with-driver-dubai": RP.chauffeur,
  "chauffeur-service-dubai": RP.arrivalsHall,
  "luxury-car-rental-dubai": RP.luxury,
  "range-rover-rental-dubai": RP.doorPickup,
  "g-class-rental-dubai": RP.gclass,
  "lamborghini-rental-dubai": RP.supercar,
  "rolls-royce-rental-dubai": RP.ghost,
  "wedding-car-rental-dubai": RP.stretch,
};

export const VEHICLE_PHOTO: Record<string, string> = { sedan: RP.sedan, suv: RP.suv, van: RP.van, luxury: RP.luxury };
