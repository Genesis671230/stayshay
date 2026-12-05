import type { Guide } from "./guides";
import AREA_PHOTOS from "./area-photos.json";

/**
 * Prime Dubai neighbourhoods for people relocating: professionals, couples and high-end tenants looking for a
 * studio, 1BHK or 2BHK. Used by the homepage "Moving to Dubai" section, Shay's recommendations and the
 * /neighbourhoods guides. Copy is qualitative and verifiable (transport, landmarks, home types); no prices are
 * claimed here, live prices come from listings.
 */
export type Perk = { icon: "waves" | "train" | "building" | "bag" | "trees" | "car" | "sun" | "briefcase" | "flag" | "sparkles"; text: string };

export interface Neighbourhood {
  slug: string;
  /** Stayshay area slug when the area exists in the catalogue (links + live listings). */
  area?: string;
  name: string;
  photo: string;
  tagline: string;
  bestFor: string;
  perks: Perk[];
  homes: string;
  transport: string;
  vibe: string;
}

const photo = (key: string, fallback: string) => (AREA_PHOTOS as Record<string, { src: string }>)[key]?.src ?? fallback;

export const NEIGHBOURHOODS: Neighbourhood[] = [
  {
    slug: "dubai-marina",
    area: "dubai-marina",
    name: "Dubai Marina",
    photo: photo("dubai-marina", "/photos/executive.jpg"),
    tagline: "Waterfront towers, the beach and the tram at your door.",
    bestFor: "Young professionals and couples who want the beach, cafés and nightlife",
    perks: [
      { icon: "waves", text: "Marina Walk & JBR beach" },
      { icon: "train", text: "Red Line metro & Dubai Tram" },
      { icon: "building", text: "High-rise studios to 2BHK" },
    ],
    homes: "High-rise studios, 1BHK and 2BHK apartments, many furnished, with pools and gyms in the building.",
    transport: "Red Line metro (DMCC and Sobha Realty stations) and the Dubai Tram along the Marina and JBR.",
    vibe: "Busy, social and walkable, with a promenade around the water and the beach a short walk away.",
  },
  {
    slug: "downtown-dubai",
    area: "downtown-dubai",
    name: "Downtown Dubai",
    photo: photo("downtown-dubai", "/photos/executive.jpg"),
    tagline: "Burj Khalifa views with Dubai Mall downstairs.",
    bestFor: "Professionals who want the city centre and skyline living",
    perks: [
      { icon: "bag", text: "Dubai Mall & Dubai Opera" },
      { icon: "train", text: "Burj Khalifa/Dubai Mall metro" },
      { icon: "sparkles", text: "Serviced & furnished options" },
    ],
    homes: "Studios, 1BHK and 2BHK in towers around the Burj Khalifa and Dubai Fountain, including serviced apartments.",
    transport: "Burj Khalifa/Dubai Mall metro station on the Red Line, and quick access to Sheikh Zayed Road.",
    vibe: "The city's showpiece: boulevards, fountains, fine dining and events all year.",
  },
  {
    slug: "business-bay",
    area: "business-bay",
    name: "Business Bay",
    photo: photo("business-bay", "/photos/executive.jpg"),
    tagline: "Canal-side towers right next to Downtown.",
    bestFor: "People working in DIFC, Downtown or Business Bay",
    perks: [
      { icon: "waves", text: "Dubai Water Canal walk" },
      { icon: "train", text: "Business Bay metro" },
      { icon: "briefcase", text: "Minutes from DIFC" },
    ],
    homes: "Modern studios, 1BHK and 2BHK, many in newer towers with canal or Burj Khalifa views.",
    transport: "Business Bay metro station on the Red Line; Downtown and DIFC are a short drive.",
    vibe: "A business district by day with a growing waterfront dining scene along the canal.",
  },
  {
    slug: "palm-jumeirah",
    name: "Palm Jumeirah",
    photo: photo("palm-jumeirah", "/photos/executive.jpg"),
    tagline: "Island living with private beaches.",
    bestFor: "High-end tenants and families who want beach access and privacy",
    perks: [
      { icon: "sun", text: "Beach-access buildings" },
      { icon: "train", text: "Palm Monorail" },
      { icon: "sparkles", text: "Hotels & beach clubs" },
    ],
    homes: "Beachfront apartments from studios to large 2BHK and up, plus villas and townhouses on the fronds.",
    transport: "The Palm Monorail runs along the trunk; most residents drive, with Dubai Marina and Al Sufouh close by.",
    vibe: "Resort-style and calm, with five-star hotels, beach clubs and sea views.",
  },
  {
    slug: "jlt",
    area: "jlt",
    name: "Jumeirah Lake Towers",
    photo: photo("jlt", "/photos/executive.jpg"),
    tagline: "Lakeside towers across the road from the Marina.",
    bestFor: "Professionals who want Marina access with a calmer feel",
    perks: [
      { icon: "trees", text: "Lakes, parks & cafés" },
      { icon: "train", text: "Red Line at DMCC" },
      { icon: "building", text: "Studios to 2BHK" },
    ],
    homes: "Studios, 1BHK and 2BHK in clusters of towers around landscaped lakes.",
    transport: "Red Line metro at DMCC station, with Dubai Marina across Sheikh Zayed Road.",
    vibe: "Relaxed and residential, with restaurants and cafés at the base of the towers.",
  },
  {
    slug: "jvc",
    area: "jvc",
    name: "Jumeirah Village Circle",
    photo: photo("jvc", "/photos/furnished-living.jpg"),
    tagline: "Quieter streets and larger homes.",
    bestFor: "Couples and young families who want more space",
    perks: [
      { icon: "trees", text: "Parks & Circle Mall" },
      { icon: "building", text: "Newer low-rise buildings" },
      { icon: "car", text: "Easy drive to Al Khail Road" },
    ],
    homes: "Studios, 1BHK and 2BHK in low- and mid-rise buildings, plus townhouses.",
    transport: "No metro yet, so most residents drive or use buses and taxis; Al Khail Road and Sheikh Mohammed Bin Zayed Road are close.",
    vibe: "Community feel with parks, pet-friendly buildings and everyday shops.",
  },
  {
    slug: "dubai-hills",
    name: "Dubai Hills Estate",
    photo: photo("dubai-hills", "/photos/executive.jpg"),
    tagline: "A green, planned community around a golf course.",
    bestFor: "Families and high-end tenants who want space and greenery",
    perks: [
      { icon: "flag", text: "18-hole golf course" },
      { icon: "bag", text: "Dubai Hills Mall" },
      { icon: "trees", text: "Large central park" },
    ],
    homes: "Apartments from 1BHK, townhouses and villas, mostly in newer developments.",
    transport: "Best with a car: Al Khail Road links to Downtown and Business Bay.",
    vibe: "Leafy and family-friendly, with parks, cycling tracks and schools nearby.",
  },
  {
    slug: "city-walk-jumeirah",
    name: "City Walk & Jumeirah",
    photo: photo("city-walk", "/photos/executive.jpg"),
    tagline: "Low-rise, walkable streets between Downtown and the beach.",
    bestFor: "People who want a stylish, walkable neighbourhood near the coast",
    perks: [
      { icon: "bag", text: "City Walk shops & dining" },
      { icon: "sun", text: "Jumeirah beaches & La Mer" },
      { icon: "car", text: "Close to Downtown" },
    ],
    homes: "Boutique apartments at City Walk, plus villas and low-rise buildings across Jumeirah and Al Wasl.",
    transport: "Mostly by car or taxi; Downtown and the beach are both a short drive.",
    vibe: "Open-air streets, art, cafés and the beach, with a more local, low-rise feel.",
  },
];

export const NEIGHBOURHOOD_BY_SLUG = new Map(NEIGHBOURHOODS.map((n) => [n.slug, n]));

/** WhatsApp request a relocating tenant sends from a neighbourhood card. */
export const neighbourhoodAsk = (n: Neighbourhood, home: string) =>
  `Hi Stayshay, I'm moving to Dubai and looking for a ${home} in ${n.name}. Budget: … Move-in: … Furnished: yes/no`;

/* ------------------------------------------------------------------ */
/* Guides (AEO): /neighbourhoods and /neighbourhoods/<slug>             */
/* ------------------------------------------------------------------ */

const RELOCATION_FAQ: [string, string][] = [
  ["Can I rent an apartment in Dubai before I get my Emirates ID?", "Yes, for furnished monthly apartments and serviced apartments, which usually accept a passport and entry stamp or visa. A 12-month lease registered with Ejari normally needs your Emirates ID or residence visa, so most newcomers start furnished for the first month or two."],
  ["How does renting a studio, 1BHK or 2BHK work in Dubai?", "Long-term leases are usually 12 months, registered with Ejari, paid by post-dated cheques (fewer cheques often means a lower rent), with a refundable security deposit (commonly about 5% of the yearly rent unfurnished, about 10% furnished). Furnished monthly stays cost more per month but need no cheques."],
  ["Does Stayshay charge a fee?", "No. Tell Shay or our team on WhatsApp what you need (home size, area, budget, move-in) and we send real options with prices and viewing times. If an option comes through an agency, any agency fee is shown before you view."],
];

const hub: Guide = {
  slug: "",
  path: "/neighbourhoods",
  title: "Best neighbourhoods in Dubai for expats (studio, 1BHK, 2BHK)",
  h1: "The best neighbourhoods in Dubai for people moving here",
  description: "Where to live in Dubai as a newcomer: Dubai Marina, Downtown, Business Bay, Palm Jumeirah, JLT, JVC, Dubai Hills and City Walk compared for transport, lifestyle and studio, 1BHK and 2BHK homes.",
  keywords: ["best neighbourhoods in Dubai for expats", "where to live in Dubai", "best area to live in Dubai", "Dubai Marina vs Downtown", "1BHK Dubai Marina", "2BHK Downtown Dubai", "studio apartment Business Bay", "luxury apartment Dubai rent", "moving to Dubai where to live"],
  eyebrow: "Moving to Dubai · neighbourhood guide",
  answer: "For most people moving to Dubai, the top neighbourhoods are Dubai Marina (beach and tram), Downtown Dubai (city centre, Burj Khalifa), Business Bay (canal-side, next to Downtown and DIFC), JLT (calmer, Red Line metro), JVC (more space), and for high-end living Palm Jumeirah, Dubai Hills Estate and City Walk. Choose by where you'll work and whether you'll drive. Stayshay finds furnished or long-term studios, 1BHK and 2BHK homes in all of them for free.",
  photo: photo("dubai-marina", "/photos/executive.jpg"),
  form: { home: "1bhk", heading: "Tell us what you need and where" },
  blocks: [
    { h2: "Neighbourhoods at a glance" },
    { ul: NEIGHBOURHOODS.map((n) => `[${n.name}](/neighbourhoods/${n.slug}): ${n.tagline} Best for ${n.bestFor.toLowerCase()}.`) },
    { h2: "How to choose" },
    { ol: [
      "**Start with your commute.** If you'll work in DIFC, Downtown or Business Bay, look at Downtown, Business Bay and City Walk. For Media City, Internet City or JLT offices, look at Dubai Marina, JLT and JVC.",
      "**Decide if you'll drive.** Dubai Marina, JLT, Downtown and Business Bay have metro stations. JVC, Dubai Hills, Palm Jumeirah and Jumeirah are easier with a car.",
      "**Pick the home size.** Studios suit one person; 1BHK suits a couple or someone who works from home; 2BHK gives a guest room or space for a small family.",
      "**Start furnished.** A furnished monthly apartment for your first 1–2 months lets you get your Emirates ID and try the area before a 12-month lease.",
    ] },
    { h2: "Transport and lifestyle" },
    { ul: NEIGHBOURHOODS.map((n) => `**${n.name}:** ${n.transport}`) },
    { cta: "move" },
  ],
  faq: [
    ["What is the best area to live in Dubai for expats?", "It depends on your work and lifestyle. Dubai Marina and JLT suit professionals who want the beach and the metro; Downtown and Business Bay suit people working in the city centre or DIFC; JVC offers more space; Palm Jumeirah, Dubai Hills and City Walk suit high-end tenants and families."],
    ["Dubai Marina or Downtown Dubai: which is better?", "Dubai Marina is more beach and leisure: the promenade, JBR beach and the tram. Downtown is the city centre: Dubai Mall, Burj Khalifa and quick access to DIFC and Business Bay. Both have Red Line metro stations and plenty of furnished studios, 1BHK and 2BHK apartments."],
    ["Which Dubai neighbourhoods have the metro?", "Dubai Marina, JLT, Downtown Dubai and Business Bay are on the Red Line. Palm Jumeirah has the Palm Monorail. JVC, Dubai Hills and most of Jumeirah are easier with a car."],
    ...RELOCATION_FAQ,
  ],
  live: { type: "studio", title: "Studios you can move into now" },
  related: ["/move", "/family/1bhk-apartment-dubai", "/family/2bhk-apartment-dubai", "/family/furnished-family-apartment-monthly-dubai"],
};

const pages: Guide[] = NEIGHBOURHOODS.map((n) => ({
  slug: n.slug,
  path: `/neighbourhoods/${n.slug}`,
  title: `Living in ${n.name}: studios, 1BHK & 2BHK for rent`,
  h1: `Living in ${n.name}`,
  description: `Moving to Dubai and considering ${n.name}? Transport, lifestyle, the homes you'll find (studio, 1BHK, 2BHK) and who it suits, plus a free home search on WhatsApp.`.slice(0, 160),
  keywords: [`living in ${n.name}`, `${n.name} apartments for rent`, `studio for rent ${n.name}`, `1BHK ${n.name}`, `2BHK ${n.name}`, `furnished apartment ${n.name}`, `${n.name} expats`],
  eyebrow: `Neighbourhood guide · ${n.name}`,
  answer: `${n.name}: ${n.tagline} It's best for ${n.bestFor.toLowerCase()}. ${n.homes} ${n.transport} Stayshay finds furnished and long-term homes here for free: send your budget and move-in date.`,
  photo: n.photo,
  form: { home: "1bhk", area: n.area, heading: `Find a studio, 1BHK or 2BHK in ${n.name}` },
  blocks: [
    { h2: `Is ${n.name} right for you?` },
    { p: `${n.vibe} Best for ${n.bestFor.toLowerCase()}.` },
    { ul: n.perks.map((p) => p.text) },
    { h2: "Homes you'll find" },
    { p: n.homes },
    { h2: "Getting around" },
    { p: n.transport },
    { h2: "Compare with other neighbourhoods" },
    { ul: NEIGHBOURHOODS.filter((x) => x.slug !== n.slug).slice(0, 5).map((x) => `[${x.name}](/neighbourhoods/${x.slug}): ${x.tagline}`) },
    { cta: "move" },
  ],
  faq: [
    [`Is ${n.name} a good place to live?`, `${n.name} is popular with ${n.bestFor.toLowerCase()}. ${n.vibe}`],
    [`How do I get around from ${n.name}?`, n.transport],
    [`What kind of apartments are in ${n.name}?`, n.homes],
    ...RELOCATION_FAQ,
  ],
  live: n.area ? { area: n.area, title: `Live in ${n.name} now` } : { type: "studio", title: "Studios you can move into now" },
  related: ["/neighbourhoods", "/move", "/family/1bhk-apartment-dubai", "/family/2bhk-apartment-dubai"],
}));

export const NEIGHBOURHOOD_GUIDES: Guide[] = [hub, ...pages];
