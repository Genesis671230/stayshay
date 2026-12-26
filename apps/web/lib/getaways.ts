/**
 * New Year rides and day trips. What we sell is a car with a driver, never a tour package: tickets, boats, guides and
 * hotels are booked by the traveller. The seasonal page is /new-year; the trip pages (/trips/<slug>) stay all year.
 * No fares here: people book first and the quote follows.
 */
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

const PAID: [string, string] = ["What do I pay for?", "The car and the driver. You get one quote for the day after you book, with fuel and tolls inside it. Entry tickets, boats and meals are yours to choose and pay for."];
const STAY: [string, string] = ["Can we stay the night?", "Yes. Choose two days when you book. The quote says whether the driver stays with you or comes back to collect you. You book the hotel yourself."];

export const GETAWAYS: Getaway[] = [
  {
    slug: "hatta",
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
    name: "Abu Dhabi",
    line: "The Grand Mosque, the Louvre and Yas",
    photo: "/visuals/trips/yas-island.webp",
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
    slug: "oman-musandam",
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
export const getaway = (slug: string) => GETAWAYS.find((g) => g.slug === slug);

/** Announced plan for 31 December 2026. Checked 26 December 2026. */
export const NYE_TIMES: [string, string][] = [
  ["Roads around Burj Khalifa start closing", "16:00"],
  ["Burj Khalifa/Dubai Mall metro closes, or earlier if full", "17:00"],
  ["Al Sukook Street closes", "20:00"],
  ["Part of Sheikh Zayed Road closes", "23:00"],
  ["Burj Khalifa show starts", "23:25"],
];
