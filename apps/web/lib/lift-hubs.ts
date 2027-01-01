/**
 * Car lift pages by workplace: /car-lift/to/<slug>. People search "car lift to Jebel Ali" as often as "from Deira".
 * Distances, minutes and Salik gates come from lib/geo.ts. Only write here what is true for that one place.
 */
export interface LiftHub {
  slug: string;
  name: string;
  title: string;
  description: string;
  h1: string;
  answer: string;
  at: { lat: number; lng: number };
  /** Home areas (place keys) people travel from. */
  from: string[];
  drop: string;
  hours: string;
  transit: string;
  faq: [string, string][];
}

export const LIFT_HUBS: LiftHub[] = [
  {
    slug: "abu-dhabi", name: "Abu Dhabi", at: { lat: 24.4538, lng: 54.3774 },
    title: "Car lift Dubai to Abu Dhabi: monthly seat or private car", description: "Live in Dubai and work in Abu Dhabi? A monthly car lift from your area, with drive times, tolls, the bus compared and how to share the cost.",
    h1: "Live in Dubai, work in Abu Dhabi",
    answer: "A monthly car lift from Dubai to Abu Dhabi picks you up at the same time every working day and brings you home. Where you live matters most: Dubai Marina, JLT and Discovery Gardens are on the right side of the city. Deira adds about 20 minutes each way, and more in traffic.",
    from: ["marina", "jlt", "discovery-gardens", "al-barsha", "business-bay", "al-nahda", "deira", "international-city"],
    drop: "Abu Dhabi is wide. The Corniche, Al Reem, Khalifa City, Mussafah and Yas are different trips, so tell us the building, not only the city.",
    hours: "For a 9:00 start, most cars leave Dubai between 6:30 and 7:00. The road home is busiest from 17:00 until you pass Jebel Ali.",
    transit: "RTA bus E101 runs from Ibn Battuta to Abu Dhabi bus station, about 1 hour 45 and AED 25 each way. It is good value if you live near Ibn Battuta and work near the bus station. If not, add a ride at each end.",
    faq: [["Is it better to move to Abu Dhabi?", "Do the sums on time first. Two trips a day can take three hours. If you go five days a week, compare the monthly lift with a room nearer to work. If you go two or three days, staying in Dubai often makes sense."], ["Can I book only two or three days a week?", "Yes. Write your days in the note and the quote follows them."]],
  },
  {
    slug: "jebel-ali", name: "Jebel Ali and JAFZA", at: { lat: 25.0125, lng: 55.107 },
    title: "Car lift to Jebel Ali and JAFZA: monthly pick and drop", description: "Monthly car lift to Jebel Ali Free Zone and the industrial area from Deira, Karama, Al Nahda, Sharjah and more. Drive times, tolls, gates and shift hours.",
    h1: "To Jebel Ali for your shift, and back",
    answer: "A car lift to Jebel Ali takes you from your street to your gate, before your shift and after it. The free zone is large, so the gate and the building matter as much as the home address. Early and late shifts are normal here.",
    from: ["karama", "deira", "al-nahda", "international-city", "al-nahda-sharjah", "al-barsha", "discovery-gardens", "marina"],
    drop: "Send your company name and gate. JAFZA North and South are on two sides of Sheikh Zayed Road, and the wrong one can cost you 20 minutes.",
    hours: "For an 8:00 start from Deira or Karama, plan to leave around 6:30. From Sharjah, before 6:00.",
    transit: "The Red Line runs along Sheikh Zayed Road, but most warehouses are far from a station. Check for a company bus from the station before you pay for a lift.",
    faq: [["Do you do night shifts in Jebel Ali?", "Ask us with your exact hours. Shared seats need other people on the same shift. A private car can follow any shift."], ["Can a company book for its staff?", "Yes. Send the number of people, the areas they live in and the shift times. One van for one area costs less per person than separate seats."]],
  },
  {
    slug: "dubai-investments-park", name: "Dubai Investments Park", at: { lat: 25.0065, lng: 55.155 },
    title: "Car lift to DIP 1 and DIP 2: monthly pick and drop", description: "Monthly car lift to Dubai Investments Park from Karama, Satwa, Al Qusais, Al Warqa and Sharjah. DIP 1 or DIP 2, drive times, tolls and hours.",
    h1: "To DIP and home, every working day",
    answer: "A car lift to Dubai Investments Park runs from your area to DIP 1 or DIP 2 and back each working day. Say which one when you book. They share a name, but not a road.",
    from: ["karama", "al-satwa", "al-qusais", "al-warqa", "international-city", "al-nahda-sharjah", "discovery-gardens", "al-barsha"],
    drop: "DIP 1 and DIP 2 are next to each other but some way apart by road. Send a pin of your gate.",
    hours: "For 8:00, leave Al Qusais or Karama around 6:45. From Sharjah, around 6:00.",
    transit: "There is a Red Line station called Dubai Investment Park on the Expo branch. It works if your office is near it. For the warehouses, you need another ride.",
    faq: [["Is it cheaper to live near DIP?", "Often, once you add transport. Rooms in Discovery Gardens and Dubai South are close. Compare the rent with the lift before you decide."], ["Do cars go to both DIP 1 and DIP 2?", "Yes, but a shared car may stop at the other one first. Ask for the order of stops."]],
  },
  {
    slug: "business-bay", name: "Business Bay", at: { lat: 25.1857, lng: 55.2723 },
    title: "Car lift to Business Bay from Sharjah, Ajman and Dubai", description: "Monthly car lift to Business Bay from Al Nahda, Al Taawun, Ajman, International City and Silicon Oasis. Drive times, tolls and pick-up hours by area.",
    h1: "To your Business Bay tower by nine",
    answer: "A monthly car lift to Business Bay is most useful from Sharjah, Ajman, International City and Silicon Oasis, where there is no direct metro. If you live near the Red Line, the metro is usually quicker.",
    from: ["al-nahda-sharjah", "al-taawun", "al-nuaimiya", "international-city", "dso", "al-nahda", "deira", "jvc"],
    drop: "Give the tower name. Streets in Business Bay are one way in many places, so one block can mean ten minutes.",
    hours: "For 9:00: leave Al Taawun around 6:40, International City around 7:45. Leaving work at 18:00 is the slowest time of the day.",
    transit: "Business Bay has its own Red Line station. From Sharjah, a bus to Union and then the metro is the cheapest way, with a change and a walk.",
    faq: [["Is the car lift or the metro better?", "The metro, if you live and work within a walk of the Red Line. The car lift, if one end is in Sharjah, Ajman, International City or Silicon Oasis."], ["My office is in Downtown. Is it the same car?", "Often yes. Downtown is next door. Say so when you book and we plan both stops."]],
  },
  {
    slug: "jlt", name: "JLT and Dubai Marina", at: { lat: 25.0757, lng: 55.1436 },
    title: "Car lift to JLT and Dubai Marina: monthly pick and drop", description: "Monthly car lift to JLT, Dubai Marina and JBR from Deira, Al Nahda, International City and Sharjah. Drive times, tolls, metro compared and hours.",
    h1: "Across the city to JLT and the Marina",
    answer: "A car lift to JLT or Dubai Marina is a long daily trip from the old side of Dubai. It suits people in Al Nahda, International City and Sharjah, and hotel and restaurant staff whose shift ends after the last train.",
    from: ["al-nahda", "international-city", "deira", "al-nahda-sharjah", "karama", "dso", "jvc", "al-quoz"],
    drop: "In JLT give the cluster letter. In the Marina give the tower and the side, the water or the Sheikh Zayed Road side.",
    hours: "For 9:00: leave Deira around 7:30, International City around 7:30 and Al Nahda in Sharjah around 6:45.",
    transit: "The Red Line stops at DMCC and Sobha Realty, and a footbridge joins both sides. From Deira the train is the better choice in rush hour.",
    faq: [["I finish work after midnight. Can I get a lift?", "Tell us your days and finish time. A late shared seat needs people on the same hours. If there are none, we quote a private car."], ["Do you stop in Media City and Internet City too?", "Yes, they are on the way. See the car lift to Dubai Internet City."]],
  },
  {
    slug: "dubai-internet-city", name: "Internet City and Media City", at: { lat: 25.0955, lng: 55.158 },
    title: "Car lift to Dubai Internet City and Media City, monthly", description: "Monthly car lift to Internet City, Media City, Knowledge Park and Barsha Heights from Sharjah, DIP, International City and Al Nahda. Times and tolls.",
    h1: "To Internet City without the morning maths",
    answer: "A car lift to Dubai Internet City, Media City or Barsha Heights saves the change of bus and train from Sharjah, International City and DIP. Offices here often start at different times, so your hours decide which car fits.",
    from: ["al-nahda-sharjah", "al-nahda", "international-city", "dubai-investments-park", "dso", "deira", "jvc", "discovery-gardens"],
    drop: "Give the building number and the side of Sheikh Zayed Road. Barsha Heights is on one side, Internet City on the other.",
    hours: "For 9:00: leave Al Nahda in Sharjah around 6:45 and International City around 7:30. If your office lets you start at 10:00, ask for it. The road is much better.",
    transit: "Dubai Internet City is on the Red Line. The walk from the station is easy for the first buildings and long for the last ones.",
    faq: [["Can I share with a colleague?", "Yes, and it usually lowers what each of you pays. Book together and give both addresses."], ["I work from home two days a week. Do I pay for the full month?", "Tell us your office days first. The quote is made for those days."]],
  },
  {
    slug: "al-quoz", name: "Al Quoz", at: { lat: 25.133, lng: 55.233 },
    title: "Car lift to Al Quoz: monthly pick and drop from your area", description: "Monthly car lift to Al Quoz industrial areas 1 to 4 from Sharjah, Deira, International City and Al Nahda. Drive times, tolls and early starts.",
    h1: "To Al Quoz, right to the workshop",
    answer: "A car lift to Al Quoz matters because the metro runs along its edge and most workshops, studios and warehouses are deep inside. You are dropped at the gate and not at a station 30 minutes away on foot.",
    from: ["al-nahda-sharjah", "al-taawun", "deira", "international-city", "al-nahda", "karama", "jvc", "al-warqa", "al-nuaimiya"],
    drop: "Say which one: Al Quoz 1, 2, 3 or 4, industrial or residential. A pin is better than an address here.",
    hours: "Many workshops start at 8:00. Leave Deira around 7:00 and Sharjah around 6:15.",
    transit: "The Red Line passes along Sheikh Zayed Road. Buses go inside Al Quoz, but in summer the walk at the end is hard.",
    faq: [["Do you go on Saturdays?", "Yes, if you ask for it. Many Al Quoz teams work six days, so say so when you book and the quote covers them."], ["Is there housing in Al Quoz?", "Yes. Al Quoz has rooms and shared places, and walking to work beats any car. Compare before you book a lift."]],
  },
  {
    slug: "dubai-silicon-oasis", name: "Dubai Silicon Oasis", at: { lat: 25.1212, lng: 55.3773 },
    title: "Car lift to Dubai Silicon Oasis: monthly pick and drop", description: "Monthly car lift to Dubai Silicon Oasis and Academic City from Sharjah, Al Nahda, International City and Deira. No metro there, so times and tolls matter.",
    h1: "Silicon Oasis has no metro. You have a seat.",
    answer: "Dubai Silicon Oasis has no metro station, so people without a car depend on buses or a monthly lift. From Sharjah and Ajman the car takes Sheikh Mohammed bin Zayed Road or Emirates Road and avoids the city centre.",
    from: ["al-nahda-sharjah", "al-nahda", "international-city", "al-nuaimiya", "deira", "al-qusais", "business-bay", "karama"],
    drop: "Give the building name. For Academic City give the university and the gate.",
    hours: "For 9:00: leave Sharjah around 7:00, Al Nahda in Dubai around 7:45.",
    transit: "Buses link Silicon Oasis with the metro at Centrepoint. The ride is cheap and slow, with a change.",
    faq: [["Do students use it too?", "Yes. Send the timetable for your term. Class hours change by day, so the quote follows your week."], ["Do I pass a Salik gate?", "It depends on where you start. The table above shows the gates from each area."]],
  },
  {
    slug: "palm-jumeirah", name: "Palm Jumeirah", at: { lat: 25.1124, lng: 55.139 },
    title: "Car lift to Palm Jumeirah: monthly pick and drop", description: "Monthly car lift to Palm Jumeirah hotels and towers from Satwa, Karama, Al Rigga, JVC, Discovery Gardens and Sharjah. Drive times, Salik gates and shift hours.",
    h1: "To your Palm shift, and home after",
    answer: "A car lift to Palm Jumeirah picks you up near home and drops you at your hotel, tower or beach club, then brings you back after your shift. The metro does not go onto the Palm, so early starts and late finishes are the hard part. Send your hours first, because they decide which car fits.",
    from: ["discovery-gardens", "jvc", "al-barsha", "al-satwa", "karama", "burjuman", "al-rigga", "al-nahda-sharjah"],
    drop: "Say trunk, frond or crescent, and the hotel or building. The crescent is the far end and adds time, and staff entrances are often on another side from the lobby.",
    hours: "For a 7:00 start, plan to leave Satwa or Karama around 6:10 and Discovery Gardens around 6:20. Add time if you work on the crescent.",
    transit: "The Palm Monorail runs along the trunk to the Atlantis end and connects with the tram at its first station. It is a good choice if you work beside a monorail stop. For most other buildings you need a bus, a staff shuttle or a lift.",
    faq: [["I work in a hotel with changing shifts. Can I still get a lift?", "Send your roster when you have it. A shared seat needs people on the same hours. If your shifts move every week, a private car is easier to plan."], ["Do I need a lift if my hotel has a staff bus?", "Ask your HR team first. If the staff bus leaves from a place near you, it is the cheapest way."]],
  },
  {
    slug: "dubai-south", name: "Dubai South and DWC", at: { lat: 24.8966, lng: 55.1614 },
    title: "Car lift to Dubai South and Al Maktoum Airport, monthly", description: "Monthly car lift to Dubai South, Al Maktoum Airport (DWC) and the logistics district from International City, Deira, JVC and Sharjah. Drive times and tolls.",
    h1: "To Dubai South without two buses",
    answer: "A car lift to Dubai South takes you to Al Maktoum Airport, the logistics district or the offices there, and home after work. It is one of the longest daily trips inside Dubai, about an hour from Deira or Sharjah without traffic, so a seat in one car saves the most time here.",
    from: ["discovery-gardens", "marina", "jvc", "al-barsha", "international-city", "karama", "deira", "al-nahda-sharjah"],
    drop: "Say which part: the passenger terminal, the cargo and logistics side, or the residential and business district. Send your gate number if you have one.",
    hours: "For 8:00, leave International City before 6:50 and Deira or Karama around 6:40. Most of the trip is on wide roads, so the first 20 minutes decide the day.",
    transit: "The Red Line goes as far as Expo City. From there you still need a bus or a car to Al Maktoum Airport and the logistics district.",
    faq: [["Would it be cheaper to live in Dubai South?", "Often, if you work there every day. Compare a bed space or a room nearby with your rent plus the monthly lift."], ["Can you take our whole airport team?", "Yes. Send the pick-up areas, the number of people and the shift times. One van for one shift costs less per person than separate seats."]],
  },
  {
    slug: "dubai-hills", name: "Dubai Hills", at: { lat: 25.1036, lng: 55.2447 },
    title: "Car lift to Dubai Hills: monthly pick and drop", description: "Monthly car lift to Dubai Hills Estate, the mall, the hospital and the business park from JVC, Al Quoz, International City and Sharjah. Drive times and tolls.",
    h1: "No metro in Dubai Hills. Get a lift.",
    answer: "A car lift to Dubai Hills takes you to the mall, the hospital, the business park or the homes around them. There is no metro station inside Dubai Hills, so it suits shop, clinic, school and home staff who would change from train to bus every day.",
    from: ["al-quoz", "al-barsha", "jvc", "discovery-gardens", "business-bay", "karama", "international-city", "al-nahda-sharjah"],
    drop: "The estate is large. Say the mall, the hospital, the business park building or the villa cluster.",
    hours: "For 9:00, leave JVC around 8:20 and Karama around 8:00. From Al Nahda in Sharjah, before 7:15. Mall shifts that end after 22:00 have the quickest road home.",
    transit: "Take the Red Line and change to a bus, or ride with someone from your team. Check the last bus if you close the shop at night.",
    faq: [["I work in the mall until late. Can you bring me home?", "Yes, tell us your finish time and your days off. We look for others on the same hours first, and quote a private car if there are none."], ["Do you take nannies and home staff?", "Yes. The family or the employee can book. Send the home address, the start time and the days."]],
  },
  {
    slug: "al-garhoud", name: "Al Garhoud", at: { lat: 25.2445, lng: 55.3525 },
    title: "Car lift to Al Garhoud and Dubai Airport area, monthly", description: "Monthly car lift to Al Garhoud, the airport offices and Festival City side from Sharjah, Silicon Oasis, Al Jaddaf, Ajman and JVC. Drive times and tolls.",
    h1: "To Garhoud, at any hour you start",
    answer: "A monthly car lift to Al Garhoud helps people whose home is off the metro, in Silicon Oasis, Al Warqa, Sharjah or Ajman, and airport area staff who start before the first train. If you live near the Red or Green Line, check the metro first.",
    from: ["al-nahda", "al-nahda-sharjah", "al-warqa", "al-jaddaf", "international-city", "dso", "al-nuaimiya", "jvc"],
    drop: "Send the building. Offices, garages and hotels here are on both sides of Airport Road, and the airport staff gates are another stop again.",
    hours: "For 8:30, leave Silicon Oasis around 7:40, Al Nahda in Sharjah around 7:30 and Ajman around 7:00. The bridge over the creek is slow from 7:30.",
    transit: "GGICO on the Red Line is the station in Al Garhoud, and Terminals 1 and 3 have their own. Many offices are a short walk or one bus away.",
    faq: [["I start at 4 in the morning. Is there a car?", "Ask with your exact hours. Night and early shifts usually need a private car, or a group from the same company."], ["Is Festival City the same trip?", "It is next to Al Garhoud, so often yes. Tell us the building and we plan the order of stops."]],
  },
  {
    slug: "bur-dubai", name: "Bur Dubai and Oud Metha", at: { lat: 25.2529, lng: 55.3032 },
    title: "Car lift to Bur Dubai, BurJuman and Oud Metha, monthly", description: "Monthly car lift to BurJuman, Bur Dubai, Oud Metha and Healthcare City from Ajman, Sharjah, Silicon Oasis and International City. Drive times and tolls.",
    h1: "To BurJuman from places the metro misses",
    answer: "A monthly car lift to Bur Dubai makes sense from Ajman, Sharjah, Silicon Oasis and International City. BurJuman is where the Red and Green Lines meet, so if you live near a station the metro is cheaper and often quicker.",
    from: ["al-nahda-sharjah", "al-taawun", "al-nuaimiya", "dso", "international-city", "al-warqa", "jvc", "al-qusais"],
    drop: "Say BurJuman, Mankhool, Oud Metha or Healthcare City. They are close on the map, but rush hour makes each one a separate stop.",
    hours: "For 9:00, leave Ajman around 7:20, Al Taawun around 7:45 and Silicon Oasis around 8:10. Late shifts from noon to nine miss most of the traffic.",
    transit: "BurJuman is a Red and Green Line station. Oud Metha and Dubai Healthcare City are on the Green Line.",
    faq: [["My shift is noon to nine. Is that possible?", "Yes. Later hours are easier on the road. A shared seat depends on others with the same hours, so send yours and we tell you."], ["Can I pay for one way only?", "Yes. Some people take the metro in and a car home. Say so and the quote covers one way."]],
  },
];
export const LIFT_HUB_BY_SLUG = new Map(LIFT_HUBS.map((h) => [h.slug, h]));
