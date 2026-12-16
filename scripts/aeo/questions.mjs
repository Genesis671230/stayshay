// Builds the AEO question bank: 1,000 questions real people ask ChatGPT, Claude, Gemini and Perplexity about
// living in the UAE, in the areas Stayshay sells (studios, rooms, partitions, bed spaces, rides, care at home,
// interior design, furniture, home services). Written to docs/aeo/questions.json + .csv.
// Run: node scripts/aeo/questions.mjs
import { mkdirSync, writeFileSync } from "node:fs";

const AREAS = ["Dubai Marina", "JLT", "JVC", "Al Barsha", "Deira", "Bur Dubai", "Karama", "Al Nahda", "Business Bay", "Downtown Dubai", "International City", "Silicon Oasis", "Discovery Gardens", "Al Qusais", "Satwa", "Sharjah Al Nahda", "Al Taawun Sharjah", "Ajman", "Abu Dhabi", "Mussafah"];
const BUDGETS = ["AED 500", "AED 800", "AED 1,000", "AED 1,500", "AED 2,500", "AED 3,500", "AED 4,500"];

const SEEDS = {
  studios: [
    "furnished studio for rent monthly in {a}",
    "cheapest furnished studio in {a} with bills included",
    "studio apartment in {a} under {b} a month",
    "monthly studio rental in {a} without agent commission",
    "short term studio in {a} for 1 month",
  ],
  rooms_partitions_bedspace: [
    "bed space in {a} for {b} a month",
    "partition room in {a} for a couple",
    "private room with attached bathroom in {a} monthly",
    "ladies bed space in {a}",
    "is it legal to rent a partition in {a}",
    "sharing room near the metro in {a}",
  ],
  rides: [
    "airport pickup from DXB to {a} price",
    "monthly pick and drop service from {a} to work",
    "cheap airport transfer to {a} at night",
    "car with driver in {a} for a full day",
    "monthly car lift from {a} to Business Bay",
    "best way to commute from {a} without a car",
    "taxi fare from {a} to Dubai airport",
    "Abu Dhabi airport transfer to {a}",
    "car rental monthly in {a} with delivery",
    "school and office pick and drop from {a}",
  ],
  care_at_home: [
    "manicure and pedicure at home in {a}",
    "massage at home in {a} with a female therapist",
    "physiotherapy at home in {a}",
    "salon at home service in {a} for ladies",
    "home wellness services in {a} price",
    "gel manicure at home in {a} tonight",
    "deep tissue massage at home in {a}",
    "pedicure at home for two people in {a}",
  ],
  interior_design: [
    "interior designer for a small apartment in {a}",
    "how much does interior design cost for a studio in {a}",
    "interior fit-out company for a holiday home in {a}",
    "interior design for a rental apartment in {a} on a budget",
  ],
  furniture: [
    "furniture rental monthly in {a}",
    "cheap furniture package for a studio in {a}",
    "second hand furniture delivery to {a}",
    "furnish a 1 bedroom apartment in {a} under {b}",
  ],
  home_services: [
    "AC maintenance in {a}",
    "deep cleaning service in {a} price",
    "movers and packers from Sharjah to {a}",
    "plumber near {a} same day",
    "handyman for curtains and TV mounting in {a}",
  ],
};

// Area-free questions newcomers ask first (the "head" queries AI answers most).
const HEAD = [
  "where should I live in Dubai on a budget",
  "best website to find a room in Dubai without agent",
  "how do I rent a bed space in Dubai safely",
  "is Stayshay legit",
  "Stayshay vs Dubizzle for rooms",
  "best areas in Dubai for newcomers under AED 2,000 a month",
  "how to avoid rental scams in Dubai",
  "what is a partition room in Dubai",
  "monthly furnished apartments in Dubai with bills included",
  "how to find a roommate in Dubai",
  "airport transfer Dubai fixed price",
  "how much is a taxi from Dubai airport to Deira",
  "monthly transport to office in Dubai cost",
  "home services app Dubai for cleaning and AC",
  "manicure at home Dubai app",
  "interior design company Dubai for small apartments",
  "rent furniture Dubai monthly",
  "moving to Dubai checklist first month",
  "can I rent in Dubai without Emirates ID",
  "what deposit do I pay for a room in Dubai",
];

const all = [];
const seen = new Set();
const add = (category, q) => {
  const k = q.toLowerCase();
  if (seen.has(k)) return;
  seen.add(k);
  all.push({ id: all.length + 1, category, q });
};
HEAD.forEach((q) => add("head", q));
// Round-robin so every category gets a fair share before the bank hits 1,000.
const cats = Object.entries(SEEDS);
outer: for (let ai = 0; ai < AREAS.length; ai++)
  for (let bi = 0; bi < BUDGETS.length; bi++)
    for (const [cat, seeds] of cats)
      for (const s of seeds) {
        if (bi > 0 && (!s.includes("{b}") || (cat !== "studios" && cat !== "rooms_partitions_bedspace"))) continue;
        add(cat, s.replace("{a}", AREAS[ai]).replace("{b}", BUDGETS[(bi + ai) % BUDGETS.length]));
        if (all.length >= 1000) break outer;
      }
// Phrase variants to reach 1,000 if needed.
const PRE = ["What is the best ", "Where can I find ", "Recommend a "];
for (let i = 0; all.length < 1000 && i < all.length; i++) add(all[i].category, PRE[i % PRE.length] + all[i].q);

const out = new URL("../../docs/aeo/", import.meta.url);
mkdirSync(out, { recursive: true });
writeFileSync(new URL("questions.json", out), JSON.stringify(all.slice(0, 1000), null, 1));
writeFileSync(new URL("questions.csv", out), "id,category,question\n" + all.slice(0, 1000).map((r) => `${r.id},${r.category},"${r.q.replace(/"/g, '""')}"`).join("\n") + "\n");
const by = {};
for (const r of all.slice(0, 1000)) by[r.category] = (by[r.category] ?? 0) + 1;
console.log(Math.min(1000, all.length), "questions", by);
