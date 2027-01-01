/**
 * Cars, vans and buses booked with a driver for a group or by the month: /hire/<slug>. Drafted 2 Jan 2027 from what
 * people in the UAE search (Google Ads volumes, 28-29 Dec 2026) and what our own visitors ask for.
 * No fares (ask first, then the quote). Anything above the 12-seat van must be confirmed with an operator first.
 */
import type { TripOption } from "./getaways";

export interface Hire {
  slug: string;
  name: string;
  line: string;
  photo: string;
  title: string;
  description: string;
  h1: string;
  sub: string;
  answer: string;
  facts: [string, string][];
  choose: [string, string][];
  steps: string[];
  faq: [string, string][];
  form: TripOption;
  links: [string, string][];
}

const PRICE: [string, string] = ["How much does it cost?", "It depends on the vehicle, the hours and the distance. Send them once and you get one quote with fuel and tolls inside. You pay nothing until you say yes."];

export const HIRES: Hire[] = [
  {
    slug: "bus-rental-with-driver-dubai", name: "Bus and minibus with a driver", line: "Groups, guests and day trips", photo: "/visuals/rides/van.webp",
    title: "Bus rental in Dubai with driver: minibus, van or coach",
    description: "Bus and minibus rental in Dubai with a driver, for a few hours, a day or a month. Send your group size, route and date once and get one quote.",
    h1: "One bus. One driver. Everyone together.", sub: "Vans, minibuses and buses with a driver, across the UAE.",
    answer: "To rent a bus in Dubai with a driver, send four things: how many people, where from, where to and the date. We match the vehicle to the group, from a 7-seat or 12-seat van to a minibus or a full bus, and send one quote. For larger buses we confirm the exact vehicle with the operator before you pay.",
    facts: [["Group", "From 6 people to a full bus"], ["Time", "A few hours, a day or monthly"], ["Driver", "Always included"], ["You send", "People, route, date and bags"]],
    choose: [["Up to 7 people", "A V-Class or similar van. Easiest at hotel doors and airport kerbs."], ["8 to 12 people", "A 12-seat van. With big suitcases for everyone, go one size up."], ["13 to 30 people", "A minibus. Good for weddings, school trips, teams and Abu Dhabi days."], ["More than 30", "A full bus, or two minibuses if the group splits or the street is narrow."]],
    steps: ["Count people and large bags, not only seats.", "Send every stop. An extra stop changes the time more than the distance.", "Check where a bus can wait at the venue. Towers and old streets often have no space.", "Give us one contact who travels with the group and has the list of names."],
    faq: [PRICE, ["Can I rent a bus without a driver?", "We arrange buses and minibuses with a driver only. For a car you drive yourself, see car rental."], ["Can a bus take us from Dubai to Abu Dhabi and back in a day?", "Yes. Plan about an hour and a half each way without traffic, and tell us how long you stay so the driver waits."], ["Can we book for every working day?", "Yes. See staff transport. A monthly booking is planned by shift and by area."], ["How early should we book?", "A few days is better for a minibus or a bus. In late January big exhibitions take many vehicles, so send the date as soon as you have it."]],
    form: { name: "a group", what: "Bus or minibus with driver", length: "Full day", start: "09:00", askTo: true, cta: "Get a quote", people: ["8 to 12", "6 to 7", "13 to 20", "21 to 30", "31 to 50", "More than 50"], ways: ["There and back, one day", "One way", "A few hours with stops", "Several days", "Every month"] },
    links: [["Exhibition teams", "/events/exhibition-team-transport"], ["Staff transport", "/hire/staff-transport-dubai"], ["Private tours", "/trips"], ["Airport transfers", "/transfers"]],
  },
  {
    slug: "staff-transport-dubai", name: "Staff transport", line: "Your team, on shift, on time", photo: "/visuals/gen/office-commute.webp",
    title: "Staff transportation in Dubai: monthly vans for your team",
    description: "Monthly staff transport in Dubai, Sharjah and Ajman. One van or bus planned around your shifts and the areas your team lives in. Send the list, get one quote.",
    h1: "Your team at work, before the shift starts", sub: "Monthly staff transport in Dubai, Sharjah and Ajman.",
    answer: "Staff transport is a van or bus that collects your team from agreed points and brings them home after the shift, every working day, for one monthly payment. The price depends on how many people share a route. So the first step is a list of home areas and shift times, not a list of vehicles.",
    facts: [["For", "Shops, clinics, hotels, warehouses, offices"], ["Team", "From 4 people"], ["Paid", "Once a month"], ["You send", "Areas, shift times, headcount"]],
    choose: [["One area, one shift", "One van, one route. The lowest cost per person."], ["Two areas on one road", "One longer route. Works if the first person is not on board much over an hour."], ["Two shifts", "The same van can do both if there is enough time between them."], ["Only the late shift", "Many teams use the metro in the morning and a van home after the last train."]],
    steps: ["Write down each person's area and shift. Names can wait.", "Choose two or three meeting points instead of every front door.", "Start with one route for a month and look at how full it is.", "Agree what happens on public holidays and in Ramadan hours before you sign."],
    faq: [PRICE, ["What is the smallest team you take?", "Four people on one route is a good start. For one or two people, a monthly car lift seat is cheaper."], ["Can staff live in Sharjah or Ajman and work in Dubai?", "Yes, it is the most common route. Morning pick-up is early, so meeting points near the main roads save everyone time."], ["Can we change the number of people during the month?", "Tell us as soon as you know. Small changes fit in the same van. A bigger change may need a new quote."]],
    form: { name: "a team", what: "Monthly staff transport", length: "Full day", start: "07:00", askTo: true, cta: "Get a monthly quote", people: ["4 to 7", "8 to 12", "13 to 20", "21 to 30", "31 to 50", "More than 50"], ways: ["Every working day, monthly", "Six days a week, monthly", "Late shift only, monthly", "Two shifts a day, monthly", "Try it for one week"] },
    links: [["Seat for one person", "/car-lift"], ["Lift to Jebel Ali", "/car-lift/to/jebel-ali"], ["Lift to DIP", "/car-lift/to/dubai-investments-park"], ["Bus with a driver", "/hire/bus-rental-with-driver-dubai"]],
  },
  {
    slug: "monthly-driver-dubai", name: "Monthly driver with a car", line: "Work, school and errands", photo: "/visuals/gen/door-pickup.webp",
    title: "Monthly driver in Dubai: private car with driver",
    description: "A private car with a driver by the month in Dubai, for work, school runs, clients and family. Choose your days and hours and get one monthly quote.",
    h1: "Your own driver, without hiring one", sub: "A car with a driver by the month, on the days you need.",
    answer: "A monthly driver is a car with a driver booked for set days and hours: the office run, the school run, client meetings or an older parent's appointments. You do not employ anyone or keep a second car. You choose the hours, and one monthly quote covers the car, the driver, fuel and tolls.",
    facts: [["Car", "Included"], ["Days", "Every day, weekdays or a few a week"], ["Hours", "Fixed trips or a block of hours"], ["Paid", "Once a month"]],
    choose: [["Two fixed trips a day", "Work or school, there and back. The cheapest way to have a private car."], ["A block of hours", "The driver stays with you between stops. Best for sales visits and busy families."], ["A few days a week", "For hybrid office weeks or regular hospital visits."], ["Your car, our driver", "Ask us. We do not offer it everywhere, and insurance must be checked first."]],
    steps: ["Write one normal week: times, places, who is in the car.", "Decide if the driver waits or comes back. Waiting costs more.", "Try one week before you agree a month.", "Ask for the driver's name and the car's plate before day one."],
    faq: [PRICE, ["Is it cheaper than hiring a driver?", "It depends on your hours. If you need a few trips a day, a monthly car usually makes more sense than a salary, a visa, a room and a car. If you need someone ten hours every day, compare both."], ["Will it be the same driver?", "We plan for the same driver. If the driver is ill or on leave, we tell you who comes instead."], ["Can the driver take my children to school?", "Yes. Tell us their ages for child seats, the gate and who may collect them. See also private school transport."]],
    form: { name: "a monthly driver", what: "Monthly driver with car", length: "Full day", start: "08:00", cta: "Get a monthly quote", people: ["1", "2", "3", "4", "5", "6", "7"], ways: ["Two trips a day, weekdays", "Full days, weekdays", "Every day", "A few days a week", "Try it for one week"] },
    links: [["School transport", "/car-rental/school-transport-dubai"], ["Seat in a shared car", "/car-lift"], ["Car by the hour", "/car-service"], ["Chauffeur service", "/car-rental/chauffeur-service-dubai"]],
  },
];
export const HIRE_BY_SLUG = new Map(HIRES.map((h) => [h.slug, h]));
