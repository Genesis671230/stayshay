/**
 * Private chauffeur tours across the UAE. /trips lists them all, /trips/<slug> is one tour, /new-year is the seasonal
 * page. The same data feeds the MCP tool chauffeur_tours and llms.txt, so ChatGPT gives the facts the page shows.
 * No fares here: people book first and the quote follows.
 */
export const TAGS = ["Beach", "Mountains", "Desert", "Culture", "City", "Children", "Sunset"] as const;
export type Tag = (typeof TAGS)[number];

export interface Getaway {
  slug: string;
  name: string;
  /** Under the name on a card. */
  line: string;
  photo: string;
  title: string;
  description: string;
  h1: string;
  intro: string;
  /** Name on the left, what to know on the right. */
  facts: [string, string][];
  /** One way from central Dubai, in minutes. Used to sort and filter; shown as `drive`. */
  mins: number;
  drive: string;
  length: "Half day" | "Full day" | "Two days";
  tags: Tag[];
  /** A day that works, in order. */
  plan: string[];
  faq: [string, string][];
  /** Crosses a border: we check the car and papers before anyone pays. */
  border?: boolean;
}

export const NYE = "New Year’s Eve";
/** Trips keep their New Year wording until the holiday weekend is over (Dubai time). */
export const SEASON_END = "2027-01-03T23:59:00+04:00";
export const NYE_END = "2027-01-01T03:00:00+04:00";
export const inSeason = (now = Date.now()) => now < Date.parse(SEASON_END);
export const nyeOpen = (now = Date.now()) => now < Date.parse(NYE_END);

const PAID: [string, string] = ["What do I pay for?", "The car and the driver. You get one quote for the day after you book, with fuel and tolls inside it. Entry tickets, boats and meals are paid where you use them."];
const STAY: [string, string] = ["Can we stay the night?", "Yes. Choose two days when you book. The quote says whether the driver stays with you or comes back to collect you. You book the hotel yourself."];

export const GETAWAYS: Getaway[] = [
  {
    slug: "hatta",
    mins: 90,
    drive: "About 1 hour 30",
    length: "Full day",
    tags: ["Mountains", "Children"],
    name: "Hatta",
    line: "Kayaks on the dam, mountains all round",
    photo: "/visuals/trips/hatta.webp",
    title: "Hatta day trip from Dubai with a private driver",
    description: "A car and driver to Hatta for the day: the dam and kayaks, the heritage village and the mountain trails. Book your pick-up, then get your quote.",
    h1: "Hatta for the day, with a driver",
    intro: "Hatta is Dubai’s mountain town. You can be on the water before the day gets busy and home for dinner.",
    facts: [["Drive from Dubai", "About 1 hour 30"], ["Good start", "8:00"], ["Best for", "Families and groups"], ["Bring", "Shoes that can get wet"]],
    plan: ["Leave early, before the dam gets busy.", "Kayak or take a boat on Hatta Dam.", "Lunch in town, then the heritage village and its old watchtowers.", "Stop at a mountain viewpoint on the way back."],
    faq: [["Do I need to book the kayaks?", "On a holiday weekend, yes. Book them yourself before the day, and set your pick-up time around the slot."], PAID, STAY],
  },
  {
    slug: "jebel-jais",
    mins: 120,
    drive: "About 2 hours",
    length: "Full day",
    tags: ["Mountains", "Sunset"],
    name: "Jebel Jais",
    line: "The country’s highest mountain road",
    photo: "/visuals/trips/jebel-jais.webp",
    title: "Jebel Jais day trip from Dubai with a private driver",
    description: "A car and driver up Jebel Jais in Ras Al Khaimah: viewpoints, the zipline and sunset over the bends. Book your pick-up, then get your quote.",
    h1: "Up Jebel Jais, and someone else drives",
    intro: "The road climbs the UAE’s highest mountain in long bends. With a driver, everyone gets to look out of the window.",
    facts: [["Drive from Dubai", "About 2 hours"], ["Good start", "Noon, for sunset"], ["Best for", "Views, photos and the zipline"], ["Bring", "A jacket, it is colder at the top"]],
    plan: ["Leave around noon and have lunch in Ras Al Khaimah city.", "Drive up slowly with stops at the viewing decks.", "Stay for sunset near the top.", "Come down before the road gets late and busy."],
    faq: [["Do I need to book the zipline?", "Yes, book your slot yourself before the day. It can close in strong wind, so check that morning."], ["Can you take us to the Ras Al Khaimah fireworks on New Year’s Eve?", "Al Marjan Island is open only to people who registered, and registration has closed. If you are registered or have a hotel booking there, tell us and we plan the ride around it."], PAID, STAY],
  },
  {
    slug: "khor-fakkan",
    mins: 90,
    drive: "About 1 hour 30",
    length: "Full day",
    tags: ["Beach", "Mountains", "Children"],
    name: "Khor Fakkan",
    line: "East coast beaches and mountain tunnels",
    photo: "/visuals/trips/khor-fakkan.webp",
    title: "Khor Fakkan and Fujairah day trip with a private driver",
    description: "A car and driver to the east coast for the day: Khor Fakkan beach, the waterfall, Al Rafisah Dam and Al Bidya Mosque. Book your pick-up, then get your quote.",
    h1: "The east coast in a day",
    intro: "Go through the mountains and come out at the Gulf of Oman. Khor Fakkan has the beach, and Fujairah is just down the coast.",
    facts: [["Drive from Dubai", "About 1 hour 30"], ["Good start", "9:00"], ["Best for", "Beach days with children"], ["Bring", "Swimwear and towels"]],
    plan: ["Stop at Al Rafisah Dam on the way in.", "Beach time and lunch in Khor Fakkan.", "See the amphitheatre and the waterfall on the seafront.", "Visit Al Bidya, one of the oldest mosques in the country, then drive home."],
    faq: [["Can we go snorkelling?", "Yes. The water near Snoopy Island in Al Aqah is a popular place for it. Bring your own mask or rent one there."], PAID, STAY],
  },
  {
    slug: "abu-dhabi",
    mins: 90,
    drive: "About 1 hour 30",
    length: "Full day",
    tags: ["Culture", "City"],
    name: "Abu Dhabi",
    line: "The Grand Mosque, the Louvre and Yas",
    photo: "/visuals/rides/abudhabi.webp",
    title: "Abu Dhabi day trip from Dubai with a private driver",
    description: "A car and driver to Abu Dhabi for the day: Sheikh Zayed Grand Mosque, Louvre Abu Dhabi and Yas Island. Book your pick-up, then get your quote.",
    h1: "Abu Dhabi and back in one day",
    intro: "Three very different places in one day, without parking or finding a taxi between them.",
    facts: [["Drive from Dubai", "About 1 hour 30"], ["Good start", "8:30"], ["Best for", "Visiting parents and first trips"], ["Bring", "Clothes that cover arms and legs for the mosque"]],
    plan: ["Sheikh Zayed Grand Mosque in the morning light.", "Louvre Abu Dhabi, with lunch by the water.", "Yas Island for the afternoon, or the Corniche if you want it quiet.", "Back to your door in the evening."],
    faq: [["Do I need a ticket for the Grand Mosque?", "Entry is free, but you book a time on the mosque’s own website first. Holiday weekends fill up."], ["Can you drop us at Yas Island and come back later?", "Yes. Write it in the note and we quote it that way."], PAID],
  },
  {
    slug: "al-ain",
    mins: 90,
    drive: "About 1 hour 30",
    length: "Full day",
    tags: ["Culture", "Children", "Sunset"],
    name: "Al Ain",
    line: "Palm oasis, old forts and Jebel Hafeet",
    photo: "/visuals/trips/al-ain.webp",
    title: "Al Ain day trip from Dubai with a private driver",
    description: "A car and driver to Al Ain for the day: the palm oasis, Al Jahili Fort, the zoo and Jebel Hafeet at sunset. Book your pick-up, then get your quote.",
    h1: "A slow day in Al Ain",
    intro: "Shade, forts and a mountain. Al Ain is the calmest of the day trips and works well with older relatives.",
    facts: [["Drive from Dubai", "About 1 hour 30"], ["Good start", "9:00"], ["Best for", "Parents and small children"], ["Bring", "Comfortable shoes"]],
    plan: ["Walk the shaded paths of Al Ain Oasis.", "See Al Jahili Fort.", "Lunch in town, or Al Ain Zoo with children.", "Drive up Jebel Hafeet for sunset."],
    faq: [["Is it a lot of walking?", "No. The oasis paths are flat and shaded, and the car waits close to each stop."], PAID, STAY],
  },
  {
    slug: "al-marjan-island",
    mins: 60,
    drive: "About 1 hour",
    length: "Full day",
    tags: ["Beach", "Children", "Sunset"],
    name: "Al Marjan Island",
    line: "White sand and calm water in Ras Al Khaimah",
    photo: "/visuals/trips/al-marjan-island.webp",
    title: "Al Marjan Island tour from Dubai with a private chauffeur",
    description: "Private chauffeur tour from Dubai to Al Marjan Island in Ras Al Khaimah: beach time, lunch by the water and sunset, door to door. Book, then get your quote.",
    h1: "Al Marjan Island, door to door",
    intro: "Al Marjan Island is a group of man-made islands off Ras Al Khaimah, about an hour from Dubai. It is a beach day without the Dubai crowds, and your chauffeur waits while you swim.",
    facts: [["Drive from Dubai", "About 1 hour"], ["Good start", "9:00, or 14:00 for sunset"], ["Best for", "Couples and families"], ["Bring", "Swimwear and towels"]],
    plan: ["Drive up from Dubai after the morning traffic.", "Swim and rest on the beach, or use a resort day pass you book ahead.", "Lunch by the water on the island or in Al Hamra Village.", "Watch the sunset, then ride home."],
    faq: [["Do I need to stay at a resort to visit Al Marjan Island?", "No. There is a public stretch of beach. Resort beaches and pools usually need a day pass, so check with the resort before you go."], ["Can we add Jebel Jais on the same day?", "Yes, if you start early. Do the beach in the morning and the mountain for sunset. Write it in your booking."], PAID, STAY],
  },
  {
    slug: "ras-al-khaimah",
    mins: 75,
    drive: "About 1 hour 15",
    length: "Full day",
    tags: ["Culture", "Mountains"],
    name: "Ras Al Khaimah",
    line: "A hilltop fort, old streets and the mountains",
    photo: "/visuals/trips/jebel-jais.webp",
    title: "Ras Al Khaimah tour from Dubai with a private chauffeur",
    description: "Private chauffeur tour of Ras Al Khaimah from Dubai: Dhayah Fort, the National Museum, the old pearling village of Al Jazirah Al Hamra and the mountains. Book, then get your quote.",
    h1: "Ras Al Khaimah in one day",
    intro: "Ras Al Khaimah packs forts, a pearling village and the country’s highest mountains into one emirate. This tour covers the history first and leaves the mountains for the afternoon.",
    facts: [["Drive from Dubai", "About 1 hour 15"], ["Good start", "8:30"], ["Best for", "History and views"], ["Bring", "Shoes with grip for the fort steps"]],
    plan: ["Walk through Al Jazirah Al Hamra, the old pearling village.", "See the National Museum in the city.", "Climb the steps to Dhayah Fort for the view over the palms.", "Finish with the lower bends of the Jebel Jais road."],
    faq: [["Is Dhayah Fort hard to climb?", "It has more than 100 uneven steps and no way up for wheelchairs or prams. Anyone who prefers can wait in the car at the bottom."], ["How is this different from the Jebel Jais tour?", "This one is mostly history with a little mountain. The Jebel Jais tour goes all the way up and stays for sunset."], PAID, STAY],
  },
  {
    slug: "jebel-hafeet",
    mins: 120,
    drive: "About 2 hours",
    length: "Full day",
    tags: ["Mountains", "Sunset"],
    name: "Jebel Hafeet",
    line: "Sunset from the mountain above Al Ain",
    photo: "/visuals/trips/jebel-hafeet.webp",
    title: "Jebel Hafeet tour from Dubai with a private chauffeur",
    description: "Private chauffeur tour from Dubai to Jebel Hafeet: the winding road to the top, hot springs at Green Mubazzarah and the ancient Hafit tombs. Book, then get your quote.",
    h1: "Jebel Hafeet for sunset",
    intro: "Jebel Hafeet rises about 1,240 metres above Al Ain, with a road of nearly 12 km winding to the top. Go in the afternoon: tombs and hot springs first, then the summit as the light turns gold.",
    facts: [["Drive from Dubai", "About 2 hours to the top"], ["Good start", "13:00"], ["Best for", "Views, photos and couples"], ["Bring", "A light jacket and swimwear for the springs"]],
    plan: ["Leave Dubai after lunch.", "See the Hafit tombs at the foot of the mountain, around 5,000 years old.", "Stop at the hot springs in Green Mubazzarah.", "Reach the top about 30 minutes before sunset."],
    faq: [["Will the bends make children carsick?", "Tell us in the note and the chauffeur drives slowly and stops at the viewpoints on the way up."], ["Can we see Al Ain Oasis as well?", "Yes. Start in the morning, see the oasis first and keep the mountain for the end of the day."], PAID, STAY],
  },
  {
    slug: "love-lake",
    mins: 45,
    drive: "About 45 minutes",
    length: "Half day",
    tags: ["Desert", "Sunset", "Children"],
    name: "Love Lake",
    line: "Two heart-shaped lakes in the Al Qudra desert",
    photo: "/visuals/trips/love-lake.webp",
    title: "Love Lake and Al Qudra tour with a private chauffeur in Dubai",
    description: "Private chauffeur tour to Love Lake and Al Qudra in the Dubai desert: birds, easy walks and sunset. No bus goes there directly. Book, then get your quote.",
    h1: "Love Lake before sunset",
    intro: "Love Lake is a pair of heart-shaped lakes in the desert at Al Qudra, about 45 minutes from central Dubai. Entry is free and no bus goes there directly, so a car that waits makes it easy.",
    facts: [["Drive from central Dubai", "About 45 minutes"], ["Good start", "15:30, or 6:00 for birds"], ["Best for", "Couples, proposals and families"], ["Entry", "Free"]],
    plan: ["Leave about two hours before sunset.", "Walk around the two hearts.", "Drive on to Al Qudra Lakes to look for flamingos and other birds.", "Watch the sun go down, then ride back for dinner."],
    faq: [["Can you see the heart shape from the ground?", "Only partly. The full shape shows from the air. There are good photo spots by the water."], ["When is the best time of year?", "October to March, when it is cool enough to walk. Sunrise and the last two hours before sunset are the nicest."], ["Can we have a barbecue or a picnic?", "Yes, in the places set aside for it. Choose extra luggage in the form so we send a car with room for your things."], PAID],
  },
  {
    slug: "dubai-highlights",
    mins: 0,
    drive: "Starts at your door",
    length: "Half day",
    tags: ["City", "Children"],
    name: "Dubai highlights",
    line: "The big sights in one easy loop",
    photo: "/visuals/rides/night.webp",
    title: "Dubai highlights tour with a private chauffeur",
    description: "Private chauffeur tour of Dubai: Museum of the Future, Burj Khalifa, Jumeirah, Burj Al Arab, the Palm and Dubai Marina, with the car waiting at each stop. Book, then get your quote.",
    h1: "All of Dubai’s big sights, no taxis",
    intro: "This loop joins the sights most people come to Dubai for, in an order that avoids driving back and forth. The car stays close, so you leave your bags and go.",
    facts: [["Starts", "At your home or hotel"], ["Good start", "14:00, to end with the lights"], ["Best for", "First visits and long layovers"], ["Time needed", "About 5 hours"]],
    plan: ["Museum of the Future from the outside, or inside if you have a ticket.", "Burj Khalifa and the Dubai Fountain.", "The Jumeirah coast, with a beach stop facing Burj Al Arab.", "Palm Jumeirah, then Dubai Marina after dark."],
    faq: [["Do I need tickets?", "Only to go inside. Burj Khalifa and the Museum of the Future sell timed tickets that can run out, so book those first and tell us the times."], ["Can you do this between two flights?", "Yes. Choose the airport as your pick-up and tell us both flight times. About 8 hours between flights leaves enough room."], PAID],
  },
  {
    slug: "old-dubai",
    mins: 0,
    drive: "Starts at your door",
    length: "Half day",
    tags: ["City", "Culture"],
    name: "Old Dubai",
    line: "The Creek, wind towers and the souks",
    photo: "/visuals/gen/creek-pickup.webp",
    title: "Old Dubai tour with a private chauffeur: Creek, Al Fahidi and souks",
    description: "Private chauffeur tour of Old Dubai: Al Fahidi, an abra across the Creek, and the gold and spice souks in Deira, with the car meeting you on the other side. Book, then get your quote.",
    h1: "Old Dubai on foot, by boat and by car",
    intro: "Walk the lanes of Al Fahidi, cross the Creek on a wooden abra and come out in the Deira souks. The car drives round and meets you on the other side, so you never walk back.",
    facts: [["Starts", "At your home or hotel"], ["Good start", "9:00 or 16:00"], ["Best for", "Food, photos and gifts"], ["Time needed", "About 4 hours"]],
    plan: ["Walk through Al Fahidi and its wind towers.", "Cross Dubai Creek on an abra.", "Visit the spice souk and the gold souk in Deira.", "Meet the car on the Deira side and stop for dinner nearby."],
    faq: [["Are the souks open on Friday?", "Many shops close around midday on Friday for prayers and open again in the afternoon. On a Friday, start at 16:00."], ["Do I need cash?", "Bring a little for the abra and for small shops."], PAID],
  },
  {
    slug: "sharjah",
    mins: 40,
    drive: "30 to 60 minutes",
    length: "Half day",
    tags: ["Culture", "City", "Children"],
    name: "Sharjah",
    line: "Museums, old houses and the lagoon",
    photo: "/visuals/gen/sharjah-commute.webp",
    title: "Sharjah culture tour from Dubai with a private chauffeur",
    description: "Private chauffeur tour of Sharjah from Dubai: the Museum of Islamic Civilization, the restored Heart of Sharjah and Khalid Lagoon at sunset. Book, then get your quote.",
    h1: "Sharjah, the culture day",
    intro: "Sharjah has the country’s best cluster of museums and restored old houses, close enough for half a day. The drive is short, but traffic is not, so the start time matters.",
    facts: [["Drive from Dubai", "30 to 60 minutes with traffic"], ["Good start", "10:00, after the rush"], ["Best for", "Culture and school-age children"], ["Bring", "Clothes that cover shoulders and knees"]],
    plan: ["Sharjah Museum of Islamic Civilization.", "Walk the Heart of Sharjah and its old souk.", "Lunch or coffee by Khalid Lagoon.", "Leave before the evening traffic, or stay for sunset."],
    faq: [["Is the museum open every day?", "It is usually open from morning to evening, but only from 16:00 on Fridays. Hours change on holidays, so check before you go."], PAID],
  },
  {
    slug: "oman-musandam",
    mins: 210,
    drive: "3 to 4 hours with the border",
    length: "Two days",
    tags: ["Beach", "Mountains"],
    name: "Oman: Musandam",
    line: "Dhow boats between the cliffs of Khasab",
    photo: "/visuals/trips/musandam.webp",
    border: true,
    title: "Musandam, Oman from Dubai: private car to Khasab",
    description: "Ask for a private car from the UAE to Khasab in Musandam, Oman. We check the car, the border papers and the driver before you pay anything.",
    h1: "Over the border to Musandam",
    intro: "Khasab is the starting point for dhow trips between high cliffs. It is in Oman, so this one needs papers as well as a car.",
    facts: [["Drive from Dubai", "3 to 4 hours with the border"], ["Better as", "Two days"], ["Everyone needs", "A passport, also children"], ["Before you pay", "We confirm a car allowed into Oman"]],
    plan: ["Tell us your day, how many people and which passports.", "We check for a car and driver allowed to cross, with insurance for Oman.", "You get the quote and decide. Nothing is paid before that.", "Check your own entry rules, then book the boat."],
    faq: [
      ["Do I need a visa for Oman?", "It depends on your passport and your UAE visa, and the rules change. Check with the Royal Oman Police or the Oman embassy before you book a boat or a hotel."],
      ["What if you can’t find a car for Oman?", "We tell you, and you pay nothing. Many cars in the UAE are not insured for Oman, so we don’t promise one until it is confirmed."],
      ["Are border fees and the boat included?", "No. You pay exit, visa and boat costs yourself."],
      ["Is there a mountain day without a border?", "Yes. Jebel Jais and Hatta need no passport stamp and are easier to arrange at short notice."],
    ],
  },
];
/** What the booking form needs to know about a tour. The start time is the first one named under "Good start". */
export interface TripOption { name: string; border?: boolean; length: Getaway["length"]; start: string; /** Suggested day while it is still ahead (events). */ day?: string; /** Replaces the usual choices of how to travel. */ ways?: string[]; /** How the request is named in admin and WhatsApp, instead of "Trip to …". */ what?: string; /** Group sizes to choose from. */ people?: string[]; /** Ask where they are going. */ askTo?: boolean; cta?: string }
export const tripOption = (g: Getaway): TripOption => {
  const good = g.facts.find(([k]) => k === "Good start")?.[1] ?? "";
  const at = /^Noon/.test(good) ? "12:00" : good.match(/\d{1,2}:\d{2}/)?.[0] ?? "08:00";
  return { name: g.name, border: g.border, length: g.length, start: at.padStart(5, "0") };
};

/** Other tours most like this one: shared tags first, then a similar drive. */
export const similar = (g: Getaway, n = 4) =>
  GETAWAYS.filter((x) => x.slug !== g.slug)
    .map((x) => ({ x, score: x.tags.filter((t) => g.tags.includes(t)).length * 100 - Math.abs(x.mins - g.mins) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, n)
    .map((r) => r.x);
export const getaway = (slug: string) => GETAWAYS.find((g) => g.slug === slug);

/** Announced plan for 31 December 2026. Checked 26 December 2026. */
export const NYE_TIMES: [string, string][] = [
  ["Roads around Burj Khalifa start closing", "16:00"],
  ["Burj Khalifa/Dubai Mall metro closes, or earlier if full", "17:00"],
  ["Al Sukook Street closes", "20:00"],
  ["Part of Sheikh Zayed Road closes", "23:00"],
  ["Burj Khalifa show starts", "23:25"],
];
