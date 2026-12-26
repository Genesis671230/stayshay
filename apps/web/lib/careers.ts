/**
 * Careers: who Stayshay is hiring (founder, 2026-12-19). One page per role and one per role + area hub,
 * so a leasing agent in Deira or a massage therapist in JVC finds the exact opening.
 * Pay is never promised on the page: it is agreed on the call (commission for agents, per job for freelancers).
 */

export type Team = "homes" | "care" | "services" | "rides";

export interface Role {
  slug: string;
  team: Team;
  title: string;
  /** Short line for cards. */
  hint: string;
  photo: string;
  summary: string;
  youWill: string[];
  youHave: string[];
  pay: string;
  /** Real pay range from the founder, in AED. Shown on the page and sent to Google as baseSalary. Never guess it. */
  salary?: { min: number; max: number; per: "HOUR" | "DAY" | "WEEK" | "MONTH" };
  /** schema.org employmentType values. */
  employment: ("FULL_TIME" | "PART_TIME" | "CONTRACTOR")[];
  keywords: string[];
}

export const TEAM_LABEL: Record<Team, string> = {
  homes: "Real estate & leasing",
  care: "Beauty, spa & care",
  services: "Home services",
  rides: "Rides & chauffeurs",
};

const CARE_PHOTO = "/photos/salon-at-home.jpg";

export const ROLES: Role[] = [
  {
    slug: "real-estate-leasing-agent",
    team: "homes",
    title: "Real estate leasing agent",
    hint: "Strong landlord network, apartments to lease",
    photo: "/visuals/careers/real-estate-leasing-agent.webp",
    summary: "You already lease apartments, rooms and studios in Dubai and have landlords who trust you. Stayshay sends you renters who are ready to move: you show the place, close the lease and earn the commission.",
    youWill: ["Answer Stayshay inquiries for the listings and areas you cover, on WhatsApp, the same day", "Book and run viewings, then close leases and handle Ejari", "Add the units in your portfolio to Stayshay (we check and publish them)", "Keep availability and prices up to date so renters never chase a gone unit", "Grow your landlord network in your areas"],
    youHave: ["Proven leasing experience in Dubai or Sharjah", "A strong network of landlords and apartments, rooms or studios you can lease now", "A portfolio of units you manage or have exclusive or open mandates for", "A RERA card, or you are ready to get one", "Fast WhatsApp replies and a car or easy way to reach viewings"],
    pay: "Commission on every lease you close, split agreed at interview. Top performers get more areas and more Stayshay leads.",
    employment: ["FULL_TIME", "CONTRACTOR"],
    keywords: ["real estate agent jobs dubai", "leasing agent jobs dubai", "property leasing agent hiring", "rera agent jobs dubai"],
  },
  {
    slug: "property-sales-consultant",
    team: "homes",
    title: "Property sales consultant",
    hint: "Off-plan and ready units, buyer leads",
    photo: "/visuals/careers/property-sales-consultant.webp",
    summary: "Buyers come to Stayshay asking how to own a studio for what they pay in rent. You turn those leads into viewings and sales of off-plan and ready apartments.",
    youWill: ["Call and WhatsApp buyer leads from Stayshay within the hour", "Match buyers to off-plan launches and ready units with clear payment plans", "Run viewings and developer site visits", "Close sales and follow through to transfer"],
    youHave: ["Dubai property sales experience", "Knowledge of off-plan payment plans and mortgages", "A RERA card, or you are ready to get one", "Developer and agency relationships"],
    pay: "Commission per sale, split agreed at interview.",
    employment: ["FULL_TIME", "CONTRACTOR"],
    keywords: ["property consultant jobs dubai", "real estate sales jobs dubai", "off plan sales agent dubai"],
  },
  {
    slug: "shared-housing-partner",
    team: "homes",
    title: "Bed space & partition operator",
    hint: "You run shared flats, we fill them",
    photo: "/photos/partition.jpg",
    summary: "You run shared flats, bed spaces or partitions and want them full all year. Partner with Stayshay: list your rooms, get checked renters and keep your own tenants.",
    youWill: ["List your beds, partitions and rooms on Stayshay with real photos", "Reply to renter inquiries and book viewings", "Keep vacancies up to date"],
    youHave: ["Flats you manage legally in Dubai, Sharjah or Ajman", "Clean, safe rooms with honest photos", "Fast WhatsApp replies"],
    pay: "Partnership: you keep your rent. Stayshay terms agreed on the call.",
    employment: ["CONTRACTOR"],
    keywords: ["bed space business dubai", "partition operator dubai", "shared housing partner dubai"],
  },
  {
    slug: "hair-stylist",
    team: "care",
    title: "Hair stylist (home visits)",
    hint: "Cuts, blow-dry, colour, keratin",
    photo: "/visuals/careers/hair-stylist.webp",
    summary: "Cut, colour and style clients in their homes across Dubai. Stayshay brings the bookings; you bring the skill and the kit.",
    youWill: ["Do home visits for haircuts, blow-dries, colour and keratin", "Style hair for events and bridal parties", "Keep your kit clean and your slots on time"],
    youHave: ["2+ years salon experience", "Your own kit (or ready to build one)", "A portfolio of your work (Instagram is fine)", "A valid UAE visa that allows freelance or partner work"],
    pay: "Paid per booking. Rates agreed at your trial visit.",
    employment: ["PART_TIME", "CONTRACTOR", "FULL_TIME"],
    keywords: ["hair stylist jobs dubai", "freelance hairdresser dubai", "home salon jobs dubai"],
  },
  {
    slug: "barber",
    team: "care",
    title: "Barber (home visits)",
    hint: "Men's cuts, fades, beard, shave",
    photo: "/visuals/careers/barber.webp",
    summary: "Men's haircuts, fades, beard trims and shaves at home, often for flatmates on the same visit.",
    youWill: ["Home visits for haircuts, fades and beard work", "Group bookings in shared flats", "Keep tools sterilised between clients"],
    youHave: ["2+ years barber experience", "Your own clippers and tools", "Photos of your work", "A valid UAE visa that allows freelance or partner work"],
    pay: "Paid per booking. Rates agreed at your trial visit.",
    employment: ["PART_TIME", "CONTRACTOR"],
    keywords: ["barber jobs dubai", "freelance barber dubai", "home barber jobs"],
  },
  {
    slug: "nail-technician",
    team: "care",
    title: "Nail technician (manicure & pedicure)",
    hint: "Gel, classic, nail art, spa pedicure",
    photo: "/visuals/careers/nail-technician.webp",
    summary: "Manicures and pedicures at home: classic, gel, French and nail art, with spa pedicures for the treat-yourself bookings.",
    youWill: ["Home visits for manicure, pedicure, gel and nail art", "Follow strict hygiene: sterilised tools, single-use files", "Handle group bookings for flatmates and events"],
    youHave: ["1+ year nail experience", "Your own kit and foot spa (or ready to get one)", "A portfolio of your work", "A valid UAE visa that allows freelance or partner work"],
    pay: "Paid per booking. Rates agreed at your trial visit.",
    employment: ["PART_TIME", "CONTRACTOR", "FULL_TIME"],
    keywords: ["nail technician jobs dubai", "manicurist jobs dubai", "pedicure jobs dubai", "home nail technician dubai"],
  },
  {
    slug: "massage-therapist",
    team: "care",
    title: "Massage therapist",
    hint: "Swedish, deep tissue, Thai, sports",
    photo: "/visuals/careers/massage-therapist.webp",
    summary: "Therapeutic massage at clients' homes: Swedish, deep tissue, Thai and sports. Strictly professional, non-medical treatments.",
    youWill: ["Home visits for 60 and 90 minute massages", "Bring a folding table, oils and fresh towels", "Couples and flatmate bookings"],
    youHave: ["Massage certification and 2+ years experience", "Spa or home-visit references", "A valid UAE visa and permit to work with a licensed provider"],
    pay: "Paid per booking. Rates agreed at your trial session.",
    employment: ["PART_TIME", "CONTRACTOR", "FULL_TIME"],
    keywords: ["massage therapist jobs dubai", "spa therapist jobs dubai", "home massage jobs dubai"],
  },
  {
    slug: "spa-therapist",
    team: "care",
    title: "Spa therapist",
    hint: "Scrubs, wraps, facials, packages",
    photo: "/visuals/careers/spa-therapist.webp",
    summary: "Full spa packages at home: body scrubs, wraps, facials and massage, for one client or a spa party.",
    youWill: ["Deliver spa packages at clients' homes", "Run spa parties for groups", "Recommend treatments that fit the client"],
    youHave: ["Spa therapy training and 2+ years in a spa or hotel", "Skin and body treatment knowledge", "A valid UAE visa and permit to work with a licensed provider"],
    pay: "Paid per booking. Rates agreed at your trial session.",
    employment: ["PART_TIME", "CONTRACTOR", "FULL_TIME"],
    keywords: ["spa therapist jobs dubai", "spa jobs dubai", "beauty therapist jobs dubai"],
  },
  {
    slug: "makeup-artist",
    team: "care",
    title: "Makeup artist (bridal & events)",
    hint: "Bridal, party, photoshoot looks",
    photo: "/visuals/careers/makeup-artist.webp",
    summary: "Bridal, party and photoshoot makeup at homes and hotels across Dubai, including trials and bridal parties.",
    youWill: ["Bridal makeup with trials before the day", "Party, engagement and photoshoot looks", "Lead small teams for bridal parties"],
    youHave: ["A bridal portfolio", "Pro kit for different skin tones", "Reliable timekeeping on wedding mornings", "A valid UAE visa that allows freelance or partner work"],
    pay: "Paid per booking. Rates agreed after a portfolio review.",
    employment: ["PART_TIME", "CONTRACTOR"],
    keywords: ["makeup artist jobs dubai", "bridal makeup artist jobs dubai", "freelance makeup artist dubai"],
  },
  {
    slug: "beautician",
    team: "care",
    title: "Beautician (facials, threading, waxing)",
    hint: "Facials, threading, waxing, brows",
    photo: "/visuals/careers/beautician.webp",
    summary: "Facials, threading, waxing and brow work at home for women clients.",
    youWill: ["Home visits for facials, threading and waxing", "Keep products and tools hygienic", "Group bookings for friends and flatmates"],
    youHave: ["1+ year beautician experience", "Your own kit", "A valid UAE visa that allows freelance or partner work"],
    pay: "Paid per booking. Rates agreed at your trial visit.",
    employment: ["PART_TIME", "CONTRACTOR", "FULL_TIME"],
    keywords: ["beautician jobs dubai", "threading jobs dubai", "facial therapist jobs dubai"],
  },
  {
    slug: "physiotherapist",
    team: "care",
    title: "Physiotherapist (home visits)",
    hint: "DHA-licensed, back, sports, rehab",
    photo: "/visuals/careers/physiotherapist.webp",
    summary: "Home physiotherapy for back and neck pain, sports injuries, post-surgery recovery and elderly mobility.",
    youWill: ["Assess and treat clients at home", "Write simple exercise plans between visits", "Refer to a doctor when something needs medical attention"],
    youHave: ["A DHA licence (or ready to transfer one)", "2+ years clinical experience", "Your own portable equipment"],
    pay: "Paid per session. Rates agreed at interview.",
    employment: ["PART_TIME", "CONTRACTOR", "FULL_TIME"],
    keywords: ["physiotherapist jobs dubai", "home physiotherapy jobs dubai", "dha physiotherapist jobs"],
  },
  {
    slug: "caregiver",
    team: "care",
    title: "Caregiver",
    hint: "Elderly care and companionship",
    photo: "/visuals/careers/caregiver.webp",
    summary: "Help elderly clients at home with daily routines, meals, walks and clinic visits, with patience and warmth.",
    youWill: ["Hourly and scheduled caregiver visits", "Help with meals, routines and walks", "Accompany clients to clinics"],
    youHave: ["Caregiving experience and references", "Patience and good communication", "A valid UAE visa that allows this work"],
    pay: "Paid per hour. Rates agreed at interview.",
    employment: ["PART_TIME", "FULL_TIME"],
    keywords: ["caregiver jobs dubai", "elderly care jobs dubai", "home care jobs dubai"],
  },
  {
    slug: "ac-technician",
    team: "services",
    title: "AC technician",
    hint: "Servicing, gas, repairs, ducts",
    photo: "/photos/room.jpg",
    summary: "AC servicing, gas top-ups, repairs and duct cleaning in flats and villas across Dubai.",
    youWill: ["Service and repair split and ducted AC", "Diagnose not-cooling and leaks", "Send clear photos and notes after each job"],
    youHave: ["2+ years HVAC experience in the UAE", "Your own tools", "A UAE driving licence is a plus"],
    pay: "Paid per job or monthly, agreed at interview.",
    employment: ["FULL_TIME", "CONTRACTOR"],
    keywords: ["ac technician jobs dubai", "hvac technician jobs dubai"],
  },
  {
    slug: "cleaner",
    team: "services",
    title: "Deep cleaning crew",
    hint: "Move-in, move-out, sofa, kitchens",
    photo: "/photos/living.jpg",
    summary: "Move-in and move-out deep cleans, kitchens, bathrooms, sofas and carpets for tenants and landlords.",
    youWill: ["Deep clean flats and villas to a checklist", "Sofa, carpet and mattress shampoo", "Work in teams of 2 to 4"],
    youHave: ["Cleaning experience", "Attention to detail", "A valid UAE visa that allows this work"],
    pay: "Paid per job or monthly, agreed at interview.",
    employment: ["FULL_TIME", "PART_TIME", "CONTRACTOR"],
    keywords: ["cleaner jobs dubai", "deep cleaning jobs dubai", "housekeeping jobs dubai"],
  },
  {
    slug: "handyman",
    team: "services",
    title: "Handyman / technician",
    hint: "Plumbing, electrical, painting, fixes",
    photo: "/photos/svc-handyman.jpg",
    summary: "Small plumbing, electrical, painting and assembly jobs for tenants and landlords.",
    youWill: ["Fix leaks, sockets, doors and furniture", "Move-out painting", "Quote clearly before starting"],
    youHave: ["Multi-trade experience in the UAE", "Your own tools", "A UAE driving licence is a plus"],
    pay: "Paid per job or monthly, agreed at interview.",
    employment: ["FULL_TIME", "CONTRACTOR"],
    keywords: ["handyman jobs dubai", "maintenance technician jobs dubai", "painter jobs dubai"],
  },
  {
    slug: "chauffeur",
    team: "rides",
    title: "Chauffeur / private driver",
    hint: "Airport, tours, monthly pick & drop",
    photo: "/visuals/gen/chauffeur-arrivals.webp",
    summary: "Airport pick-ups, city tours, weddings and monthly office pick and drop, in your car or a partner fleet's.",
    youWill: ["Drive Stayshay ride bookings on time, every time", "Meet guests at arrivals and help with luggage", "Keep the car spotless"],
    youHave: ["A UAE driving licence and clean record", "Good knowledge of Dubai roads", "Your own car or a fleet you drive for (a plus)"],
    pay: "Paid per trip or monthly, agreed at interview.",
    employment: ["FULL_TIME", "PART_TIME", "CONTRACTOR"],
    keywords: ["driver jobs dubai", "chauffeur jobs dubai", "private driver jobs dubai"],
  },
];

export const ROLE_BY_SLUG = new Map(ROLES.map((r) => [r.slug, r]));

export interface Hub {
  slug: string;
  name: string;
  /** Neighbourhoods inside the hub, for copy. */
  covers: string;
  city: string;
}

export const HUBS: Hub[] = [
  { slug: "dubai-marina-jlt", name: "Dubai Marina & JLT", covers: "Dubai Marina, JLT, JBR, Palm Jumeirah, The Greens", city: "Dubai" },
  { slug: "downtown-business-bay", name: "Downtown & Business Bay", covers: "Downtown, Business Bay, DIFC, City Walk, Al Satwa", city: "Dubai" },
  { slug: "deira-bur-dubai", name: "Deira & Bur Dubai", covers: "Deira, Al Rigga, Bur Dubai, Karama, Al Mankhool", city: "Dubai" },
  { slug: "jvc-al-barsha", name: "JVC & Al Barsha", covers: "JVC, JVT, Al Barsha, Arjan, Sports City, Motor City", city: "Dubai" },
  { slug: "al-nahda-qusais", name: "Al Nahda & Al Qusais", covers: "Al Nahda, Al Qusais, Muhaisnah, Mirdif", city: "Dubai" },
  { slug: "international-city-silicon-oasis", name: "International City & Silicon Oasis", covers: "International City, Dubai Silicon Oasis, Warsan, Al Warqa", city: "Dubai" },
  { slug: "sharjah-ajman", name: "Sharjah & Ajman", covers: "Al Nahda Sharjah, Al Taawun, Al Majaz, Al Qasimia, Ajman", city: "Sharjah" },
];

export const HUB_BY_SLUG = new Map(HUBS.map((h) => [h.slug, h]));

/** First posted date for the JobPosting schema; openings stay up for 60 days and are re-dated when renewed. */
export const POSTED = "2026-12-19";
export const VALID_THROUGH = "2027-02-17";

export function applyText(r: Role, h?: Hub) {
  return `Hi Stayshay, I'd like to apply for ${r.title}${h ? ` in ${h.name}` : ""}. Experience: … Areas I cover: …${r.team === "homes" ? " Units / landlords in my portfolio: …" : " Portfolio / photos: …"}`;
}
