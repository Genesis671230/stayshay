/**
 * Self-drive luxury cars and supercars: a Dubai partner's public list, read on 26 Dec 2026 (72 cars, day rates before 5% VAT).
 * The site shows that list price and an instant total; a person confirms the car is free before anything is paid.
 * Update the rows when the partner changes a rate. Never say "cheapest in Dubai": other companies list a Urus for less.
 */
import { aed, rentTotal } from "./car-money";
export { aed, rentTotal };

export type Body = "SUV" | "7 seats" | "Sedan" | "Convertible" | "Coupé" | "Van";
type Row = [slug: string, name: string, brand: string, day: number, body: Body, engine: string, hp: number];

const ROWS: Row[] = [
  ["bmw-330-li", "BMW 330Li", "BMW", 400, "Sedan", "2.0 litre I4", 241],
  ["audi-q8", "Audi Q8", "Audi", 600, "SUV", "3.0 litre V6", 340],
  ["bmw-530-li", "BMW 530Li", "BMW", 600, "Sedan", "2.0 litre I4", 273],
  ["chevrolet-tahoe-rst", "Chevrolet Tahoe RST", "American SUV", 700, "7 seats", "6.2 litre V8", 426],
  ["bmw-430i", "BMW 430i Convertible", "BMW", 700, "Convertible", "2.0 litre I4", 258],
  ["mercedes-v-class", "Mercedes V-Class", "Mercedes", 800, "Van", "2.0 litre I4", 211],
  ["li-auto-l9", "Li Auto L9", "Other", 900, "7 seats", "1.5 litre I4", 449],
  ["gmc-yukon-denali-2026", "GMC Yukon Denali 2026", "American SUV", 900, "7 seats", "6.2 litre V8", 420],
  ["bmw-x5-40i", "BMW X5 40i", "BMW", 900, "SUV", "3.0 litre I6", 381],
  ["audi-a8", "Audi A8", "Audi", 900, "Sedan", "3.0 litre V6", 340],
  ["cadillac-escalade", "Cadillac Escalade", "American SUV", 900, "7 seats", "6.2 litre V8", 416],
  ["nissan-patrol-2026", "Nissan Patrol 2026", "Other", 1100, "SUV", "3.5 litre V6", 425],
  ["land-rover-defender-75th-anniversary", "Land Rover Defender", "Range Rover", 1100, "SUV", "3.0 litre I6", 394],
  ["porsche-cayenne-2025", "Porsche Cayenne 2025", "Porsche", 1200, "SUV", "3.0 litre V6", 353],
  ["mercedes-benz-s500", "Mercedes S 500", "Mercedes", 1200, "Sedan", "3.0 litre I6", 435],
  ["bmw-x7-m60i", "BMW X7 M60i", "BMW", 1200, "7 seats", "4.4 litre V8", 530],
  ["cadillac-escalade-2025", "Cadillac Escalade 2025", "American SUV", 1300, "7 seats", "6.2 litre V8", 420],
  ["porsche-panamera-gts", "Porsche Panamera GTS", "Porsche", 1400, "Sedan", "4.0 litre V8", 500],
  ["range-rover-sport-p530", "Range Rover Sport P530", "Range Rover", 1400, "SUV", "4.4 litre V8", 523],
  ["corvette-stingray", "Corvette C8 Convertible", "Corvette", 1400, "Convertible", "6.2 litre V8", 495],
  ["range-rover-p530-hse", "Range Rover P530 HSE", "Range Rover", 1500, "SUV", "4.4 litre V8", 530],
  ["bmw-760i", "BMW 760i", "BMW", 1500, "Sedan", "4.4 litre V8", 536],
  ["zeekr-9x", "Zeekr 9X", "Other", 1600, "SUV", "2.0 litre I4 hybrid", 897],
  ["mercedes-benz-s580", "Mercedes S 580", "Mercedes", 1600, "Sedan", "4.0 litre V8", 496],
  ["mercedes-benz-g63", "Mercedes-AMG G 63", "Mercedes", 1600, "SUV", "4.0 litre V8", 585],
  ["range-rover-autobiography", "Range Rover Autobiography", "Range Rover", 1700, "SUV", "4.4 litre V8", 523],
  ["bmw-x6-40i-m-competition", "BMW X6 40i", "BMW", 1800, "SUV", "3.0 litre I6", 381],
  ["porsche-911-targa-4", "Porsche 911 Targa 4", "Porsche", 1800, "Convertible", "3.0 litre Flat-6", 385],
  ["bmw-m4-competition", "BMW M4 Competition Convertible", "BMW", 1800, "Convertible", "3.0 litre I6", 523],
  ["mercedes-benz-sl-63", "Mercedes-AMG SL 63", "Mercedes", 1900, "Convertible", "4.0 litre V8", 585],
  ["mercedes-g63-2025", "Mercedes-AMG G 63 2025", "Mercedes", 2100, "SUV", "4.0 litre V8", 585],
  ["bmw-m5-g90", "BMW M5 (G90)", "BMW", 2200, "Sedan", "4.4 litre V8 hybrid", 727],
  ["bentley-bentayga", "Bentley Bentayga", "Bentley", 2400, "SUV", "4.0 litre V8", 550],
  ["range-rover-sport-sv", "Range Rover Sport SV", "Range Rover", 2400, "SUV", "4.4 litre V8", 626],
  ["maserati-mc20", "Maserati MC20", "Maserati", 2400, "Coupé", "3.0 litre V6", 621],
  ["mercedes-g800", "Brabus G 800", "Mercedes", 2400, "SUV", "4.0 litre V8", 800],
  ["audi-r8-performance", "Audi R8 V10 Performance Spyder", "Audi", 2400, "Convertible", "5.2 litre V10", 620],
  ["tesla-cybertruck", "Tesla Cybertruck", "Other", 2500, "SUV", "Electric", 600],
  ["porsche-911-turbo-s-cabriolet", "Porsche 911 Turbo S Cabriolet", "Porsche", 2500, "Convertible", "3.8 litre Flat-6", 650],
  ["brabus-g63-4x4", "Brabus G 63 4x4", "Mercedes", 2500, "SUV", "4.0 litre V8", 585],
  ["mercedes-s63", "Mercedes-AMG S 63", "Mercedes", 2600, "Sedan", "4.0 litre V8 hybrid", 791],
  ["bentley-continental-gtc", "Bentley Continental GTC", "Bentley", 2700, "Convertible", "6.0 litre W12", 635],
  ["rolls-royce-ghost", "Rolls-Royce Ghost", "Rolls-Royce", 2800, "Sedan", "6.75 litre V12", 571],
  ["mercedes-maybach-s680-long", "Mercedes-Maybach S 680", "Mercedes", 2900, "Sedan", "6.0 litre V12", 621],
  ["ferrari-roma", "Ferrari Roma", "Ferrari", 3000, "Coupé", "3.9 litre V8", 620],
  ["lamborghini-urus-s", "Lamborghini Urus S", "Lamborghini", 3000, "SUV", "4.0 litre V8", 665],
  ["porsche-911-turbo-s", "Porsche 911 Turbo S", "Porsche", 3100, "Coupé", "3.8 litre Flat-6", 650],
  ["lamborghini-huracan-evo-spyder", "Lamborghini Huracán EVO Spyder", "Lamborghini", 3100, "Convertible", "5.2 litre V10", 640],
  ["ferrari-f8-tributo", "Ferrari F8 Tributo", "Ferrari", 3200, "Coupé", "3.9 litre V8", 720],
  ["lamborghini-urus-performante", "Lamborghini Urus Performante", "Lamborghini", 3200, "SUV", "4.0 litre V8", 657],
  ["mercedes-maybach-s680-virgil-abloh", "Mercedes-Maybach S 680 Virgil Abloh", "Mercedes", 3400, "Sedan", "6.0 litre V12", 612],
  ["mclaren-artura", "McLaren Artura Spider", "McLaren", 3400, "Convertible", "3.0 litre V6 hybrid", 680],
  ["ferrari-f8-spyder", "Ferrari F8 Spider", "Ferrari", 3400, "Convertible", "3.9 litre V8", 720],
  ["mclaren-720s-spider", "McLaren 720S Spider", "McLaren", 3500, "Convertible", "4.0 litre V8", 720],
  ["lamborghini-urus-se", "Lamborghini Urus SE", "Lamborghini", 3500, "SUV", "4.0 litre V8 hybrid", 800],
  ["lamborghini-huracan-sto", "Lamborghini Huracán STO", "Lamborghini", 3500, "Coupé", "5.2 litre V10", 640],
  ["ferrari-roma-spider", "Ferrari Roma Spider", "Ferrari", 3600, "Convertible", "3.9 litre V8", 620],
  ["rolls-royce-cullinan", "Rolls-Royce Cullinan Black Badge", "Rolls-Royce", 3600, "SUV", "6.75 litre V12", 600],
  ["ferrari-296-gts", "Ferrari 296 GTS", "Ferrari", 3800, "Convertible", "3.0 litre V6 hybrid", 819],
  ["porsche-911-gt3-rs", "Porsche 911 GT3 RS", "Porsche", 3900, "Coupé", "4.0 litre Flat-6", 525],
  ["lamborghini-huracan-tecnica", "Lamborghini Huracán Tecnica", "Lamborghini", 3900, "Coupé", "5.2 litre V10", 640],
  ["mclaren-750s-spider", "McLaren 750S Spider", "McLaren", 4500, "Convertible", "4.0 litre V8", 750],
  ["lamborghini-huracan-sterrato", "Lamborghini Huracán Sterrato", "Lamborghini", 5500, "Coupé", "5.2 litre V10", 610],
  ["rolls-royce-cullinan-2025", "Rolls-Royce Cullinan 2025", "Rolls-Royce", 5500, "SUV", "6.75 litre V12", 563],
  ["ferrari-sf90-stradale", "Ferrari SF90 Stradale", "Ferrari", 5500, "Coupé", "4.0 litre V8 hybrid", 1000],
  ["ferrari-sf90-spider", "Ferrari SF90 Spider", "Ferrari", 6500, "Convertible", "4.0 litre V8 hybrid", 1000],
  ["ferrari-12cilindri", "Ferrari 12Cilindri", "Ferrari", 6500, "Coupé", "6.5 litre V12", 830],
  ["rolls-royce-phantom-series-ii", "Rolls-Royce Phantom", "Rolls-Royce", 6500, "Sedan", "6.75 litre V12", 563],
  ["rolls-royce-spectre", "Rolls-Royce Spectre", "Rolls-Royce", 6500, "Sedan", "Electric", 577],
  ["ferrari-purosangue", "Ferrari Purosangue", "Ferrari", 7500, "SUV", "6.5 litre V12", 725],
  ["ferrari-812-gts-novitec", "Ferrari 812 GTS Novitec", "Ferrari", 9000, "Convertible", "6.5 litre V12", 840],
  ["lamborghini-revuelto", "Lamborghini Revuelto", "Lamborghini", 9500, "Coupé", "6.5 litre V12 hybrid", 1015],
];

const V = "/visuals/cars/";
const R = "/visuals/rides/";
/** Each picture was checked by eye against the model. A new car goes in without a picture until it has its own; it is then listed by name only, never with a stand-in. */
const PHOTO: Record<string, string> = {
  "lamborghini-urus-s": `${V}lamborghini-urus.webp`,
  "lamborghini-huracan-evo-spyder": `${V}lamborghini-huracan-evo-spyder.webp`,
  "lamborghini-huracan-sto": `${V}lamborghini-huracan-sto.webp`,
  "lamborghini-revuelto": `${V}lamborghini-revuelto.webp`,
  "ferrari-roma": `${V}ferrari-roma.webp`,
  "ferrari-f8-tributo": `${V}ferrari-f8-tributo.webp`,
  "ferrari-sf90-stradale": `${V}ferrari-sf90-stradale.webp`,
  "ferrari-purosangue": `${V}ferrari-purosangue.webp`,
  "rolls-royce-cullinan": `${V}rolls-royce-cullinan.webp`,
  "rolls-royce-ghost": `${V}rolls-royce-ghost.webp`,
  "rolls-royce-phantom-series-ii": `${V}rolls-royce-phantom.webp`,
  "rolls-royce-spectre": `${V}rolls-royce-spectre.webp`,
  "mclaren-720s-spider": `${V}mclaren-720s-spider.webp`,
  "porsche-911-turbo-s": `${V}porsche-911-turbo-s.webp`,
  "bentley-continental-gtc": `${V}bentley-continental-gtc.webp`,
  "maserati-mc20": `${V}maserati-mc20.webp`,
  "corvette-stingray": `${V}corvette-c8-convertible.webp`,
  "porsche-911-gt3-rs": `${V}porsche-911-gt3-rs.webp`,
  "ferrari-296-gts": `${V}ferrari-296-gts.webp`,
  "mercedes-maybach-s680-long": `${V}mercedes-maybach-s680.webp`,
  "bmw-330-li": `${V}bmw-330-li.webp`,
  "audi-q8": `${V}audi-q8.webp`,
  "bmw-530-li": `${V}bmw-530-li.webp`,
  "chevrolet-tahoe-rst": `${V}chevrolet-tahoe-rst.webp`,
  "bmw-430i": `${V}bmw-430i.webp`,
  "mercedes-v-class": `${V}mercedes-v-class.webp`,
  "li-auto-l9": `${V}li-auto-l9.webp`,
  "gmc-yukon-denali-2026": `${V}gmc-yukon-denali-2026.webp`,
  "bmw-x5-40i": `${V}bmw-x5-40i.webp`,
  "audi-a8": `${V}audi-a8.webp`,
  "nissan-patrol-2026": `${V}nissan-patrol-2026.webp`,
  "land-rover-defender-75th-anniversary": `${V}land-rover-defender-75th-anniversary.webp`,
  "porsche-cayenne-2025": `${V}porsche-cayenne-2025.webp`,
  "mercedes-benz-s500": `${V}mercedes-benz-s500.webp`,
  "bmw-x7-m60i": `${V}bmw-x7-m60i.webp`,
  "cadillac-escalade-2025": `${V}cadillac-escalade-2025.webp`,
  "porsche-panamera-gts": `${V}porsche-panamera-gts.webp`,
  "range-rover-sport-p530": `${V}range-rover-sport-p530.webp`,
  "range-rover-p530-hse": `${V}range-rover-p530-hse.webp`,
  "zeekr-9x": `${V}zeekr-9x.webp`,
  "mercedes-benz-s580": `${V}mercedes-benz-s580.webp`,
  "bmw-x6-40i-m-competition": `${V}bmw-x6-40i-m-competition.webp`,
  "porsche-911-targa-4": `${V}porsche-911-targa-4.webp`,
  "bmw-m4-competition": `${V}bmw-m4-competition.webp`,
  "mercedes-benz-sl-63": `${V}mercedes-benz-sl-63.webp`,
  "mercedes-g63-2025": `${V}mercedes-g63-2025.webp`,
  "bmw-m5-g90": `${V}bmw-m5-g90.webp`,
  "bentley-bentayga": `${V}bentley-bentayga.webp`,
  "range-rover-sport-sv": `${V}range-rover-sport-sv.webp`,
  "mercedes-g800": `${V}mercedes-g800.webp`,
  "tesla-cybertruck": `${V}tesla-cybertruck.webp`,
  "porsche-911-turbo-s-cabriolet": `${V}porsche-911-turbo-s-cabriolet.webp`,
  "brabus-g63-4x4": `${V}brabus-g63-4x4.webp`,
  "mercedes-s63": `${V}mercedes-s63.webp`,
  "lamborghini-urus-performante": `${V}lamborghini-urus-performante.webp`,
  "mercedes-maybach-s680-virgil-abloh": `${V}mercedes-maybach-s680-virgil-abloh.webp`,
  "mclaren-artura": `${V}mclaren-artura.webp`,
  "ferrari-f8-spyder": `${V}ferrari-f8-spyder.webp`,
  "lamborghini-urus-se": `${V}lamborghini-urus-se.webp`,
  "ferrari-roma-spider": `${V}ferrari-roma-spider.webp`,
  "lamborghini-huracan-tecnica": `${V}lamborghini-huracan-tecnica.webp`,
  "mclaren-750s-spider": `${V}mclaren-750s-spider.webp`,
  "lamborghini-huracan-sterrato": `${V}lamborghini-huracan-sterrato.webp`,
  "rolls-royce-cullinan-2025": `${V}rolls-royce-cullinan-2025.webp`,
  "ferrari-sf90-spider": `${V}ferrari-sf90-spider.webp`,
  "ferrari-12cilindri": `${V}ferrari-12cilindri.webp`,
  "ferrari-812-gts-novitec": `${V}ferrari-812-gts-novitec.webp`,
  "audi-r8-performance": `${R}supercar.webp`,
  "mercedes-benz-g63": `${R}line-g63.webp`,
  "range-rover-autobiography": `${R}line-range-rover.webp`,
  "bmw-760i": `${R}line-bmw-7.webp`,
  "cadillac-escalade": `${R}line-escalade.webp`,
};

/** What each car is like, in plain words. Shown on its page and used by AI assistants. */
const FEEL: Record<string, string> = {
  "bmw-330-li": "A small executive sedan with the long rear seat. Easy to park, light on fuel, and the lowest price on the whole list.",
  "audi-q8": "A five-seat coupé-shaped SUV with a big boot. A calm choice for a couple with luggage or a small family.",
  "bmw-530-li": "The long version of the 5 Series, made for people who sit in the back. Good for a week of meetings.",
  "chevrolet-tahoe-rst": "Three rows and a V8. Seven people or five people with every suitcase they own.",
  "bmw-430i": "Four seats and a folding soft roof for the price of a normal SUV. The sensible way to have the roof down.",
  "mercedes-v-class": "A van with sliding doors and seats that face each other. The easy answer for a group with bags.",
  "li-auto-l9": "A Chinese hybrid with three rows, large screens and very quiet running. Built around passengers, not the driver.",
  "gmc-yukon-denali-2026": "The dressed-up version of the big American family SUV: three rows, leather and a 6.2 litre V8.",
  "bmw-x5-40i": "The all-rounder. Five seats, a smooth six-cylinder engine and a size that still fits a mall car park.",
  "audi-a8": "Audi’s largest sedan. Quiet, understated and roomy in the back, for people who prefer not to be noticed.",
  "cadillac-escalade": "The car people picture for an airport arrival. Three rows, a V8 and room for a group with luggage.",
  "nissan-patrol-2026": "The local favourite, in its new shape with a twin-turbo V6. At home on the highway and on the way to the dunes.",
  "land-rover-defender-75th-anniversary": "The anniversary Defender in green with matching wheels. Pick it for Hatta, the desert edge and the photos.",
  "porsche-cayenne-2025": "An SUV that steers like a smaller car. Five seats, so you can share the drive without giving up the badge.",
  "mercedes-benz-s500": "The S-Class with a smooth six-cylinder engine. The back seat is the best place in it, so think about a driver.",
  "bmw-x7-m60i": "Seven seats and 530 hp. The one to take when the whole family is coming and you still want to enjoy the road.",
  "cadillac-escalade-2025": "The updated Escalade with slim upright lights and a screen across the dashboard. Three full rows.",
  "porsche-panamera-gts": "A four-door Porsche with a V8. Four adults fit, and it still feels like a sports car.",
  "range-rover-sport-p530": "The sportier, lower Range Rover with a V8. Comfortable enough for every day of a long stay.",
  "corvette-stingray": "The engine sits behind you, the roof folds away and it is a V8. The lowest-priced way here to drive something that looks like a supercar.",
  "range-rover-p530-hse": "The full-size Range Rover. High seat, soft ride and a V8 that you mostly feel rather than hear.",
  "bmw-760i": "The 7 Series with a V8. Big, silent and very comfortable in the back.",
  "zeekr-9x": "A new electric-petrol flagship SUV with almost 900 hp. A new name here, for people who like to be early.",
  "mercedes-benz-s580": "The S-Class with the V8. A step up in power from the S 500 with the same quiet cabin.",
  "mercedes-benz-g63": "The square one with the side exhausts. Five seats, a high view and a sound everyone in Dubai knows.",
  "range-rover-autobiography": "The top trim of the full-size Range Rover, with the softest seats of the range.",
  "bmw-x6-40i-m-competition": "An X5 with a sloping roof. Five seats, a tall driving position and a sharper look.",
  "porsche-911-targa-4": "A 911 with a glass rear window and a roof panel that folds away by itself. Four-wheel drive and easy to live with.",
  "bmw-m4-competition": "Four seats, a folding roof and 523 hp. A convertible you can share with friends in the back.",
  "mercedes-benz-sl-63": "A V8 roadster with a soft roof and small rear seats. Relaxed along the sea, loud when you ask.",
  "mercedes-g63-2025": "The updated G 63, same square shape with newer screens and trim. Choose it if the model year matters to you.",
  "bmw-m5-g90": "A family-size sedan with 727 hp. It looks like an office car and does not drive like one.",
  "bentley-bentayga": "A Bentley you can bring children and luggage in. Deep leather, a V8 and a high seat.",
  "range-rover-sport-sv": "The fastest Range Rover Sport, with 626 hp and a carbon bonnet option. Still five seats and a boot.",
  "maserati-mc20": "A two-seat Italian with doors that swing up. The lowest-priced car here with doors that open that way.",
  "mercedes-g800": "A G-Class rebuilt by Brabus to 800 hp. Wider, darker and louder than a G 63.",
  "audi-r8-performance": "An open two-seater with a V10 that needs no turbo. Audi no longer makes it, which is part of the appeal.",
  "tesla-cybertruck": "Flat steel panels and no engine noise. Nothing else gets this many phones pointed at it.",
  "porsche-911-turbo-s-cabriolet": "The quickest kind of 911 with a folding roof. Fast, open and still calm in traffic.",
  "brabus-g63-4x4": "A G 63 lifted high off the ground on huge wheels. You climb up into it, and you see over everything.",
  "mercedes-s63": "An S-Class with 791 hp and a plug-in hybrid V8. Comfort first, then a very fast car underneath.",
  "bentley-continental-gtc": "An open four-seat Bentley with a twelve-cylinder engine. Made for a slow evening by the sea with the roof down.",
  "rolls-royce-ghost": "Rear doors that open backwards and a cabin close to silent.",
  "mercedes-maybach-s680-long": "The longest S-Class with a V12 and reclining rear seats. Book it with a driver to get the best of it.",
  "ferrari-roma": "A front-engine Ferrari with clean lines and small rear seats. The gentlest one to learn on.",
  "lamborghini-urus-s": "A Lamborghini with five seats and a boot. The easiest one to share, and a normal car to park.",
  "porsche-911-turbo-s": "A fixed-roof 911 with 650 hp and four-wheel drive. Very fast without being difficult.",
  "lamborghini-huracan-evo-spyder": "Two seats, a V10 behind you and the roof folded away. The Lamborghini most people imagine.",
  "ferrari-f8-tributo": "A mid-engine V8 with 720 hp. The classic red Ferrari day, with the engine under glass behind you.",
  "lamborghini-urus-performante": "A lighter, lower and louder Urus. Same five seats, with a sharper feel on a mountain road.",
  "mercedes-maybach-s680-virgil-abloh": "A limited two-tone Maybach designed with Virgil Abloh. For someone who will know exactly what it is.",
  "mclaren-artura": "A hybrid McLaren with an open roof. It can roll out of the hotel quietly on electric power.",
  "ferrari-f8-spyder": "The F8 with a folding hard roof. The same 720 hp, and you hear all of it.",
  "mclaren-720s-spider": "Light, low and open, with doors that swing up. Glass behind you keeps the view clear.",
  "lamborghini-urus-se": "The plug-in hybrid Urus with 800 hp. The most powerful Urus on the list, with room for five.",
  "lamborghini-huracan-sto": "A race-style Huracán with a big rear wing and rear-wheel drive. Loud and firm, for people who love that.",
  "ferrari-roma-spider": "The Roma with a fabric roof that folds in seconds. Best for an evening on the Palm.",
  "rolls-royce-cullinan": "The Rolls-Royce SUV in its darker Black Badge trim. Room for a family and the entrance to match.",
  "ferrari-296-gts": "A hybrid V6 with 819 hp and a folding hard roof. One of the newer open Ferraris on the list.",
  "porsche-911-gt3-rs": "A track car with number plates: huge wing, no turbo, very high revs. For drivers, not passengers.",
  "lamborghini-huracan-tecnica": "The balanced Huracán. Rear-wheel drive and the same 640 hp as the STO, without the race wing.",
  "mclaren-750s-spider": "The follow-up to the 720S, lighter and sharper, with a folding roof.",
  "lamborghini-huracan-sterrato": "A Huracán raised for gravel, with extra front lights and wheel-arch guards. The one Lamborghini here that likes a dirt track.",
  "rolls-royce-cullinan-2025": "The updated Cullinan with new lights and a lit grille. Choose it when the newest shape matters.",
  "ferrari-sf90-stradale": "A plug-in hybrid with 1,000 hp and four-wheel drive. One of the fastest cars you can rent here.",
  "ferrari-sf90-spider": "The SF90 with a folding hard roof. A thousand horsepower and open sky.",
  "ferrari-12cilindri": "A new front-engine Ferrari with a V12 and no turbos. Long bonnet, two seats and a sound that is disappearing.",
  "rolls-royce-phantom-series-ii": "The largest Rolls-Royce sedan. For weddings, proposals and arrivals where the car is part of the plan.",
  "rolls-royce-spectre": "The first fully electric Rolls-Royce, with two very long doors. Completely quiet.",
  "ferrari-purosangue": "Four doors, four seats and a V12. The only Ferrari here you can take as a family.",
  "ferrari-812-gts-novitec": "An open V12 Ferrari tuned by Novitec. Rare even in Dubai, and the highest-priced Ferrari on the list.",
  "lamborghini-revuelto": "The V12 hybrid flagship with 1,015 hp and doors that go up. The highest price on the list.",
};

export interface Supercar { feel: string; slug: string; name: string; brand: string; day: number; body: Body; engine: string; hp: number; photo?: string }
export const SUPERCARS: Supercar[] = ROWS.map(([slug, name, brand, day, body, engine, hp]) => ({ slug, name, brand, day, body, engine, hp, photo: PHOTO[slug], feel: FEEL[slug] ?? "" }));
export const CAR_BY_SLUG = new Map(SUPERCARS.map((c) => [c.slug, c]));
/** Cars with their own page: the ones we can show. */
export const SHOWN = SUPERCARS.filter((c) => c.photo);

/** The maker’s real name: "American SUV" and "Other" are only shelf labels. */
export const maker = (c: Pick<Supercar, "name" | "brand">) => (/^(Land Rover|Li Auto)/.exec(c.name)?.[0] ?? (c.brand === "American SUV" || c.brand === "Other" ? c.name.split(" ")[0] : c.brand));
const of = (brand: string) => SUPERCARS.filter((c) => c.brand === brand);
const pick = (...slugs: string[]) => slugs.map((s) => CAR_BY_SLUG.get(s)!);
/** "an Audi", "a Ferrari". */
export const withA = (name: string) => `${/^[AEIO]/.test(name) ? "an" : "a"} ${name}`;

const isSuper = (c: Supercar) => c.hp >= 490 && (c.body === "Convertible" || c.body === "Coupé");
/** The cars people come for, then the rest; lowest price first in each group. */
const wanted = (c: Supercar) => isSuper(c) || /Lamborghini|Ferrari|Rolls-Royce|McLaren|Bentley/.test(c.brand);
export const SUPERCARS_FIRST = [...SHOWN.filter(wanted), ...SHOWN.filter((c) => !wanted(c))];
/** Cars matching plain words ("yellow lambo under 3500", "ferrari", "convertible for 2 days"), cheapest first. */
export function findCars(query: string, f: { maxDay?: number; body?: string } = {}): Supercar[] {
  const q = query.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\b(lambos?|lambhorghini|lamborgini|lamborghinis)\b/g, "lamborghini").replace(/\b(rolls(?: |-)?royce|rolls|rr)\b/g, "rolls-royce").replace(/\bg[ -]?(wagon|wagen|class)\b|\bg ?63\b/g, "g63").replace(/\b(cabrio|cabriolet|spider|spyder|open top|roof down)\b/g, "convertible").replace(/\b(merc|benz)\b/g, "mercedes").replace(/\bchevy\b/g, "corvette");
  const said = Number(q.match(/(?:under|below|less than|max|up to)\s*(?:aed)?\s*([\d,]+)/)?.[1]?.replace(/,/g, "")) || undefined;
  const max = f.maxDay || said;
  const body = f.body || (/convertible/.test(q) ? "Convertible" : /\bsuv\b/.test(q) ? "SUV" : /7[ -]?seat|family/.test(q) ? "7 seats" : "");
  const plain = (s: string) => s.toLowerCase().replace(/g 63/g, "g63").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const pool = SUPERCARS.filter((c) => (!max || c.day <= max) && (!body || c.body === body || (body === "SUV" && c.body === "7 seats")));
  const words = q.replace(/[^a-z0-9\s-]/g, " ").split(/\s+/).filter((w) => w.length > 1 && !/^(rent|rental|hire|car|cars|the|and|for|in|to|of|dubai|uae|cheap|cheapest|way|get|best|price|day|days|per|aed|under|below|less|than|max|up|with|luxury|supercar|supercars|sports|convertible|suv|drive|gift|him|her|me|a|an)$/.test(w) && !/^[\d,]{4,}$/.test(w));
  const scored = pool.map((c) => ({ c, n: words.reduce((n, w) => n + (plain(`${c.name} ${c.brand}`).includes(w) ? 1 : 0), 0) }));
  const top = Math.max(0, ...scored.map((x) => x.n));
  if (words.length && top) return scored.filter((x) => x.n === top).map((x) => x.c);
  return words.length && !body && !max && !/luxury|supercar|sports/.test(q) ? [] : (/supercar|sports/.test(q) ? pool.filter(isSuper) : pool.filter((c) => body || max || c.day >= 1400));
}

/* ---------- pages ---------- */

export interface CarPage {
  /** Full path: brand pages live under /car-rental, ideas under /supercars. */
  path: string;
  name: string;
  title: string;
  description: string;
  h1: string;
  /** The short answer, first thing on the page: what AI assistants quote. */
  answer: string;
  photo: string;
  cars: Supercar[];
  list: string;
  /** Extra section: a heading and ruled steps. */
  how?: [string, string[]];
  faq: [string, string][];
  /** What the form starts on. */
  surprise?: string;
  /** The form starts on "With a driver". */
  driver?: boolean;
  /** Days the form starts on. */
  days?: number;
  /** Lengths of stay in the price table, in days. */
  spans?: number[];
}

const cheapest = (cars: Supercar[]) => cars[0];
const perDay = (c: Supercar) => `${aed(c.day)} a day before VAT (${aed(rentTotal(c, 1))} with VAT)`;
const priced = (cars: Supercar[]) => cars.map((c) => `${c.name} ${aed(c.day)}`).join(", ");

export const COMMON_FAQ: [string, string][] = [
  ["Do I pay a deposit?", "The partner lists these cars with no deposit. Your quote confirms it in writing before you pay anything."],
  ["What do I need to drive one?", "Residents need a UAE driving licence and Emirates ID. Visitors need a passport, their home licence and, for many countries, an International Driving Permit. The partner lists help with the permit as free. For supercars many companies ask for a driver aged 25 or over, so tell us your age and we check the car you want."],
  ["Is it cheaper for a week or a month?", "Yes. The list price drops 10% from 4 days, 20% from 7 days and 30% from 30 days. The total in the booking form already takes it off."],
  ["What does the price include?", "The day rate for the car and 5% VAT are in the total you see. The daily kilometres, the insurance and what you pay if something happens are written in your quote. Fuel and road tolls are extra."],
  ["Can the car come to my hotel?", "Yes. Add your hotel, home or airport when you book and we arrange the handover there."],
  ["Can I have a driver?", "Yes. Choose \"With a driver\" and tell us the route. We quote the whole trip, because the day rates here are for driving yourself."],
];

const brandPage = (brand: string, slug: string, x: Pick<CarPage, "title" | "h1" | "photo"> & { answer?: string; faq?: [string, string][] }): CarPage => {
  const cars = of(brand);
  const low = cheapest(cars);
  return {
    path: `/car-rental/${slug}`,
    name: `${brand} rental in Dubai`,
    title: x.title,
    description: `${brand} rental in Dubai from ${aed(low.day)} a day for the ${low.name}. See the day rate for ${cars.length} cars, get your total at once and book it to your hotel.`,
    h1: x.h1,
    answer: `${x.answer ? `${x.answer} ` : ""}The lowest ${brand} price on our list is the ${low.name} at ${perDay(low)}. The highest is the ${cars[cars.length - 1].name} at ${aed(cars[cars.length - 1].day)}.`,
    photo: x.photo,
    cars,
    list: `${brand} day rates`,
    faq: [
      [`How much does it cost to rent ${withA(brand)} in Dubai?`, `On our list, per day before 5% VAT: ${priced(cars)}.`],
      ...(x.faq ?? []),
      ...COMMON_FAQ,
    ],
  };
};

export const BRAND_PAGES: CarPage[] = [
  brandPage("Lamborghini", "lamborghini-rental-dubai", { title: "Lamborghini rental Dubai: Urus, Huracán and Revuelto day rates", h1: "Rent a Lamborghini in Dubai", photo: `${V}lamborghini-huracan-evo-spyder.webp`, faq: [["Which Lamborghini should I choose?", "Urus if you are more than two people or have luggage. Huracán EVO Spyder for the roof down along the sea. Huracán STO for the loudest, most track-like drive. Revuelto if you want the newest V12."]] }),
  brandPage("Ferrari", "ferrari-rental-dubai", { title: "Ferrari rental Dubai: Roma, F8, 296, SF90 and Purosangue day rates", h1: "Rent a Ferrari in Dubai", photo: `${V}ferrari-f8-tributo.webp`, faq: [["Which Ferrari is easiest to drive?", "The Roma. It is the calmest on normal roads and the lowest priced on our list. The Purosangue has four doors and room for four."]] }),
  brandPage("Rolls-Royce", "rolls-royce-rental-dubai", { title: "Rolls-Royce rental Dubai: Ghost, Cullinan, Phantom and Spectre", h1: "Rent a Rolls-Royce in Dubai", photo: `${V}rolls-royce-cullinan.webp`, faq: [["Can I book a Rolls-Royce with a driver?", "Yes, and most people do for weddings, airport arrivals and evenings out. Tell us the date, route and hours and we quote the whole trip."]] }),
  brandPage("McLaren", "mclaren-rental-dubai", { title: "McLaren rental Dubai: Artura, 720S and 750S Spider day rates", h1: "Rent a McLaren in Dubai", photo: `${V}mclaren-720s-spider.webp` }),
  brandPage("Porsche", "porsche-rental-dubai", { title: "Porsche rental Dubai: 911, GT3 RS, Panamera and Cayenne day rates", h1: "Rent a Porsche in Dubai", photo: `${V}porsche-911-turbo-s.webp` }),
  brandPage("Bentley", "bentley-rental-dubai", { title: "Bentley rental Dubai: Bentayga and Continental GTC day rates", h1: "Rent a Bentley in Dubai", photo: `${V}bentley-continental-gtc.webp` }),
  brandPage("Mercedes", "g-class-rental-dubai", { title: "G-Class rental Dubai: G 63, Brabus, S-Class and Maybach day rates", h1: "Rent a G 63 or Maybach in Dubai", photo: `${R}line-g63.webp`, answer: `A Mercedes-AMG G 63 is ${perDay(CAR_BY_SLUG.get("mercedes-benz-g63")!)}.` }),
  brandPage("Range Rover", "range-rover-rental-dubai", { title: "Range Rover rental Dubai: Sport, Autobiography and SV day rates", h1: "Rent a Range Rover in Dubai", photo: `${R}line-range-rover.webp` }),
];
export const BRAND_PAGE = new Map(BRAND_PAGES.map((p) => [p.path.split("/").pop()!, p]));

const lambo = cheapest(of("Lamborghini"));
const ferrari = cheapest(of("Ferrari"));
const vette = CAR_BY_SLUG.get("corvette-stingray")!;
const SUPER = SUPERCARS.filter(isSuper);
const rolls = cheapest(of("Rolls-Royce"));
const open = SUPERCARS.filter((c) => c.body === "Convertible");
const seven = SUPERCARS.filter((c) => c.body === "7 seats");
const LESS = "Ways to pay less";

export const IDEA_PAGES: CarPage[] = [
  {
    path: "/supercars/cheapest-supercar-rental-dubai",
    name: "Cheapest supercars to rent in Dubai",
    title: "Cheapest supercar to rent in Dubai: every price, lowest first",
    description: `The cheapest supercar on our Dubai list is the ${vette.name} at ${aed(vette.day)} a day. Compare Lamborghini, Ferrari, McLaren and Porsche prices, lowest first.`,
    h1: "The cheapest way into a supercar in Dubai",
    answer: `The lowest priced supercar on our list is the ${vette.name} at ${perDay(vette)}: a mid-engine V8 with an open roof. The lowest Lamborghini is ${aed(lambo.day)} and the lowest Ferrari is ${aed(ferrari.day)}.`,
    photo: `${V}corvette-c8-convertible.webp`,
    cars: SUPER,
    list: "Supercars, lowest price first",
    how: [LESS, ["Take one full day, not two evenings. You pay per day, so start in the morning.", "Pick a weekday outside the holidays if your dates can move.", "Look one model down. A Corvette costs less than half a Ferrari and still turns heads.", "Staying longer? The day rate drops 10% from 4 days, 20% from 7 days and 30% from 30 days. Your total shows it.", "Compare the total, not the headline: check VAT, deposit, kilometres and delivery on every offer you get."]],
    faq: [
      ["What is the cheapest supercar to rent in Dubai?", `On our list it is the ${vette.name} at ${aed(vette.day)} a day before VAT. Next is the ${CAR_BY_SLUG.get("porsche-911-targa-4")!.name} at ${aed(CAR_BY_SLUG.get("porsche-911-targa-4")!.day)} for a sports car, then the ${CAR_BY_SLUG.get("maserati-mc20")!.name} at ${aed(CAR_BY_SLUG.get("maserati-mc20")!.day)}.`],
      ...COMMON_FAQ,
    ],
  },
  {
    path: "/supercars/cheapest-lamborghini-dubai",
    name: "Cheapest way to drive a Lamborghini",
    title: "Cheapest way to rent a Lamborghini in Dubai: price per day",
    description: `The lowest Lamborghini on our Dubai list is the ${lambo.name} at ${aed(lambo.day)} a day, ${aed(rentTotal(lambo, 1))} with VAT. See every model and how to pay less.`,
    h1: "The cheapest way to drive a Lamborghini in Dubai",
    answer: `Rent the ${lambo.name} for one day: ${perDay(lambo)} on our list. It seats five, so four friends sharing pay about ${aed(rentTotal(lambo, 1) / 4)} each. The Huracán EVO Spyder costs only ${aed(of("Lamborghini")[1].day - lambo.day)} more a day.`,
    photo: `${V}lamborghini-urus.webp`,
    cars: of("Lamborghini"),
    list: "Every Lamborghini, lowest price first",
    how: [LESS, ["Share the Urus. One car, five seats, one price.", "Rent for one full day and collect in the morning.", "Choose a weekday outside the New Year holiday if you can.", "Take it for 4 days and the day rate drops 10%. From 7 days it drops 20%.", "Check the total with VAT, the deposit and the daily kilometres before you compare two offers."]],
    faq: [
      ["How much is a Lamborghini per day in Dubai?", `On our list, before 5% VAT: ${priced(of("Lamborghini"))}. Prices elsewhere vary with the model year, season and what is included.`],
      ["Is the Urus or the Huracán cheaper?", `The Urus S, by ${aed(of("Lamborghini")[1].day - lambo.day)} a day on our list. It also carries five people. The Huracán carries two.`],
      ...COMMON_FAQ,
    ],
  },
  {
    path: "/supercars/cheapest-ferrari-dubai",
    name: "Cheapest way to drive a Ferrari",
    title: "Cheapest Ferrari to rent in Dubai: price per day",
    description: `The lowest Ferrari on our Dubai list is the ${ferrari.name} at ${aed(ferrari.day)} a day, ${aed(rentTotal(ferrari, 1))} with VAT. Compare F8, 296, SF90 and Purosangue.`,
    h1: "The cheapest way to drive a Ferrari in Dubai",
    answer: `Rent the ${ferrari.name} for one day: ${perDay(ferrari)} on our list. For ${aed(CAR_BY_SLUG.get("ferrari-f8-tributo")!.day - ferrari.day)} more you get the 720 hp F8 Tributo.`,
    photo: `${V}ferrari-roma.webp`,
    cars: of("Ferrari"),
    list: "Every Ferrari, lowest price first",
    how: [LESS, ["Start with the Roma. It is the lowest priced and the easiest to live with for a day.", "Want the roof down? Compare the F8 Spider before the Roma Spider: it costs less.", "Rent for one full day and collect in the morning.", "Take it for 4 days and the day rate drops 10%. From 7 days it drops 20%."]],
    faq: [["How much is a Ferrari per day in Dubai?", `On our list, before 5% VAT: ${priced(of("Ferrari"))}.`], ...COMMON_FAQ],
  },
  {
    path: "/supercars/new-year",
    name: "Supercars for New Year in Dubai",
    title: "Rent a supercar for New Year in Dubai: Lamborghini, Ferrari, Rolls-Royce",
    description: "Start the year in a Lamborghini, Ferrari or Rolls-Royce in Dubai. See day rates, get your total at once and have the car brought to your hotel.",
    h1: "Start the year in a supercar",
    answer: `Rent a supercar in Dubai for New Year from ${aed(vette.day)} a day for a Corvette, ${aed(lambo.day)} for a Lamborghini or ${aed(ferrari.day)} for a Ferrari, before VAT. These are the normal list prices. Holiday dates are confirmed one by one, so book early.`,
    photo: `${V}new-year.webp`,
    cars: pick("corvette-stingray", "rolls-royce-ghost", "ferrari-roma", "lamborghini-urus-s", "lamborghini-huracan-evo-spyder", "rolls-royce-cullinan", "ferrari-sf90-stradale", "lamborghini-revuelto"),
    list: "Cars for the holiday",
    how: ["Plan it well", ["Take the car on 1 or 2 January. The roads near the fireworks close and fill up on the night itself.", "For 31 December, choose a driver. You are dropped off and collected, with nowhere to park.", "Best drives: Jumeirah to the Palm early in the day, Jebel Jais for the bends, Al Qudra for the sunset.", "Give two choices of car. Popular ones go first."]],
    faq: [
      ["Is a supercar more expensive at New Year in Dubai?", "It can be. The prices here are the normal day rates. We check the car for your date and send the final quote before you pay."],
      ["Can I have a Rolls-Royce with a driver on New Year’s Eve?", "Yes. Choose \"With a driver\", add your pick-up and we quote the evening."],
      ...COMMON_FAQ,
    ],
  },
  {
    path: "/supercars/gift-for-him",
    name: "A supercar day as a gift for him",
    title: "Gift for him in Dubai: a day in a Lamborghini, Ferrari or Porsche",
    description: `Give him a day in a supercar in Dubai, from ${aed(vette.day)}. Pick the car, see the total, and we keep it a surprise until the keys are in his hand.`,
    h1: "Give him the keys for a day",
    answer: `A supercar day in Dubai starts at ${aed(rentTotal(vette, 1))} with VAT for a ${vette.name} and ${aed(rentTotal(lambo, 1))} for a Lamborghini. You book and pay, we bring the car to him, and we only ever contact you.`,
    photo: `${V}gift-corvette.webp`,
    cars: pick("corvette-stingray", "maserati-mc20", "ferrari-f8-tributo", "porsche-911-turbo-s", "lamborghini-huracan-sto", "porsche-911-gt3-rs"),
    list: "Cars to give",
    surprise: "Birthday",
    how: ["How the surprise works", ["Choose the car and the day. Leave the surprise box ticked.", "We message you only, never him.", "Send us a photo of his driving licence before the day, so handover is quick.", "The car arrives at the place and time you choose. Add a card or ribbon in the notes."]],
    faq: [["Does he need to know in advance?", "The driver’s licence must be checked before he drives, so someone needs to send us a photo of it. If you cannot get one, book the car with a driver instead."], ...COMMON_FAQ],
  },
  {
    path: "/supercars/gift-for-her",
    name: "A supercar day as a gift for her",
    title: "Gift for her in Dubai: a day in a Ferrari, Bentley or Lamborghini",
    description: "Give her a day in a Bentley convertible, Ferrari or Lamborghini in Dubai. See the total at once, and we keep it a surprise until the car arrives.",
    h1: "Give her a day she will talk about",
    answer: `A day in a Bentley Continental GTC is ${aed(rentTotal(CAR_BY_SLUG.get("bentley-continental-gtc")!, 1))} with VAT, and a Ferrari Roma is ${aed(rentTotal(ferrari, 1))}. She can drive it, or you can book a driver and share the back seat of a Rolls-Royce. We only ever contact you.`,
    photo: `${V}gift-flowers.webp`,
    cars: pick("corvette-stingray", "bentley-continental-gtc", "rolls-royce-ghost", "ferrari-roma", "lamborghini-urus-s", "lamborghini-huracan-evo-spyder"),
    list: "Cars to give",
    surprise: "Birthday",
    how: ["How the surprise works", ["Choose the car and the day. Leave the surprise box ticked.", "We message you only, never her.", "Say if you want flowers, a card or a ribbon and we quote it with the car.", "If she is driving, send us a photo of her licence before the day. If not, choose a driver."]],
    faq: [["Can you add flowers?", "Tell us in the notes. We price them with the car, and you approve the total first."], ...COMMON_FAQ],
  },
  {
    path: "/supercars/surprise-ride",
    name: "Surprise ride for a birthday, proposal or anniversary",
    title: "Surprise car for a birthday, proposal or anniversary in Dubai",
    description: "A Rolls-Royce, Maybach or supercar waiting outside for a birthday, proposal or anniversary in Dubai. With a driver or to drive yourself. We contact only you.",
    h1: "The car is waiting outside. They have no idea.",
    answer: `Book a Rolls-Royce or Maybach with a driver for the evening, or a supercar to drive yourself from ${aed(vette.day)} a day. Tell us the place, the time and the plan. We contact only you.`,
    photo: `${V}surprise-arrival.webp`,
    cars: pick("corvette-stingray", "bentley-continental-gtc", "rolls-royce-ghost", "mercedes-maybach-s680-long", "rolls-royce-cullinan", "rolls-royce-phantom-series-ii"),
    list: "Cars that make an entrance",
    surprise: "Proposal",
    how: ["A plan that works", ["Pick a time 30 minutes later than you think you need.", "Tell the driver where to wait, so the car is out of sight until you message.", "Add the stops: dinner, a view, then home.", "Book something for afterwards. A driver means nobody has to park."]],
    faq: [["Which car suits a proposal?", "A Rolls-Royce Ghost or Phantom with a driver. You both sit in the back and nobody thinks about parking."], ...COMMON_FAQ],
  },
  {
    path: "/supercars/cheapest-rolls-royce-dubai",
    name: "Cheapest way to ride in a Rolls-Royce",
    title: "Cheapest Rolls-Royce to rent in Dubai: price per day",
    description: `The lowest Rolls-Royce on our Dubai list is the ${rolls.name} at ${aed(rolls.day)} a day, ${aed(rentTotal(rolls, 1))} with VAT. Compare Cullinan, Phantom and Spectre.`,
    h1: "The cheapest way into a Rolls-Royce in Dubai",
    answer: `Rent the ${rolls.name} for one day: ${perDay(rolls)} on our list. Only need it for one evening? Ask for it with a driver and we quote just your trip.`,
    photo: `${V}gift-rolls-royce.webp`,
    cars: of("Rolls-Royce"),
    list: "Every Rolls-Royce, lowest price first",
    how: [LESS, ["Start with the Ghost. It is the lowest priced and has the same quiet cabin.", "Need it for a few hours? Ask for a driver and give us the route, so you are quoted for the trip and not the day.", "Take it for 4 days and the day rate drops 10%. From 7 days it drops 20%.", "Choose the older Cullinan over the 2025 one and save AED 1,900 a day."]],
    faq: [["How much is a Rolls-Royce per day in Dubai?", `On our list, before 5% VAT: ${priced(of("Rolls-Royce"))}.`], ["Can I book a Rolls-Royce for a wedding?", "Yes. Choose \"With a driver\", add the date, the venue and the stops, and we quote the whole plan."], ...COMMON_FAQ],
  },
  {
    path: "/supercars/vip-chauffeur-dubai",
    name: "VIP car with a chauffeur",
    title: "VIP chauffeur in Dubai: Rolls-Royce, Maybach, S-Class or Escalade",
    description: "A Rolls-Royce, Maybach, S-Class or Escalade with a chauffeur in Dubai for arrivals, events and evenings out. Send the route and hours, and get one price for the trip.",
    h1: "The back seat is yours tonight",
    answer: "Choose a Rolls-Royce, Maybach, S-Class or Escalade and we send it with a chauffeur. Tell us the date, the stops and the hours. You get one price for the whole trip before you pay. The day rates on this page are for driving yourself, so use them only to compare cars.",
    photo: `${V}mercedes-maybach-s680.webp`,
    cars: pick("mercedes-v-class", "mercedes-benz-s500", "cadillac-escalade-2025", "mercedes-benz-s580", "rolls-royce-ghost", "mercedes-maybach-s680-long", "rolls-royce-cullinan", "rolls-royce-phantom-series-ii"),
    list: "Self-drive day rates, to compare",
    driver: true,
    how: ["What to send us", ["Date, pick-up time and place. Add the flight number for an arrival.", "Every stop, in order, and when you want to be home.", "How many people and bags.", "Your budget, if you have one. We suggest the best car that fits it."]],
    faq: [["Which car is best for a group?", "The V-Class for comfort with bags, or the Escalade for the entrance. For more than seven people we plan two cars together."], ["Can the same car stay with us all evening?", "Yes. Give us the hours and the chauffeur waits between stops."], ...COMMON_FAQ.filter(([q]) => !/drive one|week or a month|driver/.test(q))],
  },
  {
    path: "/supercars/convertible-rental-dubai",
    name: "Convertibles, roof down in Dubai",
    title: "Convertible rental Dubai: every open car with its price per day",
    description: `Rent a convertible in Dubai from ${aed(open[0].day)} a day. Compare ${open.length} open cars, from a BMW 4 Series to a Ferrari and Lamborghini, lowest price first.`,
    h1: "Roof down in Dubai",
    answer: `The lowest priced convertible on our list is the ${open[0].name} at ${perDay(open[0])}. With four seats: BMW 430i, BMW M4 and Bentley Continental GTC. For a supercar with the roof down, the ${vette.name} is ${aed(vette.day)} a day.`,
    photo: `${V}bmw-430i.webp`,
    cars: open,
    list: "Every convertible, lowest price first",
    how: ["Pick the right one", ["More than two people? Look at the BMW 430i, BMW M4 or Bentley. Most open supercars seat two.", "December to March is the best weather for it, day and night.", "Bring a cap and leave the suitcases at the hotel. Boots are small with the roof folded.", "Go early or go at sunset. Midday sun is strong even in winter."]],
    faq: [["When is the best time to rent a convertible in Dubai?", "From about November to March, when days are warm and evenings are cool. In summer, plan for after sunset."], ...COMMON_FAQ],
  },
  {
    path: "/supercars/luxury-7-seater-dubai",
    name: "Luxury cars for seven",
    title: "Luxury 7-seater rental Dubai: Escalade, X7, Yukon and Tahoe prices",
    description: `Luxury seven-seat cars to rent in Dubai from ${aed(seven[0].day)} a day. Compare Cadillac Escalade, BMW X7, GMC Yukon Denali and more, with the total for your stay.`,
    h1: "One luxury car for the whole family",
    answer: `The lowest priced luxury seven-seater on our list is the ${seven[0].name} at ${perDay(seven[0])}. The Cadillac Escalade is ${aed(CAR_BY_SLUG.get("cadillac-escalade")!.day)} and the BMW X7 M60i is ${aed(CAR_BY_SLUG.get("bmw-x7-m60i")!.day)}. A week costs 20% less per day.`,
    photo: `${V}cadillac-escalade-2025.webp`,
    cars: seven,
    list: "Seven seats, lowest price first",
    how: ["Before you choose", ["Seven people and seven suitcases do not fit in one car. Ask us about a V-Class or a second car for the airport.", "Tell us the ages of the children, so the right seats are ready.", "Staying a week? The day rate drops 20% from 7 days.", "Would you rather not drive? Choose a driver and we quote the trips you need."]],
    faq: [["Can you provide child seats?", "Tell us the ages in the notes when you book. We confirm the seats and any cost in your quote."], ...COMMON_FAQ],
  },
  {
    path: "/supercars/monthly-luxury-car-rental-dubai",
    name: "Luxury cars by the week or month",
    title: "Monthly luxury car rental Dubai: 30% off the day rate",
    description: `Rent a luxury car in Dubai by the week or month. 20% off from 7 days, 30% off for 30. A Mercedes S 500 for 30 days is ${aed(rentTotal(CAR_BY_SLUG.get("mercedes-benz-s500")!, 30))} with VAT.`,
    h1: "Keep it for the month",
    answer: `For 30 days the list price drops 30%. That makes a BMW 330Li ${aed(rentTotal(CAR_BY_SLUG.get("bmw-330-li")!, 30))}, a Mercedes S 500 ${aed(rentTotal(CAR_BY_SLUG.get("mercedes-benz-s500")!, 30))} and a G 63 ${aed(rentTotal(CAR_BY_SLUG.get("mercedes-benz-g63")!, 30))}, all with VAT. From 7 days it drops 20%, and from 4 days 10%.`,
    photo: `${V}mercedes-benz-s500.webp`,
    cars: pick("bmw-330-li", "audi-q8", "bmw-530-li", "bmw-x5-40i", "audi-a8", "cadillac-escalade", "nissan-patrol-2026", "porsche-cayenne-2025", "mercedes-benz-s500", "range-rover-sport-p530", "mercedes-benz-g63", "lamborghini-urus-s"),
    list: "What a long stay costs",
    days: 30,
    spans: [1, 7, 30],
    how: [LESS, ["Count the days. A full 30 days costs less than 27, because the discount goes from 20% to 30%.", "Put the full stay in one booking. Two short ones do not get the discount.", "Ask about the kilometres for the month. It matters more than the day rate if you drive to Abu Dhabi often.", "Moving here? We can plan your room or studio and your car together."]],
    faq: [["Should I take four weeks or a full month?", `Take the 30 days. On our list a G 63 is ${aed(rentTotal(CAR_BY_SLUG.get("mercedes-benz-g63")!, 28))} for 28 days and ${aed(rentTotal(CAR_BY_SLUG.get("mercedes-benz-g63")!, 30))} for 30, with VAT.`], ...COMMON_FAQ],
  },
];

/** Where to take it, by the kind of car. */
const WHERE: Record<"super" | "open" | "calm" | "suv", [string, string[]]> = {
  super: ["A good day in it", ["Collect it in the morning and learn the car on Jumeirah Beach Road while it is quiet.", "Drive out to Al Qudra for open road and desert on both sides.", "For bends, go to Jebel Jais in Ras Al Khaimah and leave early.", "Come back along the Palm at sunset for the photos."]],
  open: ["A good day in it", ["Roof down along Jumeirah Beach Road before ten in the morning.", "Lunch on the Palm, with the car where you can see it.", "Al Qudra an hour before sunset.", "Finish in Downtown after dark."]],
  calm: ["Ways to use it", ["Airport arrival: give us the flight number and we plan the handover around it.", "Dinner and a show: take a driver, and nobody thinks about parking.", "A day of meetings between DIFC, Business Bay and the Marina.", "A wedding or an anniversary, with the stops written into your booking."]],
  suv: ["Ways to use it", ["Bring everyone: malls, the beach and dinner in one car.", "Hatta for the dam and the mountains, there and back in a day.", "Abu Dhabi for the Grand Mosque and Yas Island.", "Hotel to airport on the last day, with room for the bags."]],
};
export const carTitle = (c: Supercar) => `${c.name} rental Dubai: ${aed(c.day)} a day`;
/** One page per car we can show. */
export function carPage(c: Supercar): CarPage {
  const brand = c.brand === "Other" ? [c] : of(c.brand);
  const i = brand.indexOf(c);
  const down = brand[i - 1];
  const up = brand[i + 1];
  const near = SHOWN.filter((x) => x !== c).sort((a, b) => Math.abs(a.day - c.day) - Math.abs(b.day - c.day)).slice(0, 4).sort((a, b) => a.day - b.day);
  return {
    path: `/supercars/${c.slug}`,
    name: c.name,
    title: carTitle(c),
    description: `Rent ${withA(c.name)} in Dubai for ${aed(c.day)} a day, ${aed(rentTotal(c, 1))} with VAT. ${c.engine}, ${c.hp} hp. Get your total at once and book it to your hotel.`,
    h1: `Rent ${withA(c.name)} in Dubai`,
    answer: `${withA(c.name).replace(/^a/, "A")} is ${perDay(c)}. ${c.feel} It is ${c.body === "7 seats" ? "a seven-seat car" : c.body === "SUV" ? "an SUV" : `a ${c.body.toLowerCase()}`} with ${/^Electric/.test(c.engine) ? "electric drive" : `a ${c.engine}`} and ${c.hp} hp.${down ? ` The ${down.name} costs less, at ${aed(down.day)}.` : c.brand === "Other" ? "" : ` It is the lowest priced ${c.brand} on our list.`}`,
    photo: c.photo!,
    cars: [c, ...near],
    list: "Compare with similar prices",
    how: WHERE[c.hp >= 490 && (c.body === "Convertible" || c.body === "Coupé") ? "super" : c.body === "Convertible" ? "open" : c.brand === "Rolls-Royce" || c.body === "Sedan" || c.body === "Van" ? "calm" : "suv"],
    faq: [
      [`How much is ${withA(c.name)} for a weekend in Dubai?`, `Two days are ${aed(rentTotal(c, 2))} and three days ${aed(rentTotal(c, 3))}, with VAT, at the list price. A full week is ${aed(rentTotal(c, 7))}, with 20% off.`],
      ...(up ? [[`What is the next ${c.brand} up?`, `The ${up.name}, at ${aed(up.day)} a day before VAT.`] as [string, string]] : []),
      ...COMMON_FAQ,
    ],
  };
}
export const IDEA_PAGE = new Map(IDEA_PAGES.map((p) => [p.path.split("/").pop()!, p]));
