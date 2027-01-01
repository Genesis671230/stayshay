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
  choose: { title: string; rows: [string, string][] };
  check: { title: string; items: string[] };
  links: [string, string][];
}

const PF_VILLA = { source: "Property Finder, villa renovation guide", url: "https://www.propertyfinder.ae/blog/villa-renovation-dubai/" };
const PF_BATH = { source: "Property Finder, bathroom renovation guide", url: "https://www.propertyfinder.ae/blog/bathroom-renovation-dubai/" };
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
