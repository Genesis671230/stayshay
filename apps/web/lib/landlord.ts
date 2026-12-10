/** The owner proposal request on /landlords: what they own and what they want done. Browser-safe. */
export const PROPERTIES = { studio: "Studio", "1br": "1-bedroom", "2br": "2-bedroom", "3br": "3-bedroom +", villa: "Villa / townhouse", rooms: "Rooms in a shared flat" } as const;
export type Property = keyof typeof PROPERTIES;

export const SERVICES = {
  tenant: "Find me a tenant",
  furnish: "Furnish it and list it",
  dfy: "Photos, video and listing done for me",
  featured: "Feature my listing",
  manager: "Software to run my rooms and rent",
} as const;
export type Service = keyof typeof SERVICES;
