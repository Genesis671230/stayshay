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
    from: ["al-nahda-sharjah", "al-taawun", "deira", "international-city", "al-nahda", "karama", "jvc", "al-nuaimiya"],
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
];
export const LIFT_HUB_BY_SLUG = new Map(LIFT_HUBS.map((h) => [h.slug, h]));
