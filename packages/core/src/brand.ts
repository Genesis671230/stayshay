import type { Amenity, Lifestyle, ListingType } from "./types.ts";

/** Single place for everything brand-level. Rename the product here. */
export const BRAND = {
  name: "Stayshay",
  domain: "stayshay.com",
  tagline: "Monthly rooms, bed spaces and studios across the UAE.",
  supportEmail: "hello@stayshay.com",
  /** Main WhatsApp (lead home agent). Rides and care have their own lines in apps/web/lib/contact.ts. */
  whatsapp: "971507082411",
  whatsappDisplay: "+971 50 708 2411",
  /** Social profiles. Empty ones are hidden; fill them in when the accounts exist. */
  social: {
    facebook: "https://www.facebook.com/profile.php?id=61595901250428",
    instagram: "https://www.instagram.com/stayshay_ai/",
    tiktok: "",
  },
  /**
   * Shown while the catalogue is seeded with sample listings.
   * Flip to false once real lister data is live.
   */
  previewData: false,
} as const;

export const TYPE_LABEL: Record<ListingType, string> = {
  room: "Private room",
  bed_space: "Bed space",
  partition: "Partition",
  studio: "Studio",
  roommate: "Roommate",
};

export const TYPE_LABEL_PLURAL: Record<ListingType, string> = {
  room: "Private rooms",
  bed_space: "Bed spaces",
  partition: "Partitions",
  studio: "Studios",
  roommate: "Roommates",
};

export const TYPE_SLUG: Record<ListingType, string> = {
  room: "rooms",
  bed_space: "bed-space",
  partition: "partitions",
  studio: "studios",
  roommate: "roommates",
};

export const AMENITY_LABEL: Record<Amenity, string> = {
  wifi: "Wi-Fi",
  ac: "A/C",
  kitchen: "Kitchen",
  washer: "Washer",
  parking: "Parking",
  gym: "Gym",
  pool: "Pool",
  cleaning: "Cleaning",
  balcony: "Balcony",
  private_bath: "Private bath",
  dewa_included: "DEWA included",
};

export const LIFESTYLE_LABEL: Record<Lifestyle, string> = {
  non_smoker: "Non-smoker",
  early_riser: "Early riser",
  pet_friendly: "Pet friendly",
  quiet: "Quiet",
  social: "Social",
};

export const BUDGET_CHIPS = [1500, 3000, 4500, 6000] as const;
