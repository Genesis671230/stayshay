export type ListingType = "room" | "bed_space" | "partition" | "studio" | "roommate";
export type Gender = "male" | "female" | "any";
export type Occupancy = "single" | "couple" | "shared";
export type ListerType = "owner" | "agent" | "tenant_sublet";

export type Amenity =
  | "wifi"
  | "ac"
  | "kitchen"
  | "washer"
  | "parking"
  | "gym"
  | "pool"
  | "cleaning"
  | "balcony"
  | "private_bath"
  | "dewa_included";

export type Lifestyle = "non_smoker" | "early_riser" | "pet_friendly" | "quiet" | "social";

/** Lifecycle a listing moves through once the lister dashboard exists. */
export type ListingStatus =
  | "draft"
  | "pending_review"
  | "live"
  | "reserved"
  | "rented"
  | "expired"
  | "reported";

export interface Area {
  slug: string;
  name: string;
  nameAr: string;
  emirate: string;
  lat: number;
  lng: number;
  nearMetro: string | null;
  aliases: string[];
}

export interface Compliance {
  /** Lister declared written landlord consent for sharing / subletting. */
  landlordConsent: boolean;
  /** Lister declared a Dubai Municipality permit for the partition / layout. */
  dmPermit: boolean;
}

export interface RoommateProfile {
  age: number;
  profession: string;
  lifestyle: Lifestyle[];
}

export interface ListingVideo {
  src: string;
  poster: string | null;
}

export interface Listing {
  id: string;
  type: ListingType;
  title: string;
  areaSlug: string;
  building: string;
  priceAed: number;
  billsIncluded: boolean;
  deposit: number;
  commission: number;
  /** The lister never told us the deposit or the agent's fee: say "Ask", never "None". */
  termsAsk?: boolean;
  availableFrom: string;
  minStayMonths: number;
  occupancy: Occupancy;
  bedsInRoom: number;
  bedsAvailable: number;
  gender: Gender;
  furnished: boolean;
  amenities: Amenity[];
  nearMetroMinutes: number | null;
  compliance: Compliance;
  verifiedLister: boolean;
  listerName: string;
  listerType: ListerType;
  rating: number;
  reviews: number;
  photos: string[];
  /** Video tours: H.264 MP4 (transcoded on upload) with a poster frame. */
  videos?: ListingVideo[];
  description: string;
  profile?: RoommateProfile;
  status?: ListingStatus;

  // Imported listing detail (homebook test data). All optional so hand-made listings still type-check.
  /** Upper end when the lister gives a range (e.g. different beds in one flat). */
  priceMaxAed?: number | null;
  slug?: string;
  typeName?: string | null;
  areaName?: string | null;
  city?: string | null;
  /** Exact pin from the source; falls back to the area centre when missing. */
  lat?: number | null;
  lng?: number | null;
  metro?: string | null;
  utilities?: string | null;
  upfrontCost?: number;
  availability?: string | null;
  minimumStay?: string | null;
  noticePeriod?: string | null;
  maxCapacity?: number | null;
  flatmates?: string | null;
  sleepingSet?: string | null;
  bathroom?: string | null;
  balcony?: string | null;
  preferredTenant?: string[];
  /** Card line worked out on the server from the tenant list (`whoLabel`), so the list itself never ships to the browser. */
  fits?: string | null;
  preferredNationality?: string[];
  features?: string[];
  descriptionLines?: string[];
  views?: number | null;
  postedAt?: string;
  /** When the lister last changed or renewed the ad at the source (ISO). */
  updatedAt?: string;
  /** Real demand, last 30 days: distinct people who asked about it, and people the team has confirmed are moving in. */
  demand?: { interested: number; committed: number };
  /** When the lister or the team last confirmed it is still available (ISO). */
  confirmedAt?: string | null;
  /** Paid featuring (set in admin): shown first and badged until this time. */
  featuredUntil?: string | null;
  /** Middle price of the same type in the same area on Stayshay (5+ homes), only when this home is clearly below it. */
  usualAed?: number;
  /** Admin-only: the lister's WhatsApp. Stripped before anything reaches renters. */
  listerPhone?: string;
  /** Admin-only: where the listing was found (e.g. a Facebook group post). Never public. */
  sourceUrl?: string;
  /** Admin-only: when the poster agreed on WhatsApp to be listed on Stayshay. */
  consentAt?: string;
  /** Admin-only: the agency it belongs to, its reference in their XML file, and the last price that file gave. */
  agencyId?: string;
  feedRef?: string;
  feedPriceAed?: number;
  /** Stayshay account that listed it through /list. Enquiries and reservations show up in their account. */
  ownerUserId?: string | null;
}
