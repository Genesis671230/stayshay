/** Real photos for ride, car and stay pages (free-licence, see public/visuals/rides/SOURCES.md). */
const p = (k: string) => `/visuals/rides/${k}.webp`;
export const RP = {
  night: p("night"),
  arrivals: p("arrivals"),
  chauffeur: p("chauffeur"),
  sedan: p("sedan"),
  suv: p("suv"),
  gclass: p("gclass"),
  van: p("van"),
  luxury: p("luxury"),
  interior: p("interior"),
  supercar: p("supercar"),
  commute: p("commute"),
  marina: p("marina"),
  abudhabi: p("abudhabi"),
  studio: p("studio"),
  luxuryApartment: p("luxury-apartment"),
  sharedRoom: p("shared-room"),
} as const;

export const VEHICLE_PHOTO: Record<string, string> = { sedan: RP.sedan, suv: RP.suv, van: RP.van, luxury: RP.luxury };
