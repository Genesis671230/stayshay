/**
 * Rides to events, exhibitions and venues: /events lists them all, /events/<slug> is one of them.
 * Every date and access rule was read on the organiser's or venue's own page on CHECKED (see `sources`), except where a
 * source says otherwise. Drive times and Salik gates come from lib/geo.ts, never typed here.
 * No fares: people ask first and the quote follows. After `end` a page stops selling the date and stays as a guide.
 */
import type { TripOption } from "./getaways";

export const CHECKED = "1 January 2027";

export interface EventRide {
  slug: string;
  kind: "show" | "sport" | "music" | "venue" | "team";
  name: string;
  /** Under the name on a card. */
  line: string;
  photo: string;
  title: string;
  description: string;
  h1: string;
  /** The short answer first: what a person or an AI assistant came for. */
  answer: string;
  /** Dubai dates, YYYY-MM-DD. */
  start?: string;
  end?: string;
  at: { lat: number; lng: number };
  place: string;
  city: "Dubai" | "Abu Dhabi" | "Ras Al Khaimah";
  /** Slug of the venue page. */
  venue?: string;
  /** Suggested pick-up time in the form. */
  pickup: string;
  facts: [string, string][];
  /** Each way to get there, with the plain truth about it. */
  ways: [string, string][];
  plan: string[];
  dates?: [string, string][];
  faq: [string, string][];
  sources: [string, string][];
}

const SHOW_WAYS = ["There and back, one day", "Every day of the show", "Drop-off only", "Keep the car all day"];
const NIGHT_WAYS = ["There and back", "Drop-off only", "Bring us home only"];
export const eventOption = (e: EventRide): TripOption => ({ name: e.kind === "team" ? "an exhibition with a team" : e.name, length: "Full day", start: e.pickup, day: e.start, ways: e.kind === "show" || e.kind === "team" || e.slug === "adnec" || e.slug.startsWith("dubai-world") || e.slug.startsWith("dubai-exhibition") ? SHOW_WAYS : NIGHT_WAYS });

const PAY: [string, string] = ["How much is a car there?", "You get one quote for the whole car after you send your pick-up, day and group size. Fuel, tolls and waiting are inside it. You pay nothing until you say yes."];
const TEAM: [string, string] = ["Can you move a whole team?", "Yes. Tell us how many people, where they are staying and what time the first and last person must be there. We quote cars, vans or a minibus for one day or for every day of the show."];

const ADNEC = { lat: 24.4186, lng: 54.4366 };
const DWTC = { lat: 25.224, lng: 55.287 };
const DEC = { lat: 24.96, lng: 55.153 };
const YAS_BAY = { lat: 24.459, lng: 54.6005 };

export const EVENT_RIDES: EventRide[] = [
  {
    slug: "world-future-energy-summit", kind: "show", name: "World Future Energy Summit", line: "ADNEC, Abu Dhabi", photo: "/visuals/rides/abudhabi.webp",
    title: "World Future Energy Summit 2027: getting there from Dubai",
    description: "World Future Energy Summit is at ADNEC, Abu Dhabi, 12 to 14 January 2027. Opening hours, drive times from Dubai, parking, buses and a car with a driver.",
    h1: "To the World Future Energy Summit and back",
    answer: "The summit runs 12 to 14 January 2027 at ADNEC Centre Abu Dhabi. Day one opens early, at 7:30, so from Dubai you need to be on the road before 6:00. The other two days open at 9:00. All three close at 17:00.",
    start: "2027-01-12", end: "2027-01-14", at: ADNEC, place: "ADNEC Centre Abu Dhabi", city: "Abu Dhabi", venue: "adnec", pickup: "05:45",
    facts: [["Dates", "12 to 14 January 2027"], ["Opens 12 January", "7:30 to 17:00"], ["Opens 13 and 14 January", "9:00 to 17:00"], ["Address", "Al Khaleej Al Arabi Street"]],
    ways: [["A car with a driver", "Door to door from Dubai. You can work on the way there and rest on the way back."], ["Bus", "RTA bus E101 goes from Ibn Battuta to Abu Dhabi bus station. It cannot get you there for the 7:30 opening with time to spare, so it suits day two and three."], ["Your own car", "ADNEC has car parks on site. Leave time for the queue at opening."]],
    plan: ["Register and save your badge before the day.", "On 12 January leave Dubai before 6:00. On the other days, 7:00 is a good time.", "Agree the return time and a meeting point with your driver before you go in.", "Leave a little before 17:00 if you can. Everyone else leaves at 17:00."],
    faq: [["Is it the same week as another big show?", "Yes. Intersec is at Dubai World Trade Centre on the same three days, 12 to 14 January. If your team is split between Dubai and Abu Dhabi, book both cars together."], PAY, TEAM],
    sources: [["World Future Energy Summit", "https://www.worldfutureenergysummit.com/"], ["ADNEC, getting here", "https://www.adnec.ae/en/visit/getting-here"]],
  },
  {
    slug: "intersec", kind: "show", name: "Intersec and Light Middle East", line: "Dubai World Trade Centre", photo: "/visuals/rides/night.webp",
    title: "Intersec 2027 Dubai: how to get there, hours and transport",
    description: "Intersec and Light Middle East are at Dubai World Trade Centre, 12 to 14 January 2027, 10:00 to 18:00. Metro, drive times and cars for exhibitor teams.",
    h1: "Intersec 2027, without the parking",
    answer: "Intersec runs 12 to 14 January 2027 at Dubai World Trade Centre, 10:00 to 18:00. Light and Intelligent Building Middle East is in the same venue on the same days. The Red Line metro stops at the door. A car makes sense when you carry samples, travel as a team or stay away from the metro.",
    start: "2027-01-12", end: "2027-01-14", at: DWTC, place: "Dubai World Trade Centre", city: "Dubai", venue: "dubai-world-trade-centre", pickup: "09:00",
    facts: [["Dates", "12 to 14 January 2027"], ["Open", "10:00 to 18:00"], ["Who can enter", "Trade visitors only"], ["Metro", "World Trade Centre, Red Line"]],
    ways: [["Metro", "The cheapest and often the quickest way if you stay near the Red Line and carry only a bag."], ["A car with a driver", "Better for a group, for boxes and stands, or from places without a metro such as JVC and Silicon Oasis."], ["Your own car", "There is parking, but two shows share the venue on the same days. Arrive before 9:30."]],
    plan: ["Exhibitors: ask for an early pick-up, before the visitors come.", "Visitors: aim for 9:30, half an hour before the doors open.", "Pick a meeting point away from the main entrance for the way home.", "If you leave at 18:00 you are in evening traffic. 17:15 or 19:00 is easier."],
    faq: [["Are Intersec and Light Middle East in the same place?", "Yes. Both are at Dubai World Trade Centre on 12 to 14 January 2027."], ["Can the public visit Intersec?", "No. The organiser says it is open to trade visitors only."], PAY, TEAM],
    sources: [["Intersec, venue and opening times", "https://intersec.ae.messefrankfurt.com/dubai/en/planning-preparation.html"], ["Light Middle East", "https://light-middle-east.ae.messefrankfurt.com/dubai/en.html"]],
  },
  {
    slug: "dubai-marathon", kind: "sport", name: "Dubai Marathon", line: "17 January, first start 5:45", photo: "/visuals/gen/highway-night.webp",
    title: "Dubai Marathon 2027: how to get to the start, times and drop-off",
    description: "Dubai Marathon is on Sunday 17 January 2027. Start times, where cars can drop you on Al Wasl Road, road closures and early morning rides.",
    h1: "At the start line before sunrise",
    answer: "The Dubai Marathon is on Sunday 17 January 2027. The marathon starts at 6:30 for most runners, the 10 km at 8:00 and the 4 km at 10:00. Roads around the start are closed. The organiser puts the taxi drop-off on Al Wasl Road and asks you to arrive 90 minutes before your start.",
    start: "2027-01-17", end: "2027-01-17", at: { lat: 25.132, lng: 55.1995 }, place: "Umm Suqeim Road, Dubai", city: "Dubai", pickup: "04:15",
    facts: [["Marathon, elite", "5:45"], ["Marathon, everyone else", "6:30"], ["10 km", "8:00"], ["4 km fun run", "10:00"], ["Drop-off", "Al Wasl Road"]],
    ways: [["A car with a driver", "Dropped on Al Wasl Road, then you walk. Book it the day before, as the organiser advises."], ["Your own car", "Do not park near Jumeirah Beach Road, Al Sufouh, Madinat Jumeirah or the Police Academy. The organiser suggests Mall of the Emirates or Al Barsha, then the metro footbridge."], ["Metro", "Check the race day timetable first. On a normal Sunday it may not run early enough for the marathon."]],
    plan: ["Marathon runners: be dropped by 5:00.", "10 km runners: be dropped by 6:30.", "Walk from Al Wasl Road to your start. Keep a warm layer on.", "After the finish allow up to 40 minutes for your medal, water and bag, then meet your driver on Al Wasl Road."],
    faq: [["Where can a car drop me at the Dubai Marathon?", "On Al Wasl Road. The organiser sets the drop-off there before the race and the collection point there after it."], ["Can I park near the finish?", "No. The organiser says there is no public parking near the finish."], ["Can my family come later?", "Yes. Book a second pick-up for them. There is free seating at the finish, first come, first served."], PAY],
    sources: [["Dubai Marathon, general info", "https://www.dubaimarathon.org/race-info/general-info/"], ["Dubai Marathon, questions", "https://www.dubaimarathon.org/faq/"]],
  },
  {
    slug: "dubai-desert-classic", kind: "sport", name: "Dubai Desert Classic", line: "Golf, 21 to 24 January", photo: "/visuals/rides/marina.webp",
    title: "Dubai Desert Classic 2027: parking, metro and how to get there",
    description: "Hero Dubai Desert Classic is at Emirates Golf Club, 21 to 24 January 2027. There is no public parking. Metro stop, drop-off and rides for groups.",
    h1: "A day at the golf, and no car to park",
    answer: "The Hero Dubai Desert Classic is at Emirates Golf Club from 21 to 24 January 2027. There is no public parking at the club. The Red Line station Al Fardan Exchange is right outside the entrance, so come by metro or be dropped off.",
    start: "2027-01-21", end: "2027-01-24", at: { lat: 25.0838, lng: 55.1605 }, place: "Emirates Golf Club", city: "Dubai", pickup: "09:00",
    facts: [["Dates", "21 to 24 January 2027"], ["Public parking", "None at the club"], ["Metro", "Al Fardan Exchange, Red Line"], ["Venue", "Emirates Golf Club"]],
    ways: [["Metro", "The organiser calls it the easiest way. The station is directly outside the entrance."], ["A car with a driver", "Good for clients, parents and groups, or from places without a metro. You are dropped and collected, so parking is not your problem."], ["Your own car", "Leave it at home or near another metro station. There is no public parking at the club."]],
    plan: ["Check the tee times the evening before.", "Be dropped early for the first groups, or after 10:00 for a slower day.", "Wear flat shoes. You will walk a lot.", "On Sunday, book the return for after the trophy, not for the last putt."],
    faq: [["Is there parking at the Dubai Desert Classic?", "No public parking at Emirates Golf Club, according to the organiser. Use the metro or a drop-off."], ["Which metro station is it?", "Al Fardan Exchange on the Red Line, directly outside the entrance."], PAY],
    sources: [["Hero Dubai Desert Classic", "https://www.dubaidesertclassic.com/"]],
  },
  {
    slug: "saadiyat-nights", kind: "music", name: "Saadiyat Nights", line: "Tom Jones, Janet Jackson, Lauryn Hill", photo: "/visuals/rides/abudhabi.webp",
    title: "Saadiyat Nights 2027 from Dubai: dates and the ride home",
    description: "Tom Jones on 23 January, Janet Jackson on 30 January, Lauryn Hill on 13 March. How to get to Saadiyat Nights from Dubai and home again after the show.",
    h1: "Saadiyat Nights, and home to Dubai after",
    answer: "Saadiyat Nights 2027 is an open-air concert series on Saadiyat Island, Abu Dhabi, from 22 January to 13 March. From Dubai the hard part is the way home, late at night. Book the return before you go.",
    start: "2027-01-22", end: "2027-03-13", at: { lat: 24.5457, lng: 54.4353 }, place: "Saadiyat Island, Abu Dhabi", city: "Abu Dhabi", pickup: "17:00",
    facts: [["First night", "22 January 2027"], ["Last night", "13 March 2027"], ["Where", "Saadiyat Island, Abu Dhabi"], ["Setting", "Open air"]],
    dates: [["22 January", "Kadim Al Sahir"], ["23 January", "Tom Jones"], ["30 January", "Janet Jackson"], ["13 March", "Lauryn Hill and Wyclef Jean"]],
    ways: [["A car with a driver, there and back", "The driver comes back for you at a set point after the show. Nobody in your group has to stay sober to drive."], ["Your own car", "Read the parking note that comes with your ticket before you leave."], ["Bus", "Buses reach Abu Dhabi bus station, not the island. You need a taxi at both ends, and the return is late."]],
    plan: ["Leave Dubai around 17:00 on a weekend to have dinner first.", "Agree one meeting point and one time with the driver.", "Bring a light jacket. January nights by the sea are cool.", "Walk to the meeting point during the last song if you want to beat the cars."],
    faq: [["How do I get home to Dubai after Saadiyat Nights?", "Book the return with the outbound trip. The driver waits nearby or comes back at the time you agree."], ["Is it far from Yas Island?", "They are two different islands in Abu Dhabi. Do not send your driver to Yas for a Saadiyat show."], PAY],
    sources: [["The National, list of concerts", "https://www.thenationalnews.com/arts-culture/music-stage/2026/12/29/concerts-events-uae-abu-dhabi-dubai/"], ["Visit Abu Dhabi", "https://visitabudhabi.ae/en/events/saadiyat-nights"]],
  },
  {
    slug: "calvin-harris-ushuaia", kind: "music", name: "Calvin Harris at Ushuaïa Dubai Harbour", line: "Saturday 23 January", photo: "/visuals/rides/marina.webp",
    title: "Calvin Harris Dubai 2027: getting to Ushuaïa Dubai Harbour",
    description: "Calvin Harris plays Ushuaïa Dubai Harbour Experience on Saturday 23 January 2027. How to get there, where to meet your driver and how to get home.",
    h1: "Calvin Harris, and a car waiting after",
    answer: "Calvin Harris plays Ushuaïa Dubai Harbour Experience on Saturday 23 January 2027. Dubai Harbour sits between Dubai Marina and Palm Jumeirah. Thousands of people leave at the same moment, so set your ride home before the music starts.",
    start: "2027-01-23", end: "2027-01-23", at: { lat: 25.095, lng: 55.1395 }, place: "Dubai Harbour", city: "Dubai", pickup: "17:00",
    facts: [["Date", "Saturday 23 January 2027"], ["Venue", "Ushuaïa Dubai Harbour Experience"], ["Area", "Between Dubai Marina and Palm Jumeirah"]],
    ways: [["A car with a driver", "Agree a meeting point a short walk from the gate. It gets you out faster than waiting at the exit."], ["Taxi or app", "Easy on the way in. After the show, expect a wait and a higher app price."], ["On foot", "If you stay in Dubai Marina or JBR, walking is a real option."]],
    plan: ["Check the door time and the age rule on your ticket.", "Go early and eat in Dubai Marina.", "Send your driver a pin for the meeting point while your phone still has battery.", "Leave from the pin, not from the crowd."],
    faq: [["Where is Ushuaïa Dubai Harbour?", "At Dubai Harbour, on the water between Dubai Marina and Palm Jumeirah."], ["Can the driver take several of us to different homes?", "Yes. Add extra stops when you book, so the quote covers them."], PAY],
    sources: [["Ushuaïa Dubai Harbour Experience", "https://www.ushuaiadubai.com/events/2027/calvin-harris"]],
  },
  {
    slug: "world-health-expo", kind: "show", name: "World Health Expo (Arab Health)", line: "Two venues, 25 to 28 January", photo: "/visuals/gen/chauffeur-arrivals.webp",
    title: "World Health Expo Dubai 2027: two venues and how to move between them",
    description: "World Health Expo, formerly Arab Health, is 25 to 28 January 2027 at Expo City and Dubai World Trade Centre. Which venue, metro, drive times and team cars.",
    h1: "World Health Expo: check which venue first",
    answer: "World Health Expo Dubai, the show many people still call Arab Health, runs 25 to 28 January 2027 in two places: Dubai Exhibition Centre at Expo City and Dubai World Trade Centre. They are on opposite sides of the city. Look up the hall on your booking before you give a driver an address.",
    start: "2027-01-25", end: "2027-01-28", at: DEC, place: "Dubai Exhibition Centre, Expo City", city: "Dubai", venue: "dubai-exhibition-centre", pickup: "08:00",
    facts: [["Dates", "25 to 28 January 2027"], ["Venue one", "Dubai Exhibition Centre, Expo City"], ["Venue two", "Dubai World Trade Centre"], ["Metro", "Red Line stops at both"], ["From DXB", "About 30 minutes to Expo City, 15 to the Trade Centre by taxi"]],
    ways: [["Metro", "One line joins both venues, from AED 3 a journey. It is slow from end to end but never stuck in traffic."], ["A car with a driver for the day", "Useful when you have meetings in both venues. The driver waits, and your samples stay in the car."], ["Organiser shuttles", "The organiser offers free daily shuttles with its partner hotels. Ask your hotel."]],
    plan: ["Put all your meetings for one venue on the same day if you can.", "Going to both? Allow an hour between them, more after 16:00.", "Have your badge ready on your phone.", "Flying out on 28 January? Bring your bags and go straight from the hall to the airport."],
    faq: [["Is Arab Health now World Health Expo?", "Yes. World Health Expo Dubai is the new name of Arab Health."], ["Which venue is my exhibitor in?", "The exhibitor list on the show’s own website gives the venue, hall and stand. Check it for every meeting, because the halls are split between Expo City and the Trade Centre."], ["Can you meet our team at the airport?", "Yes. Send the flight numbers and the hotel. The driver meets the group in arrivals."], PAY, TEAM],
    sources: [["World Health Expo, travel and venue", "https://www.worldhealthexpo.com/events/healthcare/dubai/overview/travel-venue/"]],
  },
  {
    slug: "idex", kind: "show", name: "IDEX and NAVDEX", line: "ADNEC, 25 to 29 January", photo: "/visuals/rides/arrivals.webp",
    title: "IDEX 2027 from Dubai: drop-off points, hours and transport",
    description: "IDEX and NAVDEX are at ADNEC, Abu Dhabi, 25 to 29 January 2027, 9:00 to 17:00. Where cars can drop you, the free park and ride, and cars from Dubai.",
    h1: "IDEX from Dubai: know your drop-off point",
    answer: "IDEX and NAVDEX run 25 to 29 January 2027 at ADNEC Centre Abu Dhabi, 9:00 to 17:00. You cannot simply be dropped at the door. Without a parking sticker, the organiser sends cars to a park and ride, and taxis to Point F or Marina Car Park D. Print your badge at home.",
    start: "2027-01-25", end: "2027-01-29", at: ADNEC, place: "ADNEC Centre Abu Dhabi", city: "Abu Dhabi", venue: "adnec", pickup: "06:30",
    facts: [["Dates", "25 to 29 January 2027"], ["Open", "9:00 to 17:00"], ["Dropped off by car", "Park and ride points"], ["By taxi or app", "Point F or Marina Car Park D"], ["Badge", "Print it at home"]],
    ways: [["A car with a driver from Dubai", "We take you to the park and ride point for your side of the city, and collect you from the same place."], ["Park and ride", "The points are Sheikh Zayed Grand Mosque, Nation Towers and Sas Al Nakhl. You can park there or be dropped there."], ["Taxi, Uber or Careem", "Ask for Point F, in the embassies area, or Marina Car Park D."], ["With a sticker", "Green goes to Car Park A, red to B, blue to D and yellow to E."]],
    plan: ["Register, then print your badge at home. The organiser asks everyone to do this.", "From Dubai, Sas Al Nakhl or the Grand Mosque is the natural point.", "Leave Dubai around 6:30 to walk in at opening time.", "Meet the driver at the same point you were dropped at."],
    faq: [["Where can a private car drop me at IDEX?", "If you have no parking sticker, at one of three park and ride points: Sheikh Zayed Grand Mosque, Nation Towers or Sas Al Nakhl. The organiser lists these for people who drive or are dropped off."], ["Where do taxis stop?", "Point F, in the embassies area, or Marina Car Park D."], ["Can I stay in Dubai and go every day?", "Yes, many teams do. Book the same driver for all five days so the pick-up time and the drop-off point do not change."], PAY, TEAM],
    sources: [["IDEX, plan your visit", "https://www.idexuae.ae/en/why-visit/plan-your-visit"], ["IDEX", "https://www.idexuae.ae/"]],
  },
  {
    slug: "rak-half-marathon", kind: "sport", name: "RAK Half Marathon", line: "Al Marjan Island, 30 January", photo: "/visuals/trips/al-marjan-island.webp",
    title: "RAK Half Marathon 2027: getting there from Dubai on race morning",
    description: "Ras Al Khaimah Half Marathon is on Al Marjan Island, Saturday 30 January 2027. Race pack dates in Dubai, when to leave and rides for runners.",
    h1: "From Dubai to the RAK start line",
    answer: "The Ras Al Khaimah Half Marathon is on Saturday 30 January 2027 on Al Marjan Island. The half marathon is listed for 7:00, so from Dubai you leave around 4:30. You cannot collect your number on race day. The Dubai collection is on 25 and 26 January only.",
    start: "2027-01-30", end: "2027-01-30", at: { lat: 25.6811, lng: 55.7433 }, place: "Al Marjan Island", city: "Ras Al Khaimah", pickup: "04:30",
    facts: [["Race day", "Saturday 30 January 2027"], ["Half marathon", "7:00, check your race email"], ["Race pack in Dubai", "25 and 26 January, 10:00 to 20:00"], ["Dubai collection point", "The Agenda, Dubai Media City"], ["Race pack in RAK", "28 and 29 January, 10:00 to 20:00"]],
    ways: [["A car with a driver on race morning", "Sleep on the way. The driver waits and brings you home when you are done."], ["Stay the night before", "The calmest choice. Book a drop on Friday and a pick-up on Saturday."], ["Your own car", "Parking details come from the organiser close to the day. Driving home after 21 km is the hard part."]],
    plan: ["Collect your number in Dubai on 25 or 26 January.", "Leave Dubai around 4:30 for a 7:00 start.", "Agree the meeting point before you hand in your phone.", "Allow up to 40 minutes after the finish for your medal, water and bag."],
    faq: [["Can I collect my number on race day?", "No. Registration closes at 20:00 on Friday 29 January and the organiser gives out no numbers after that."], ["Can our running club share a van?", "Yes. Send the number of runners and one or two pick-up points. One van is simpler than five cars at five in the morning."], PAY],
    sources: [["RAK Half Marathon, questions", "https://rakhalfmarathon.com/faq/"], ["RAK events calendar, start times", "https://rakcalendar.ae/events/ras-al-khaimah-half-marathon-2027/"]],
  },
  {
    slug: "gulfood", kind: "show", name: "Gulfood", line: "Two venues, 15 to 19 March", photo: "/visuals/rides/chauffeur.webp",
    title: "Gulfood 2027: new March dates, two venues and how to get around",
    description: "Gulfood 2027 is 15 to 19 March at Dubai World Trade Centre and Expo City, not in January. How to get to each venue and move a buying or stand team.",
    h1: "Gulfood is in March this year",
    answer: "Gulfood 2027 runs 15 to 19 March at Dubai World Trade Centre and at Expo City. Last year it was in January, so check your flights. Your exhibitor list tells you which venue each stand is in. Plan one venue per day.",
    start: "2027-03-15", end: "2027-03-19", at: DWTC, place: "Dubai World Trade Centre", city: "Dubai", venue: "dubai-world-trade-centre", pickup: "09:00",
    facts: [["Dates", "15 to 19 March 2027"], ["Venue one", "Dubai World Trade Centre"], ["Venue two", "Expo City Dubai"], ["Metro", "Red Line stops at both"]],
    ways: [["Metro", "The Red Line stops at both venues. Best for one person with a small bag."], ["A car with a driver for the day", "Good for buyers with meetings in both venues, and for samples that need to stay cool and out of your hands."], ["A van for the team", "One pick-up at the hotel each morning, one after closing."]],
    plan: ["Split your meetings by venue, then by day.", "Exhibitors: book the five days together so you keep the same driver.", "Bring a cool box if you carry samples.", "Leave before 17:00 or after 19:00 to miss the worst traffic."],
    faq: [["When is Gulfood 2027?", "15 to 19 March 2027. The 2026 edition was in January."], ["Where is Gulfood 2027?", "In two places: Dubai World Trade Centre on Sheikh Zayed Road and Expo City Dubai."], PAY, TEAM],
    sources: [["Gulfood", "https://www.gulfood.com/"], ["Dubai World Trade Centre, Gulfood", "https://www.dwtc.com/en/events/gulfood-exhibition-2027/"]],
  },
  {
    slug: "untold-dubai", kind: "music", name: "Untold Dubai", line: "Three nights, 19 to 21 March", photo: "/visuals/gen/highway-night.webp",
    title: "Untold Dubai 2027: how to get to Dubai Parks and home at night",
    description: "Untold Dubai is at Dubai Parks and Resorts, 19 to 21 March 2027. It is far from the city and ends in the early hours. Rides there and home for groups.",
    h1: "Three nights at Untold, three rides home",
    answer: "Untold Dubai is at Dubai Parks and Resorts from 19 to 21 March 2027. The parks are on the road to Abu Dhabi, well past Jebel Ali, and the music goes on into the early hours. Sort the ride home first, then the outfit.",
    start: "2027-03-19", end: "2027-03-21", at: { lat: 24.9206, lng: 55.0051 }, place: "Dubai Parks and Resorts", city: "Dubai", pickup: "18:00",
    facts: [["Dates", "19 to 21 March 2027"], ["Venue", "Dubai Parks and Resorts"], ["Ends", "In the early hours"]],
    ways: [["A van for your group", "Split between friends, with one pick-up point and one time to go home."], ["Taxi or app", "Fine on the way there. At 3 in the morning everyone wants the same cars."], ["Your own car", "Only if someone stays sober all night."]],
    plan: ["Choose one home or one metro station as the group’s pick-up.", "Agree the time to leave before the first act.", "Save the driver’s number on two phones.", "Coming from Abu Dhabi? You are closer than most of Dubai."],
    faq: [["Can we book all three nights?", "Yes. Choose three nights in one request and you get one quote."], PAY],
    sources: [["Untold Dubai", "https://untold.ae/"]],
  },
  {
    slug: "adnec", kind: "venue", name: "ADNEC Centre Abu Dhabi", line: "The big halls in Abu Dhabi", photo: "/visuals/rides/abudhabi.webp",
    title: "How to get to ADNEC from Dubai: car, bus, parking and drop-off",
    description: "ADNEC Centre Abu Dhabi from Dubai: real drive times and tolls from your area, which car park to use, the bus and a car with a driver for the day.",
    h1: "Dubai to ADNEC and back in one day",
    answer: "ADNEC Centre is on Al Khaleej Al Arabi Street in Abu Dhabi. No metro reaches it and the Dubai bus stops at Abu Dhabi bus station, so you still need a second ride. A car from your door is the direct way. Zayed International Airport is about 15 minutes away.",
    at: ADNEC, place: "ADNEC Centre Abu Dhabi", city: "Abu Dhabi", pickup: "07:00",
    facts: [["Street", "Al Khaleej Al Arabi Street"], ["Nearest airport", "Abu Dhabi (AUH), about 15 minutes"], ["City bus", "040, every day"], ["Taxi in Abu Dhabi", "600 53 53 53"]],
    ways: [["A car with a driver", "Door to door. Keep the same car for the day and leave your bags in it."], ["Bus from Dubai", "RTA bus E101 runs from Ibn Battuta to Abu Dhabi bus station in about 1 hour 45. Then take a taxi or city bus 040."], ["Your own car", "Car Park A is by the Aloft hotel and the ICC. B is by Andaz Capital Gate. D and E are by Marina Hall."], ["Taxi home", "Taxis wait at the Aloft Hotel entrance next to the halls."]],
    dates: [["12 to 14 January", "World Future Energy Summit"], ["25 to 29 January", "IDEX and NAVDEX"]],
    plan: ["Check which hall or gate your show uses.", "Leave Dubai two hours before you need to be inside. Traffic into Abu Dhabi builds after 7:00.", "Agree a meeting point. The Aloft entrance is easy to find on normal show days.", "Leave ten minutes before closing if you can."],
    faq: [["Is there a metro to ADNEC?", "No. Abu Dhabi has no metro. City bus 040 stops at ADNEC every day of the week."], ["Which ADNEC car park is best?", "A for the ICC and Aloft side, B for Capital Gate, D or E for Marina Hall. Big shows may give each one to sticker holders, so read the show’s own page first."], PAY, TEAM],
    sources: [["ADNEC, getting here", "https://www.adnec.ae/en/visit/getting-here"], ["RTA, intercity buses", "https://www.rta.ae/wps/portal/rta/ae/home/promotion/intercity-e-ticketing"]],
  },
  {
    slug: "dubai-world-trade-centre", kind: "venue", name: "Dubai World Trade Centre", line: "The halls on Sheikh Zayed Road", photo: "/visuals/rides/night.webp",
    title: "Dubai World Trade Centre: how to get there, metro and drop-off",
    description: "Getting to Dubai World Trade Centre for an exhibition: metro, drive times and tolls from your area, and cars or vans for exhibitors and visiting teams.",
    h1: "To the Trade Centre, bags and all",
    answer: "Dubai World Trade Centre is on Sheikh Zayed Road with its own Red Line metro station. By taxi it is about 15 minutes from DXB, by metro about 20. Take the metro if you are alone. Take a car if you are a group or carry a stand. Some shows also use Expo City, so check your hall.",
    at: DWTC, place: "Dubai World Trade Centre", city: "Dubai", pickup: "09:00",
    facts: [["Metro", "World Trade Centre, Red Line"], ["From DXB by taxi", "About 15 minutes"], ["From DXB by metro", "About 20 minutes"], ["Parking", "On site, busy on show days"]],
    ways: [["Metro", "The station is next to the halls. Nothing beats it on a busy show day."], ["A car with a driver", "For groups, boxes and areas with no metro, such as JVC, Arabian Ranches and Silicon Oasis."], ["Your own car", "There is parking on site. Come before 9:30 on show days."]],
    dates: [["12 to 14 January", "Intersec, and Light Middle East"], ["25 to 28 January", "World Health Expo, with Expo City"], ["15 to 19 March", "Gulfood, with Expo City"]],
    plan: ["Check that your show is here and not at Expo City.", "Ask for the drop at the hall you need. The site is large.", "Choose a meeting point one street away for the way home.", "Avoid leaving between 17:00 and 19:00."],
    faq: [["Is the Trade Centre the same as Dubai Exhibition Centre?", "No. Dubai Exhibition Centre is at Expo City, on the other side of Dubai. The same company runs both, and some shows use both."], ["Can the driver wait during the show?", "Yes. Choose the full day and the car stays with you."], PAY, TEAM],
    sources: [["World Health Expo, travel and venue", "https://www.worldhealthexpo.com/events/healthcare/dubai/overview/travel-venue/"], ["Dubai World Trade Centre", "https://www.dwtc.com/en/events/"]],
  },
  {
    slug: "dubai-exhibition-centre", kind: "venue", name: "Dubai Exhibition Centre", line: "Expo City", photo: "/visuals/gen/metro-pickup.webp",
    title: "Dubai Exhibition Centre, Expo City: how to get there",
    description: "Dubai Exhibition Centre is at Expo City, not on Sheikh Zayed Road. Metro stop, drive times and tolls from your area, and cars for visitors and teams.",
    h1: "Expo City is further than you think",
    answer: "Dubai Exhibition Centre is inside Expo City, in the south of Dubai. The Red Line metro runs there and stops at Expo 2020 station, by Entrance 1. From DXB allow about 45 minutes by metro or 30 by taxi without traffic. It is not the Trade Centre.",
    at: DEC, place: "Dubai Exhibition Centre, Expo City", city: "Dubai", pickup: "08:30",
    facts: [["Metro", "Expo 2020, Red Line"], ["From DXB by taxi", "About 30 minutes"], ["From DXB by metro", "About 45 minutes"], ["Closest airport", "Al Maktoum (DWC)"]],
    ways: [["Metro", "Check that your train goes to Expo 2020. The Red Line splits after Jebel Ali."], ["A car with a driver", "Quickest from JVC, Dubai Hills and Arabian Ranches, where the metro means a long way round."], ["Your own car", "There is parking on site. Follow the signs for your show, not for the attractions."]],
    dates: [["25 to 28 January", "World Health Expo, with the Trade Centre"], ["15 to 19 March", "Gulfood, with the Trade Centre"]],
    plan: ["Read the venue on your ticket: Expo City or Trade Centre.", "From Deira or Downtown allow an hour in the morning.", "Ask for Entrance 1 if you are meeting someone from the metro.", "Going on to Abu Dhabi after? You are already on the right side of Dubai."],
    faq: [["Is Dubai Exhibition Centre near the airport?", "It is close to Al Maktoum airport (DWC). It is far from DXB, the main airport."], ["Which metro station is it?", "Expo 2020, at the end of the Red Line branch."], PAY, TEAM],
    sources: [["World Health Expo, travel and venue", "https://www.worldhealthexpo.com/events/healthcare/dubai/overview/travel-venue/"], ["Dubai Exhibition Centre", "https://www.dubaiexhibitioncentre.com/en/getting-here"]],
  },
  {
    slug: "coca-cola-arena", kind: "venue", name: "Coca-Cola Arena", line: "Concerts and basketball, City Walk", photo: "/visuals/rides/night.webp",
    title: "Coca-Cola Arena: drop-off, parking fees, metro and what’s on",
    description: "Where cars drop you at Coca-Cola Arena, what parking costs, which metro to take, the shows in January to March 2027, and how to get home after.",
    h1: "Coca-Cola Arena, from your door to door A",
    answer: "Cars drop you right in front of the main entrances, A, B and C. The nearest metro is Dubai Mall/Burj Khalifa on the Red Line, a short walk. Parking is limited, paid by the hour, and leaving a car overnight costs AED 200.",
    at: { lat: 25.2046, lng: 55.2656 }, place: "Coca-Cola Arena, City Walk", city: "Dubai", pickup: "18:30",
    facts: [["Drop-off", "In front of entrances A, B and C"], ["Metro", "Dubai Mall/Burj Khalifa, Red Line"], ["Car parks", "P2 and P4, paid by the hour"], ["Overnight", "Not allowed, AED 200 a night"], ["Valet", "None"]],
    ways: [["A car with a driver", "Dropped at the door, collected at a point you agree. The arena holds 17,000 people, so do not plan to meet at the exit."], ["Metro", "A short walk to the station. Check the last train before a late show."], ["Your own car", "Spaces are first come, first served. The fee goes to your Salik account."]],
    dates: [["6 January", "Kino Band"], ["8, 10 and 12 January", "Dubai Basketball home games"], ["16 January", "Majid Al Mohandis"], ["22 and 23 January", "Dubai Darts Masters"], ["29 January", "Ramy Sabry"], ["30 January", "Rishab Rikhiram Sharma"], ["31 January", "Yeng Constantino"], ["7 February", "Aditya Gadhvi"], ["27 March", "Rahat Fateh Ali Khan"]],
    plan: ["Be dropped an hour before the show. The bag check takes time.", "Agree a meeting point in City Walk, a few minutes from the doors.", "Have dinner in City Walk after the show and leave when the roads clear.", "If you drove, take the car home. Overnight parking is charged."],
    faq: [["Where is the drop-off at Coca-Cola Arena?", "In front of the main entrances A, B and C. The arena keeps a zone there for drop-off only."], ["How much is parking at Coca-Cola Arena?", "The arena lists AED 6 to 12 an hour on days without an event. On event days the rate is shown on site. Any part of an hour counts as a full hour."], ["Is there valet parking?", "No."], PAY],
    sources: [["Coca-Cola Arena, plan your visit", "https://about.coca-cola-arena.com/plan-your-visit"], ["Coca-Cola Arena, questions", "https://about.coca-cola-arena.com/frequently-asked-questions"], ["Coca-Cola Arena, events", "https://www.coca-cola-arena.com/"]],
  },
  {
    slug: "etihad-arena", kind: "venue", name: "Etihad Arena", line: "Yas Bay, Abu Dhabi", photo: "/visuals/trips/yas-island.webp",
    title: "Etihad Arena from Dubai: how to get there and home after the show",
    description: "Etihad Arena is on Yas Bay, Abu Dhabi. Drive times from Dubai, free parking on event days, the 2027 shows and a car that brings you home after.",
    h1: "Etihad Arena and home the same night",
    answer: "Etihad Arena is on Yas Bay, on Yas Island in Abu Dhabi. That is the Dubai side of the city, so it is closer than people expect. Parking is free on event days. If you do not want to drive home at midnight, book a car there and back.",
    at: YAS_BAY, place: "Etihad Arena, Yas Bay", city: "Abu Dhabi", pickup: "17:30",
    facts: [["Where", "Yas Bay, Yas Island"], ["Nearest airport", "Abu Dhabi (AUH), next to Yas Island"], ["Parking", "Free on event days"], ["On the island", "Free Yas Express shuttles"]],
    ways: [["A car with a driver, there and back", "Leave after work, eat at Yas Bay, see the show, sleep on the way home."], ["Your own car", "P1, P2, the Lifestyle car park and the Yas Bay multi-storey are free on event days. The queue to leave is the price."], ["Bus", "Buses from Dubai end in the city, not on Yas. Late shows end after most of them."]],
    dates: [["9 January", "Kevin Bridges"], ["15 January", "Ebru Gündeş"], ["24 January", "Ludovico Einaudi"], ["31 January", "Whitney Cummings, and Paul Smith"], ["5 and 6 February", "Harry Potter film concerts"], ["10 to 28 March", "The Phantom of the Opera"], ["2 April", "Enhypen"], ["10 April", "The Lord of the Rings in concert"]],
    plan: ["From Dubai, leave three hours before the show if you want dinner first.", "Look at your ticket for the entrance and the car park.", "Agree a meeting point on the Yas Bay waterfront.", "Stay for a coffee while the car parks empty."],
    faq: [["Is Etihad Arena in Dubai?", "No. It is on Yas Island in Abu Dhabi. Do not mix it up with Etihad Park, the open-air venue on the same island."], ["Is parking free at Etihad Arena?", "Yes, on official event days, in P1, P2, Lifestyle and the Yas Bay multi-storey."], ["Can we make a day of it on Yas Island?", "Yes. Book the full day for the theme parks or Yas Mall, then the show."], PAY],
    sources: [["Etihad Arena, directions and parking", "https://www.etihadarena.ae/en/plan-your-visit/direction-and-parking"], ["The National, list of concerts", "https://www.thenationalnews.com/arts-culture/music-stage/2026/12/29/concerts-events-uae-abu-dhabi-dubai/"]],
  },
  {
    slug: "global-village", kind: "venue", name: "Global Village", line: "Open every night until May", photo: "/visuals/gen/family-van.webp",
    title: "How to go to Global Village: bus, metro, taxi or your own driver",
    description: "Global Village opens at 16:00 every day. The bus from Union, Al Ghubaiba, Al Rashidiya and Mall of the Emirates, drive times from your area, and rides home.",
    h1: "Global Village, and a ride home with the kids asleep",
    answer: "Global Village has no metro station. Take the metro to Union, Al Ghubaiba, Al Rashidiya or Mall of the Emirates, then the direct RTA bus. Or go by car from your door. It opens at 16:00 every day and closes at midnight, or 1:00 from Thursday to Saturday.",
    at: { lat: 25.0709, lng: 55.3069 }, place: "Global Village, Dubai", city: "Dubai", pickup: "16:30",
    facts: [["Season", "14 October 2026 to May 2027"], ["Sunday to Wednesday", "16:00 to midnight"], ["Thursday to Saturday, and holidays", "16:00 to 1:00"], ["Metro", "None, use a bus"]],
    ways: [["Bus 102", "From Al Rashidiya, by Centrepoint metro station."], ["Bus 103", "From Union."], ["Bus 104", "From Al Ghubaiba."], ["Bus 106", "From Mall of the Emirates."], ["A car with a driver", "Best with small children, grandparents or shopping bags, and from Sharjah, Ajman or Abu Dhabi."]],
    plan: ["Go from Sunday to Wednesday if you can. It is quieter.", "Arrive at opening time, before the car parks fill.", "Buy tickets online before you leave home.", "Agree a gate and a time for the way home. The place is big and phones run out."],
    faq: [["How do I go to Global Village by metro?", "Ride to Union, Al Ghubaiba, Centrepoint or Mall of the Emirates, then take bus 103, 104, 102 or 106. There is no station at Global Village."], ["Can I go to Global Village from Sharjah or Abu Dhabi?", "Yes. By public transport you first come into Dubai and then take one of the four buses. A car from your door goes straight there."], ["What time does Global Village close?", "Midnight from Sunday to Wednesday, 1:00 from Thursday to Saturday and on public holidays."], PAY],
    sources: [["Global Village, plan your visit", "https://www.globalvillage.ae/en/plan-your-visit"], ["Global Village by bus, travel guide", "https://friendsguidetravels.com/blog/global-village-by-bus/"]],
  },
  {
    slug: "exhibition-team-transport", kind: "team", name: "Exhibition team transport", line: "One van for the stand team, every day", photo: "/visuals/rides/van.webp",
    title: "Exhibition transport in Dubai and Abu Dhabi for stand teams",
    description: "Move your exhibition team between hotel, hall and airport every day of the show. Cars, vans and minibuses with a driver at DWTC, Expo City and ADNEC.",
    h1: "Your stand team, on time every morning",
    answer: "One request covers the whole show: airport arrivals, the hotel run every morning, the way back every evening, client dinners and the flights home. Send the team size, the hotel and the show dates. You get one quote and one person to message.",
    at: DWTC, place: "Dubai World Trade Centre", city: "Dubai", pickup: "08:00",
    facts: [["Halls", "Trade Centre, Expo City and ADNEC"], ["Group", "From one person to a minibus"], ["You send", "Team size, hotel, show dates"], ["You get", "One quote for all the days"]],
    ways: [["One van, two runs a day", "The usual choice for 4 to 7 people in one hotel."], ["A minibus", "For 8 or more, or for two hotels on one road."], ["A car that stays with you", "For the manager who has meetings away from the stand."], ["Metro cards and a car for the boxes", "The cheapest mix at the Trade Centre: people take the metro and samples go by car."]],
    plan: ["Set-up day: the team and the boxes go early.", "Show days: arrive an hour before the doors open.", "Evenings: one fixed time for the van, one car for whoever stays late.", "Last day: bags in the van in the morning, hall to airport in the evening."],
    faq: [["When should we book?", "As soon as you have the hotel. In late January IDEX and World Health Expo are in the same week, so vans are in demand in both cities."], ["Our people arrive on different flights. Is that a problem?", "No. Send the list of flight numbers. We group those that land close together."], ["Can we stay in Dubai for a show in Abu Dhabi?", "Yes. Plan on leaving about two hours before you must be in the hall, every day."], PAY],
    sources: [],
  },
];

export const EVENT_BY_SLUG = new Map(EVENT_RIDES.map((e) => [e.slug, e]));
export const isOver = (e: EventRide, now = Date.now()) => !!e.end && now > Date.parse(`${e.end}T23:59:00+04:00`);
export const VENUES = EVENT_RIDES.filter((e) => e.kind === "venue");
export const upcoming = (now = Date.now()) => EVENT_RIDES.filter((e) => e.start && !isOver(e, now)).sort((a, b) => a.start!.localeCompare(b.start!));

const day = (iso: string, month = true) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", ...(month ? { month: "long" } : {}), timeZone: "UTC" });
export function dateLine(e: EventRide): string {
  if (!e.start || !e.end) return "";
  if (e.start === e.end) return day(e.start);
  return e.start.slice(0, 7) === e.end.slice(0, 7) ? `${day(e.start, false)} to ${day(e.end)}` : `${day(e.start)} to ${day(e.end)}`;
}

/** Shows at the same venue first, then whatever is next. */
export const relatedEvents = (e: EventRide, n = 4) =>
  [...EVENT_RIDES.filter((x) => x.slug !== e.slug && !isOver(x) && (x.venue === e.slug || x.slug === e.venue || (!!e.venue && x.venue === e.venue))), ...upcoming().filter((x) => x.slug !== e.slug), ...VENUES.filter((x) => x.slug !== e.slug)]
    .filter((x, i, a) => a.indexOf(x) === i)
    .slice(0, n);

/** Events matching plain words, best first (AI assistants and site search). */
export function findEvents(query: string): EventRide[] {
  const skip = new Set(["dubai", "abu", "dhabi", "the", "and", "for", "from", "how", "get", "ride", "car", "taxi", "driver", "event", "events", "exhibition", "exhibitions", "transport", "centre", "center", "with", "2027", "january", "march", "expo"]);
  const words = query.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9\s-]/g, " ").split(/[\s-]+/).filter((w) => w.length > 2 && !skip.has(w));
  const live = EVENT_RIDES.filter((e) => !isOver(e));
  if (!words.length) return upcoming();
  return live
    .map((e) => {
      const name = `${e.name} ${e.slug} ${e.place}`.toLowerCase();
      const body = `${e.answer} ${(e.dates ?? []).flat().join(" ")}`.toLowerCase();
      return { e, s: words.reduce((n, w) => n + (name.includes(w) ? 5 : body.includes(w) ? 1 : 0), 0) };
    })
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .map((x) => x.e);
}
