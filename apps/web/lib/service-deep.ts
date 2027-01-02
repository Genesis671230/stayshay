/**
 * The longer part of the service pages that can earn the most: what it costs in the market, how to choose, what to
 * check, what comes next. Kept apart from services.ts, which goes to the browser with the menu. Drafted 2 Jan 2027.
 * Market figures are other people's published ranges with the source named. They are never Stayshay's price.
 */
export interface ServiceDeep {
  title: string;
  description: string;
  steps: string[];
  cost?: { title: string; rows: [string, string, string?][]; source: string; url: string };
  /** Our own starting prices, agreed with the moving and cleaning partner on 2 Jan 2027. AED, before VAT. */
  ours?: [what: string, price: string][];
  choose: { title: string; rows: [string, string][] };
  check: { title: string; items: string[] };
  links: [string, string][];
}

const PF_VILLA = { source: "Property Finder, villa renovation guide", url: "https://www.propertyfinder.ae/blog/villa-renovation-dubai/" };
const PF_BATH = { source: "Property Finder, bathroom renovation guide", url: "https://www.propertyfinder.ae/blog/bathroom-renovation-dubai/" };
const MOVE_GUIDE = { source: "Real Estate Club Dubai, local moving costs 2026", url: "https://realestateclubdubai.com/blog/property-management/local-moving-costs-dubai-2026-movers-packers-prices" };
const CLEAN_GUIDE = { source: "ServiceMarket, cleaning cost guide (before VAT)", url: "https://servicemarket.com/en/blog/?p=27389" };
const PICKUP_GUIDE = { source: "Pickup Rental Emirates, 2026 rates", url: "https://pickuprentalemirates.ae/pickup-rental-cost-per-hour-in-dubai/" };
const EMIRATE_GUIDE = { source: "SAMA Movers, Dubai to Abu Dhabi guide 2026", url: "https://samadubaimovers.pages.dev/blog/moving-dubai-to-abu-dhabi-guide" };
const OFFICE_GUIDE = { source: "SAMA Movers, office relocation guide", url: "https://samadubaimovers.pages.dev/blog/office-relocation-dubai-guide" };
const PROJECT_STEPS = ["Send photos, sizes and what bothers you today.", "We visit, measure and agree what stays and what goes.", "You get one written quote with the materials, the payment stages and the dates.", "Work starts after you and the building say yes."];

export const SERVICE_DEEP: Record<string, ServiceDeep> = {
  "villa-renovation": {
    title: "Villa renovation in Dubai: cost, time and how to plan it",
    description: "What a villa renovation costs in Dubai by villa type, how long it takes and what to decide first. Send photos and get one written quote.",
    steps: PROJECT_STEPS,
    cost: { title: "What villas cost to renovate in Dubai", rows: [["3-bedroom townhouse: interior, kitchen, bathrooms", "AED 250,000 to 400,000", "60 to 90 days"], ["4-bedroom villa: interior and garden", "AED 600,000 to 850,000", "90 to 120 days"], ["5-bedroom older villa: full upgrade", "AED 900,000 to 1,400,000", "120 to 150 days"], ["Luxury villa: structure and premium materials", "AED 1,500,000 to 3,500,000 and up", "150 to 210 days"]], ...PF_VILLA },
    choose: { title: "Where to start", rows: [["You live in the villa", "Work floor by floor. Keep one bathroom and a small kitchen working until the last stage."], ["You just bought it", "Do pipes, wiring, AC and waterproofing before you move in. They are hidden later and hard to reach."], ["You want to rent it out", "Kitchen, bathrooms, paint and light change what a tenant sees first. Leave walls where they are."], ["You want to sell it", "Fix what a buyer's inspector writes down. Ask an agent before you spend on taste."]] },
    check: { title: "Read this in every quote", items: ["The brand or the allowance for tiles, taps, kitchen and AC, not only the word premium", "Who removes the waste and who repairs what gets damaged", "Payments tied to finished stages, not to dates", "What happens to the price when a wall is opened and something is wrong", "Keep 10 to 15% of your budget aside for what nobody can see yet"] },
    links: [["Our villa projects", "/work"], ["Bathroom renovation", "/services/bathroom-renovation"], ["Kitchen renovation", "/services/kitchen-renovation"], ["Interior design", "/services/interior-design"], ["Find a tenant after", "/landlords"]],
  },
  "bathroom-renovation": {
    title: "Bathroom renovation in Dubai: cost and what to check",
    description: "What a bathroom renovation costs in Dubai by size, what makes it more expensive and what to check first. Send photos and get one written quote.",
    steps: PROJECT_STEPS,
    cost: { title: "What bathrooms cost to renovate in Dubai", rows: [["Small, 4 to 6 sqm: simple upgrade", "AED 8,000 to 20,000"], ["Medium, 6 to 10 sqm", "AED 20,000 to 35,000"], ["Large, over 10 sqm", "AED 35,000 to 70,000 and up"]], ...PF_BATH },
    choose: { title: "How much should you change?", rows: [["Refresh", "New taps, mirror, lights, silicone and paint. The tiles and pipes stay."], ["New surfaces", "New tiles, toilet, basin and shower in the same places. The best value when the layout works."], ["New layout", "The shower or toilet moves. Pipes and the floor open, so it costs more and takes longer."]] },
    check: { title: "Before the first tile comes off", items: ["Ask for a water test of the floor before it is tiled, and be there to see it", "Check where the water of the flat closes", "Agree which days and hours the building allows noise", "Order tiles and taps before the old ones are removed", "Plan where you will shower that week"] },
    links: [["Kitchen renovation", "/services/kitchen-renovation"], ["Villa renovation", "/services/villa-renovation"], ["Plumber", "/services/plumbing"], ["Projects by our team", "/work"]],
  },
  "kitchen-renovation": {
    title: "Kitchen renovation in Dubai: cost and what to choose",
    description: "What a kitchen renovation costs in Dubai, where the money goes and what to keep. Send photos and sizes and get one written quote.",
    steps: PROJECT_STEPS,
    cost: { title: "What kitchens cost to renovate in Dubai", rows: [["Basic upgrade", "From AED 25,000"], ["Typical full kitchen", "AED 50,000 to 120,000"]], source: "Property Finder, home renovation and villa guides", url: "https://www.propertyfinder.ae/blog/home-renovation-dubai/" },
    choose: { title: "Three ways to get a new kitchen", rows: [["New fronts and handles", "The cabinets are strong but look old. The fastest change, with the least dust."], ["New kitchen, same layout", "New cabinets, top and appliances. Water, gas and sockets stay where they are."], ["Open kitchen", "A wall goes or moves. Ask first whether the wall carries the building."]] },
    check: { title: "Decide these first", items: ["Measure the appliances before the cabinets are drawn", "Count the sockets you use on a normal morning", "Ask what the cabinet is made of inside, near the sink", "See a sample of the top with oil and lemon on it", "Plan where you will cook until it is finished"] },
    links: [["Bathroom renovation", "/services/bathroom-renovation"], ["Villa renovation", "/services/villa-renovation"], ["Electrician", "/services/electrical"], ["Projects by our team", "/work"]],
  },
  movers: {
    title: "Movers and packers in Dubai: prices and how to book",
    description: "Movers and packers in Dubai for a room, flat or villa. See market prices by home size, what changes them, and get one quote on WhatsApp.",
    steps: ["Send both addresses, the floors and a short video of each room.", "We plan the truck, the helpers and the packing, and send one price.", "You book the lift and the permit with both buildings.", "On the day we pack, load, drive, unload and build the beds first."],
    cost: { title: "What movers cost inside Dubai", rows: [["Studio", "AED 750 to 1,200"], ["1-bedroom apartment", "AED 1,000 to 1,600"], ["2-bedroom apartment", "AED 1,800 to 2,800"], ["3-bedroom apartment or townhouse", "AED 3,000 to 4,500"], ["3-bedroom villa", "AED 4,000 to 5,000"]], ...MOVE_GUIDE },
    ours: [["Studio", "AED 900"], ["1-bedroom flat", "AED 1,250"], ["2-bedroom flat", "AED 2,100"], ["3-bedroom flat", "AED 3,500"], ["3-bedroom villa", "AED 4,400"]],
    choose: { title: "What do you need?", rows: [["A few bags and a mattress", "A car or a small van. Do not pay for a crew."], ["One large item", "A pickup with a driver, and a helper if there are stairs."], ["A studio or a 1-bedroom", "A truck and a small crew. Pack clothes and books yourself to save money."], ["A family home", "Full packing the day before, so nobody is wrapping plates at midnight."]] },
    check: { title: "Before you accept any mover's price", items: ["It is written, and it says what is included", "They saw the home, on video or in person", "Floors, lift and parking distance are in the quote", "Taking apart and building furniture is included or priced", "You know what happens if something breaks"] },
    links: [["Pickup with driver", "/services/pickup-truck-dubai"], ["Move one room", "/services/room-moving"], ["To another emirate", "/services/movers-between-emirates"], ["Move-out cleaning and paint", "/services/move-out-package"], ["Find your next home", "/search"]],
  },
  "pickup-truck-dubai": {
    title: "Pickup truck for rent in Dubai with driver: 1 ton or 3 ton",
    description: "Rent a 1 ton or 3 ton pickup with a driver in Dubai for furniture, a shop collection or a small move. Send a photo and get the price first.",
    steps: ["Send a photo of the item and both locations.", "We tell you which pickup fits and the price.", "The driver messages you on the way.", "Check the item before it is loaded, and again at your door."],
    cost: { title: "What a pickup with driver costs in Dubai", rows: [["1 ton, one short trip", "AED 120 to 180"], ["3 ton, one short trip", "AED 220 to 300"], ["1 ton, by the hour", "AED 70 to 80"], ["3 ton, by the hour", "AED 120 to 140"], ["1 ton, full day", "AED 450 to 500"], ["3 ton, full day", "AED 720 to 800"], ["One helper to carry", "AED 30 to 50 an hour"]], ...PICKUP_GUIDE },
    ours: [["1 ton, one short trip", "AED 150"], ["3 ton, one short trip", "AED 250"], ["1 ton, per hour (2 hours minimum)", "AED 80"], ["3 ton, per hour (2 hours minimum)", "AED 130"], ["A helper, per trip", "AED 100"]],
    choose: { title: "1 ton or 3 ton?", rows: [["1 ton pickup", "A sofa, a fridge, a washing machine, a bed and mattress, or about ten boxes."], ["3 ton pickup", "The furniture of a room or a studio, or stock for a shop."], ["Several trips a week", "Ask for a monthly pickup with the same driver."], ["A whole apartment", "Choose movers. You need people and packing, not only a truck."]] },
    check: { title: "What changes the price", items: ["Distance, and a second emirate", "Waiting time at the shop or the seller", "Stairs, or a long walk from the truck to the lift", "One helper, two helpers or none", "Very long, heavy or fragile items"] },
    links: [["Movers and packers", "/services/movers"], ["Move one room", "/services/room-moving"], ["Office movers", "/services/office-movers"], ["Furniture assembly", "/services/handyman"]],
  },
  "room-moving": {
    title: "Small movers in Dubai: one room, partition or bed space",
    description: "Moving one room, a partition or a bed space in Dubai? Send a photo of your things. We choose a car, a van or a pickup and send the price first.",
    steps: ["Take one photo of everything you are moving.", "Send both areas and the time you finish work.", "We choose the smallest vehicle that fits and send the price.", "We carry, drive and unload."],
    ours: [["1 ton pickup, one short trip", "AED 150"], ["A helper to carry, per trip", "AED 100"]],
    choose: { title: "What is enough for you?", rows: [["Two or three suitcases", "A normal car. You ride along."], ["Bags, boxes and a mattress", "A van."], ["A bed, a cupboard and a fridge", "A 1 ton pickup and one helper."], ["Two flatmates, same building", "One pickup for both, and you split the price."]] },
    check: { title: "Before you leave the old room", items: ["Take photos of the empty room with the date", "Get your deposit answer in writing", "Give back keys and cards, and ask for a message that confirms it", "Wash sheets hot and check the mattress seams for bed bugs", "See the new room in person before you pay for it"] },
    links: [["Rooms for rent", "/rent/rooms"], ["Partitions", "/rent/partitions"], ["Bed spaces", "/rent/bed-space"], ["Pickup with driver", "/services/pickup-truck-dubai"]],
  },
  "movers-between-emirates": {
    title: "Movers Dubai to Abu Dhabi, Sharjah and Ajman",
    description: "Movers from Dubai to Abu Dhabi, Sharjah, Ajman, Al Ain or Ras Al Khaimah, and back. One crew, one truck and one price for the whole trip.",
    steps: ["Send both addresses, the floors and the date.", "We plan the loading time around the traffic and both lifts.", "The same crew loads, drives and unloads.", "Beds and the fridge are ready first, so you can sleep there."],
    cost: { title: "What movers cost from Dubai to Abu Dhabi", rows: [["Studio", "AED 1,400 to 2,000"], ["1-bedroom apartment", "AED 1,800 to 2,600"], ["2-bedroom apartment", "AED 2,500 to 3,500"], ["3-bedroom apartment or townhouse", "AED 3,500 to 5,000"], ["4-bedroom villa", "AED 5,500 to 8,500"]], ...EMIRATE_GUIDE },
    ours: [["Dubai to Abu Dhabi, studio", "AED 1,600"], ["Dubai to Abu Dhabi, 1 bedroom", "AED 2,100"]],
    choose: { title: "Plan by direction", rows: [["Dubai to Sharjah or Ajman", "A short road with heavy evening traffic. Load in the morning and arrive before the schools close."], ["Dubai to Abu Dhabi", "Plan about an hour and a half on the road without traffic. Book the lift in the new tower for after lunch."], ["Dubai to Al Ain", "A similar drive to Abu Dhabi, usually with easier parking at the door."], ["Dubai to Ras Al Khaimah or Fujairah", "Small homes work in one day. For a villa, pack the day before."]] },
    check: { title: "Do these before the truck arrives", items: ["Register the new tenancy contract", "Open electricity and water in the new emirate", "Book both lifts and ask about move permits", "Change the address for school, bank and deliveries", "Plan the daily trip to work, if the job stays in Dubai"] },
    links: [["Movers in Dubai", "/services/movers"], ["A ride to work every day", "/car-lift"], ["Cars between emirates", "/transfers"], ["Cleaning before you hand over", "/services/move-out-package"]],
  },
  "office-movers": {
    title: "Office movers in Dubai: evenings and weekends",
    description: "Office movers in Dubai for teams of 5 to 100. Desks, screens and files numbered and moved in the evening or at the weekend. One quote.",
    steps: ["Send the number of desks, both addresses and your dates.", "We visit, count and make a plan with numbers.", "Your team packs personal things. We move the rest after hours.", "Every box goes to its numbered desk, and your team sets up."],
    cost: { title: "What office moves cost in Dubai", rows: [["About 15 people", "AED 2,500 to 4,000", "1 day"], ["About 30 people", "AED 5,000 to 9,000", "1.5 to 2 days"], ["50 people or more", "AED 10,000 to 18,000", "2 to 3 days"]], ...OFFICE_GUIDE },
    choose: { title: "How big is the move?", rows: [["Up to 10 desks", "One evening is usually enough."], ["11 to 30 desks", "One weekend, with boxes delivered a few days before."], ["More than 30 desks", "Move by department over two weekends, so part of the team always works."], ["A shop or a clinic", "Move stock or equipment first, furniture last, and clean in between."]] },
    check: { title: "Two weeks before", items: ["Order internet for the new office, it is often the slowest part", "Book lifts and permits in both buildings", "Draw the new plan and number each desk", "Back up computers", "Decide what is sold, given away or thrown out"] },
    links: [["Office cleaning", "/services/office-cleaning"], ["Office fit-out", "/services/commercial-fit-out"], ["Staff transport", "/hire/staff-transport-dubai"], ["Pickup with driver", "/services/pickup-truck-dubai"]],
  },
  "pick-and-drop": {
    title: "Pick and drop service in Dubai: work, school and airport",
    description: "Pick and drop service in Dubai for work, school, the airport or one trip. Monthly or single rides. Send your route and hours and get one price.",
    steps: ["Send where from, where to, and your hours.", "We look for a seat on a running route or a private car.", "You get the price and the driver's details.", "Ride one week, then decide about the month."],
    choose: { title: "Which one is yours?", rows: [["To work every day", "A monthly seat costs less than a private car. A flexible start time helps."], ["School run", "A private car with the same driver and a fixed gate."], ["Airport", "One trip, with your flight followed."], ["Furniture or boxes", "That is a pickup truck, not a car. See pickup with driver."]] },
    check: { title: "Agree this before the first day", items: ["The pick-up point, to the exact gate", "How many minutes the driver waits", "Who else is in the car", "What happens on holidays and sick days", "Tolls included or not"] },
    links: [["Monthly car lift", "/car-lift"], ["School transport", "/car-rental/school-transport-dubai"], ["Airport pick-up", "/airport-pickup"], ["Monthly driver", "/hire/monthly-driver-dubai"], ["Pickup truck", "/services/pickup-truck-dubai"]],
  },
  "home-cleaning": {
    title: "Home cleaning in Dubai: hourly or weekly maid service",
    description: "Home cleaning in Dubai by the hour, once or every week. See what companies charge, how many hours you need, and get your price before the visit.",
    steps: ["Tell us the size, the hours and the day.", "Say if you need products, a vacuum or ironing.", "We confirm who is coming and the price.", "Keep the same day each week, or stop when you want."],
    cost: { title: "What an hour costs in Dubai", rows: [["2-hour visit", "About AED 50 an hour"], ["3-hour visit", "About AED 40 an hour"], ["4 hours or more", "About AED 35 an hour"], ["Cleaner brings products", "About AED 10 extra"]], ...CLEAN_GUIDE },
    choose: { title: "How many hours?", rows: [["Studio", "2 hours if it is cleaned often."], ["1 or 2 bedrooms", "3 to 4 hours, with the kitchen and bathrooms first."], ["Family home", "4 hours or more, or two people for half the time."], ["Shared flat", "Shared parts only, on a fixed day. See shared flat cleaning."]] },
    check: { title: "For a better first visit", items: ["Write three things that matter most, and leave the rest", "Show which cloth is for the kitchen and which for the bathroom", "Put cash, papers and jewellery away", "Tell us about pets and allergies", "Be home for the first visit, then decide about the key"] },
    links: [["Deep cleaning", "/services/deep-cleaning"], ["Sofa and mattress", "/services/sofa-mattress-cleaning"], ["Shared flat cleaning", "/services/shared-flat-cleaning"], ["Villa cleaning", "/services/villa-cleaning"]],
  },
  "sofa-mattress-cleaning": {
    title: "Sofa and mattress cleaning in Dubai: prices and tips",
    description: "Sofa, mattress and carpet cleaning at home in Dubai. See market prices per seat, shampoo or steam, drying time, and get your price from a photo.",
    steps: ["Count the seats and send photos of the stains and the label.", "We suggest shampoo or steam and send the price.", "The team tests a hidden corner first.", "Keep the AC on and let it dry."],
    cost: { title: "What sofa and mattress cleaning costs", rows: [["Armchair", "AED 50 shampoo, AED 75 steam"], ["Sofa, 3 seats", "AED 150 shampoo, AED 225 steam"], ["Sofa, 5 seats", "AED 250 shampoo, AED 375 steam"], ["Single mattress", "AED 99 shampoo, AED 169 steam"], ["Queen or king mattress", "AED 199 shampoo, AED 269 steam"]], ...CLEAN_GUIDE },
    choose: { title: "Clean it or replace it?", rows: [["Marks and a dull colour", "Clean it. This is where cleaning helps most."], ["Smell after a spill", "Clean it soon. What dries deep inside is hard to reach later."], ["Bed bugs", "Call pest control first. Shampoo alone does not solve it."], ["Broken springs or a hole", "Save the cleaning money for another sofa."]] },
    check: { title: "Before the team arrives", items: ["Vacuum crumbs and take the cushions off", "Find the care label", "Move small tables away", "Plan a place to sit or sleep that day", "Ask how the fabric will look when it is dry"] },
    links: [["Home cleaning", "/services/home-cleaning"], ["Bed bug treatment", "/services/pest-control"], ["Deep cleaning", "/services/deep-cleaning"], ["Collect a new sofa", "/services/pickup-truck-dubai"]],
  },
  "villa-cleaning": {
    title: "Villa cleaning in Dubai: deep clean, weekly and windows",
    description: "Villa cleaning in Dubai by a team, for one deep clean or every week. Windows, terrace and every floor. See market prices and get your quote.",
    steps: ["Send the number of floors, bedrooms and bathrooms.", "Add windows, terrace or outside areas.", "We send the team size, the hours and one price.", "Walk through floor by floor before they leave."],
    cost: { title: "What companies charge to clean and sanitise a villa", rows: [["2-bedroom villa", "About AED 560"], ["3-bedroom villa", "About AED 630"], ["4-bedroom villa", "About AED 735"], ["5-bedroom villa", "About AED 840"]], ...CLEAN_GUIDE },
    choose: { title: "Which clean?", rows: [["You live there", "A weekly visit for the busy rooms, and the whole villa once a month."], ["You are moving in", "Deep clean while it is empty, with cupboards open."], ["After a renovation", "Two rounds. The dust settles again after the first."], ["Before a party", "Ground floor, guest bathroom, terrace and glass doors."]] },
    check: { title: "Say this when you ask for a price", items: ["Floors, bathrooms and the size if you know it", "Furnished or empty", "Windows inside only, or outside too", "Is there water and power outside?", "Gate access and parking for the team"] },
    links: [["Villa maintenance", "/services/villa-maintenance"], ["Home cleaning by the hour", "/services/home-cleaning"], ["Sofa and carpet", "/services/sofa-mattress-cleaning"], ["Movers", "/services/movers"]],
  },
  "office-cleaning": {
    title: "Office cleaning in Dubai: daily, weekly or monthly plan",
    description: "Office cleaning in Dubai before you open or after you close. Daily or weekly visits with one monthly price. Send the size and get a quote.",
    steps: ["Send the size, desks, toilets and days.", "We visit or look at photos and agree a list.", "You get one monthly price.", "After the first month we change what does not fit."],
    choose: { title: "How often?", rows: [["Up to 10 people", "Two or three visits a week are often enough."], ["10 to 30 people", "Every working day, a short visit."], ["Clinic, salon or nursery", "Daily, with a written list for surfaces people touch."], ["Shared office", "Ask what the building already cleans, so you do not pay twice."]] },
    check: { title: "Write this in the agreement", items: ["The rooms and what is done in each visit", "Hours, and who opens the door", "Who buys paper, soap and bags", "Who comes when the cleaner is ill", "How either side can stop"] },
    links: [["Office movers", "/services/office-movers"], ["Carpets and chairs", "/services/sofa-mattress-cleaning"], ["AC service", "/services/ac-maintenance"], ["Staff transport", "/hire/staff-transport-dubai"]],
  },
  "holiday-home-cleaning": {
    title: "Holiday home cleaning in Dubai: turnovers between guests",
    description: "Holiday home and Airbnb cleaning in Dubai between check-out and check-in. Linen, refills and photos after every visit. Ask for a price per turnover.",
    steps: ["Send the size, the beds and your check-in times.", "We agree the list, the linen and the key.", "Share the calendar, or message each booking.", "You get photos after every turnover."],
    choose: { title: "How do you host?", rows: [["One home, few guests", "Book each turnover by message."], ["One home, full calendar", "Share the calendar and keep fixed times."], ["Several homes", "One team and one round per day, planned by building."], ["Quiet months", "Use the gap for a deep clean, or rent by the month."]] },
    check: { title: "What guests notice first", items: ["Hair in the shower", "Smell when the door opens", "Sheets without folds or marks", "Dust on the AC vent over the bed", "An empty soap bottle"] },
    links: [["Holiday home setup", "/services/holiday-home-setup"], ["Rent it by the month", "/list"], ["Sofa and mattress", "/services/sofa-mattress-cleaning"], ["Airport pick-up for guests", "/airport-pickup"]],
  },
  "move-out-package": {
    title: "Move-out cleaning and painting in Dubai, in one booking",
    description: "Cleaning, paint and small repairs before you return the keys in Dubai. One visit plan, one quote, and photos for the owner.",
    steps: ["Send the size of the home, photos and the date you return the keys.", "We tell you what to fix and what to leave, with one quote.", "Repairs first, then paint, then cleaning.", "You get photos of every room for the owner."],
    choose: { title: "What do you need?", rows: [["A room or a partition", "Cleaning and small marks on the wall. Painting is rarely needed."], ["A studio or a 1-bedroom", "Holes filled, paint where it shows, then a deep clean. Plan two days."], ["A family home", "Start a week before. Curtains, AC filters, balcony and oven take longer than the rooms."], ["You are the owner", "Do it the day after the tenant leaves, then take new photos the same day."]] },
    check: { title: "Get your deposit back", items: ["Read what your contract says about paint and cleaning", "Find the photos from the day you moved in", "Do the work after the furniture is out, not before", "Close water, electricity and internet accounts, and keep the final bills", "Walk through with the owner and write down what you both agree"] },
    links: [["Movers", "/services/movers"], ["Deep cleaning", "/services/deep-cleaning"], ["Painting", "/services/painting"], ["Find your next home", "/search"], ["List the home for free", "/list"]],
  },
  "deep-cleaning": {
    title: "Deep cleaning in Dubai for apartments, villas and rooms",
    description: "Deep cleaning in Dubai before you move in, after you move out or twice a year. Tell us the size and the date and get the price before anyone comes.",
    steps: ["Tell us the size, the area and the day.", "Send photos of the kitchen and bathrooms. They take the most time.", "We confirm the team, the hours and the price.", "Walk through with the team before they leave."],
    choose: { title: "Deep clean or normal clean?", rows: [["Normal clean", "Floors, dust, bathroom and kitchen surfaces. Good every week or two."], ["Deep clean", "Inside cupboards, oven, grout, windows, behind and under furniture. Good when you move or twice a year."], ["Move-out clean", "An empty home, cleaned to hand over. Often booked with paint and small repairs."], ["Shared flat", "Kitchen, bathrooms and corridor on a set day each week, so nobody argues about it."]] },
    check: { title: "What changes the price", items: ["Furnished or empty", "Number of bathrooms, more than the number of rooms", "Oven, fridge, balcony and windows included or not", "Who brings the machines and products", "Parking and lift access for the team"] },
    links: [["Move-out cleaning and paint", "/services/move-out-package"], ["Shared flat cleaning", "/services/shared-flat-cleaning"], ["Pest control", "/services/pest-control"], ["AC cleaning", "/services/ac-maintenance"]],
  },
  "shared-flat-cleaning": {
    title: "Shared flat cleaning in Dubai, every week",
    description: "Weekly cleaning of kitchens, bathrooms and corridors in shared flats in Dubai. For owners, operators and flatmates who split it.",
    steps: ["Tell us how many people, bathrooms and days a week.", "We agree a list: what is cleaned every visit and what once a month.", "The same day and time every week.", "Change the day or stop when the flat changes."],
    choose: { title: "How often?", rows: [["Up to 4 people", "Once a week is usually enough."], ["5 to 8 people", "Twice a week for bathrooms and kitchen."], ["More than 8 people", "Every second day, with a monthly deep clean."], ["Several flats in one building", "One team, one morning, one bill."]] },
    check: { title: "Why owners do this", items: ["A clean kitchen and bathroom are the first thing people look at in a viewing", "Small leaks and insects are seen early", "Flatmates stop arguing about whose turn it is", "You can write \"cleaning included\" in your listing, and it is true"] },
    links: [["See who is looking for a room", "/wanted"], ["List a room for free", "/list"], ["Pest control", "/services/pest-control"], ["Owner manager, free", "/manager"]],
  },
  "villa-maintenance": {
    title: "Villa maintenance in Dubai: one plan for the whole year",
    description: "AC, plumbing, electrics, water tank and garden for your villa in Dubai, planned for the year. One contact and one plan instead of five numbers.",
    steps: ["Tell us the villa size, its age and how many AC units it has.", "We visit once and write down what needs care now and what can wait.", "You get a plan for the year with one price.", "You message one number when something breaks."],
    choose: { title: "What does your villa need?", rows: [["A new villa", "AC service, filters and small fixes. Ask the developer what is still under warranty first."], ["Older than 10 years", "Add pipes, water heater, pump and roof. Most surprises start there."], ["Rented out", "Visits between tenants and photos after each one, so you know the state of the home."], ["Empty part of the year", "Someone runs the water and AC and checks for leaks while you are away."]] },
    check: { title: "Ask before you sign any yearly plan", items: ["How many AC visits are included, and whether ducts are part of them", "How many emergency visits, and how fast", "Whether spare parts are inside the price", "Whether the water tank and the pool are included", "How you can stop"] },
    links: [["AC service", "/services/ac-maintenance"], ["Plumber", "/services/plumbing"], ["Villa renovation", "/services/villa-renovation"], ["Find a tenant", "/landlords"]],
  },
  "pest-control": {
    title: "Bed bug and cockroach treatment in Dubai",
    description: "Bed bugs or cockroaches in a flat, room or bed space in Dubai? What to do tonight, how treatment works and how to book the visit.",
    steps: ["Send a photo and tell us how many rooms.", "We confirm the treatment, how to prepare and the price.", "The team treats the whole flat, not only one bed.", "A second visit when the insects need it."],
    choose: { title: "What did you see?", rows: [["Small bites in a line, dark dots on the mattress", "Probably bed bugs. Do not carry the mattress to another room."], ["Insects at night in the kitchen", "Cockroaches. Gel in the right places works better than strong smell."], ["A line of ants", "Find where they enter first. Then a small treatment is often enough."], ["You are moving in", "Treat the empty flat before the furniture arrives."]] },
    check: { title: "Do this tonight", items: ["Wash sheets and clothes hot, then keep them in closed bags", "Move the bed a hand away from the wall", "Do not sleep in another room, because they follow you", "Tell your flatmates and the owner the same day", "Ask how long people, children and pets must stay out"] },
    links: [["Deep cleaning", "/services/deep-cleaning"], ["Shared flat cleaning", "/services/shared-flat-cleaning"], ["Find another room", "/search"]],
  },
};
