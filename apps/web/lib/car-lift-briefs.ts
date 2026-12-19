/**
 * Hand-written commute briefs for /car-lift/<area>. Only areas with a brief are indexed (Dec 19 2026): the
 * other car-lift pages stay bookable but carry noindex, so Google only sees pages that say something of their own.
 *
 * Facts used across briefs, checked on Dec 19 2026:
 * - Salik has 10 gates: Al Barsha, Al Garhoud Bridge, Business Bay Crossing, Al Maktoum Bridge, Al Mamzar North,
 *   Al Mamzar South, Al Safa North, Al Safa South, Airport Tunnel, Jebel Ali (salik.ae/toll-gates).
 * - AED 6.30 at peak (Mon–Sat 6–10am and 4–8pm), AED 4.20 other times and Sundays, free 1–6am; 5% VAT since
 *   1 June 2026. Both Al Mamzar gates, or both Al Safa gates, in one direction within an hour are charged once.
 * - RTA intercity buses to Sharjah leave Union (E303) and Al Ghubaiba (E306) for Al Jubail station, AED 12 on Nol.
 * - Sheikh Mohammed bin Zayed Road (E311), Emirates Road (E611) and Al Khail Road (E44) have no Salik gates.
 * Add an area here only with knowledge that is true for that area. Never paste one brief into another.
 */
export interface LiftBrief {
  /** One or two sentences, the page's meta description (≤158 characters). */
  lead: string;
  /** Where the car picks people up. */
  pickup: string;
  /** Roads, bridges and the usual jams. */
  roads: string;
  /** Departure times that actually work. */
  leave: string;
  /** The public-transport alternative, honestly. */
  transit: string;
  /** One question people from this area ask. */
  faq: [string, string];
}

export const LIFT_BRIEFS: Record<string, LiftBrief> = {
  "al-nahda-sharjah": {
    lead: "Al Nahda (Sharjah) sits on the Dubai border, so a car lift reaches Al Qusais in minutes and Deira without the Sharjah city jams. Monthly shared seats.",
    pickup: "Most riders are collected along Al Nahda Street or at Sahara Centre and Al Nahda Park, so the driver never has to enter a parking lot.",
    roads: "Al Nahda is the one Sharjah area where you can be in Dubai before the border queue starts: Al Qusais and Al Nahda (Dubai) are next door. For Deira, Bur Dubai or Business Bay the car joins Al Ittihad Road and passes the two Al Mamzar gates, charged once.",
    leave: "For a 9am start in Deira, leave around 7:30. For Business Bay or Downtown, 7:00. The ride home is worse: Dubai to Sharjah traffic peaks from 5 to 8pm.",
    transit: "The Green Line is close on the Dubai side (Al Qusais and Al Nahda stations), so some riders only book the evening leg and take the metro in the morning.",
    faq: ["Is a car lift from Al Nahda Sharjah faster than living in Al Qusais?", "To Deira and the airport area, nearly the same. You skip the worst of the border jam because you start on the Dubai edge of Sharjah, which is why Al Nahda rents are higher than central Sharjah."],
  },
  "al-taawun": {
    lead: "Al Taawun's towers empty onto one road at 7am. A car lift from Al Taawun leaves early, uses Al Ittihad Road and drops you at your office door. Monthly prices.",
    pickup: "Pick-ups are on Al Taawun Street near Al Taawun Mall and Expo Centre Sharjah. Tell us your tower; drivers stop on the service road, not in the basement.",
    roads: "Every tower in Al Taawun feeds the same few junctions onto Al Ittihad Road, so the first 15 minutes are the slowest part of the trip. After that the car crosses the Al Mamzar gates (one charge) into Deira, or continues to the creek bridges for Bur Dubai and Business Bay.",
    leave: "7:00am for Deira or Port Saeed, 6:40 for Business Bay and Downtown, 6:15 for Al Quoz or JLT. Riders who leave at 7:30 often lose 30 minutes or more at the border.",
    transit: "No metro in Sharjah. RTA buses leave from Al Jubail station in central Sharjah (E303 to Union, E306 to Al Ghubaiba, AED 12 on Nol), which means a taxi to Al Jubail first.",
    faq: ["Why does a car lift from Al Taawun leave so early?", "Because the towers share one exit onto Al Ittihad Road and the Dubai border queue builds from about 7am. Ten minutes earlier at the door often saves half an hour on the road."],
  },
  "al-majaz": {
    lead: "From Al Majaz and the Buhaira Corniche, a shared car lift takes Al Ittihad Road into Dubai every working day. Same driver, one monthly price, Salik included.",
    pickup: "Riders are usually collected on the Buhaira Corniche side or near Al Majaz Waterfront, or at a main-road corner on King Faisal Street.",
    roads: "Al Majaz is central Sharjah, so the car crosses the city before reaching Al Ittihad Road, then the Al Mamzar gates (one charge) into Deira. For Bur Dubai, Karama or Business Bay it continues over the creek.",
    leave: "Around 6:45 for Deira and Bur Dubai, 6:30 for Business Bay and Downtown. Evenings from Dubai: expect 60 to 90 minutes between 5:30 and 7:30pm.",
    transit: "Al Jubail bus station is a short taxi ride away: E303 to Union and E306 to Al Ghubaiba, AED 12 each way on Nol, but buses queue in the same border traffic.",
    faq: ["Can I share a car lift with someone from my building in Al Majaz?", "Yes, and it usually lowers the price for both of you. Tell us when you book and we place you on the same car and pick-up point."],
  },
  "al-khan": {
    lead: "Al Khan sits at the Sharjah end of Al Ittihad Road, close to the Dubai border. A monthly car lift from Al Khan reaches Deira quickly; Bur Dubai takes longer.",
    pickup: "Collected on Al Khan Street or near Al Qasba and the lagoon, at a corner the driver can stop at safely.",
    roads: "Al Khan is one of the quickest Sharjah areas to get out of: Al Khan Road meets Al Ittihad Road near the border, then the car passes the Al Mamzar gates (one charge) into Deira. Al Mamzar and Abu Hail are only minutes past the gates.",
    leave: "About 7:00 for Deira, 6:45 for Bur Dubai and Karama, 6:30 for Business Bay. Late leavers meet the border queue at its worst.",
    transit: "No metro. The nearest RTA intercity buses leave from Al Jubail station (E303, E306), so most Al Khan commuters drive, take a taxi or use a car lift.",
    faq: ["Which Salik gates does a car lift from Al Khan pass?", "Usually only Al Mamzar North and South, which count as one charge in the same direction within an hour. Trips over the creek add a bridge gate. Salik is included in your monthly price."],
  },
  "al-qasimia": {
    lead: "Al Qasimia is central Sharjah, close to the bus station but far from the border. A car lift picks you up at your building, not the bus queue.",
    pickup: "Usually collected on Al Qasimia's main roads or near Al Mahatta, a short walk from most buildings.",
    roads: "From Al Qasimia the car crosses central Sharjah to Al Ittihad Road, then Al Mamzar (one Salik charge) into Deira. For Al Quoz, JLT and Jebel Ali many drivers take Sheikh Mohammed bin Zayed Road (E311) instead, which has no Salik gates.",
    leave: "6:45 for Deira, 6:30 for Bur Dubai and Business Bay, 6:00 to 6:15 for Al Quoz, DIP or Jebel Ali.",
    transit: "Al Jubail bus station is close, with E303 to Union and E306 to Al Ghubaiba (AED 12 on Nol). Buses are cheaper but slower door to door, and the evening queue is long.",
    faq: ["Is the bus or a car lift better from Al Qasimia?", "The bus is cheaper. A car lift is faster door to door and gets you home without changing at Union or Ghubaiba. Some riders do the bus one way and the car lift the other."],
  },
  "al-nabba": {
    lead: "From Rolla and Al Nabba, close to Al Jubail bus station, a car lift into Dubai collects you at Rolla Square and takes you to your office. Shared seats.",
    pickup: "The usual pick-up is Rolla Square or a main road nearby. The old streets are narrow, so we agree a corner rather than your door.",
    roads: "Rolla is old central Sharjah: slow streets for the first 10 minutes, then Al Ittihad Road and the Al Mamzar gates (one charge) into Deira, or E311 for Al Quoz and Jebel Ali.",
    leave: "6:45 for Deira and Al Rigga, 6:30 for Bur Dubai and Business Bay. Leaving after 7:15 is when trips start to stretch past 90 minutes.",
    transit: "This is the best-connected part of Sharjah for buses: Al Jubail station has E303 to Union and E306 to Al Ghubaiba, AED 12 each way on Nol.",
    faq: ["Why pay for a car lift if Rolla is next to the bus station?", "For time and comfort: no queue at Al Jubail, a seat every day, and a drop-off at your office instead of Union or Ghubaiba. Riders who work far from the metro gain the most."],
  },
  muwaileh: {
    lead: "Muwaileh sits next to E311 and Emirates Road, so a car lift reaches Al Quoz, DIP and Jebel Ali without Salik gates. Monthly shared and private cars.",
    pickup: "Riders are collected along Muwaileh's main commercial road or near University City, at a corner we agree when you book.",
    roads: "Muwaileh has the easiest access in Sharjah to Sheikh Mohammed bin Zayed Road (E311) and Emirates Road (E611). Neither has Salik gates, which is why most Jebel Ali, DIP and Al Quoz car lifts start here. For Deira the car crosses Sharjah to Al Ittihad Road instead.",
    leave: "6:15 for Al Quoz, 6:00 for DIP and Jebel Ali, 6:45 for Deira.",
    transit: "No metro and few direct buses to Dubai. Most Muwaileh commuters drive, which is why there are so many car-lift routes here.",
    faq: ["Is a car lift from Muwaileh to Jebel Ali realistic every day?", "Yes, it is one of the most common routes. E311 has no Salik gates and moves well before 7am. Leave around 6:00 for an 8am start."],
  },
  "al-nuaimiya": {
    lead: "From Al Nuaimiya in Ajman, a monthly car lift leaves before 6:30 to beat the Sharjah traffic into Dubai. Shared seats, ladies-only cars on request.",
    pickup: "Usually collected near City Centre Ajman or on Sheikh Khalifa bin Zayed Street, close to the Nuaimiya towers.",
    roads: "From Ajman the car either crosses Sharjah on Al Ittihad Road (then the Al Mamzar gates, one charge, into Deira) or runs down E311 for Al Quoz, JLT and Jebel Ali with no Salik gates. Drivers choose by traffic on the day.",
    leave: "6:15 for Deira and Al Qusais, 6:00 for Business Bay and Downtown, 5:45 to 6:00 for Jebel Ali and DIP.",
    transit: "RTA's E400 bus runs between Ajman and Union in Deira (AED 12 on Nol). It works if your office is near the Green or Red Line; otherwise add a metro or taxi leg.",
    faq: ["How long is the car lift from Ajman to Dubai?", "Usually 45 to 75 minutes in the morning, depending on where you work and when you leave. The ride home is longer, often 75 to 100 minutes between 5 and 8pm."],
  },
  "al-rashidiya-ajman": {
    lead: "Al Rashidiya in Ajman is close to the Sharjah border, which saves a few minutes on every trip into Dubai. Monthly car lift with one fixed price.",
    pickup: "Collected on Al Rashidiya's main roads near the towers. Tell us your building and we agree a corner where the car can stop safely.",
    roads: "From Al Rashidiya the car enters Sharjah almost at once and joins Al Ittihad Road (Al Mamzar gates, one charge) for Deira, or E311 for southern Dubai, which has no Salik gates.",
    leave: "6:15 for Deira, 6:00 for Business Bay and Downtown, 5:45 for Jebel Ali.",
    transit: "The E400 bus connects Ajman with Union in Deira (AED 12, Nol card). There is no metro in Ajman or Sharjah.",
    faq: ["Is a car lift from Ajman cheaper than driving my own car?", "Often, once you count fuel, Salik, parking in Dubai and the wear of a long daily drive. A shared seat splits all of that, and you can sleep or work on the way."],
  },
  deira: {
    lead: "Deira's lanes are slow, but a car lift collects you on a main road and drops you at your office. Monthly shared seats to Business Bay, Al Quoz and Jebel Ali.",
    pickup: "We collect from a main road near your building, such as Al Rigga Road, Al Maktoum Road or near Union and Al Ghurair Centre. Inside the old lanes, cars cannot stop.",
    roads: "To Bur Dubai, Karama and Business Bay the car crosses the creek. Al Maktoum Bridge, Al Garhoud Bridge and Business Bay Crossing all have Salik gates; the Infinity Bridge, near Al Shindagha, has none. To Jebel Ali most drivers use E311, which has no gates.",
    leave: "8:00 for Bur Dubai and Karama, 7:30 for Business Bay and Downtown, 7:00 for Al Quoz and JLT, 6:30 for Jebel Ali.",
    transit: "Deira is the best-connected part of Dubai: both metro lines meet at Union, so a car lift makes most sense for offices far from a station (Al Quoz, DIP, Jebel Ali).",
    faq: ["Do people in Deira really need a car lift with two metro lines?", "If you work near a station, no. Most Deira car-lift riders work in Al Quoz, DIP, Jebel Ali or industrial areas where the metro does not reach."],
  },
  "al-rigga": {
    lead: "From Al Rigga, a monthly car lift collects you on Al Rigga Road and takes you to offices the metro does not reach, like Al Quoz, DIP and Jebel Ali.",
    pickup: "Usually Al Rigga Road near the metro station or Al Ghurair Centre: easy for the driver to stop, two minutes' walk for most buildings.",
    roads: "Al Rigga is a few minutes from Al Maktoum and Al Garhoud bridges (both have Salik gates) for Bur Dubai and Business Bay, and from Airport Road for E311 towards Al Quoz and Jebel Ali, which has no gates.",
    leave: "8:00 for Karama and Bur Dubai, 7:30 for Business Bay, 7:00 for Al Quoz, 6:30 for Jebel Ali and DIP.",
    transit: "Al Rigga station is on the Red Line, and Union, one stop away, connects to the Green Line. If your office is on the Red Line, the metro will beat any car at rush hour.",
    faq: ["Which is faster from Al Rigga to Business Bay, metro or car lift?", "The Red Line usually is, at rush hour. A car lift wins when the office is a long walk from Business Bay station, or in summer when the walk matters."],
  },
  naif: {
    lead: "Naif's old souq streets are too narrow for a daily pick-up at the door, so a car lift collects you on Naif Road or near Baniyas Square. Monthly price.",
    pickup: "Fixed pick-up points on Naif Road, Baniyas Street or near Baniyas Square station. In the souq lanes a car cannot stop, so we agree the nearest corner.",
    roads: "From Naif the car reaches Al Maktoum Bridge or Business Bay Crossing for the south (both have Salik gates), or the Infinity Bridge to Bur Dubai, which has no gate. Morning traffic inside Naif is the slowest part.",
    leave: "8:00 for Bur Dubai and Karama, 7:30 for Business Bay, 7:00 for Al Quoz.",
    transit: "Baniyas Square and Union stations are within walking distance. The metro is faster for Red and Green Line offices; the car lift is for everywhere else.",
    faq: ["Can the car lift pick me up inside the Naif souq area?", "No, the lanes are too narrow and there is nowhere legal to stop. We pick up at the nearest main road, usually under five minutes' walk."],
  },
  "abu-hail": {
    lead: "Abu Hail sits between Deira and the Sharjah border. A car lift from Abu Hail runs south to Business Bay and Al Quoz, or north to Sharjah. Monthly prices.",
    pickup: "Collected near Abu Hail metro station or on Abu Hail Road, close to most buildings.",
    roads: "Abu Hail is just south of the Al Mamzar gates, so Dubai-bound trips do not pass them. Sharjah-bound trips do (one charge). Going south, the car uses Al Maktoum or Al Garhoud bridges (Salik) or Airport Road to E311 (no Salik).",
    leave: "7:45 for Bur Dubai and Karama, 7:15 for Business Bay, 6:45 for Al Quoz, 6:15 for Jebel Ali. For Sharjah offices, 7:30.",
    transit: "Abu Hail station is on the Green Line, which goes through Deira and Bur Dubai. Business Bay and Al Quoz need a change at Union or BurJuman.",
    faq: ["Can I get a car lift from Abu Hail to Sharjah?", "Yes. It is a short trip but a slow one at rush hour, and a shared seat costs far less than taxis both ways. The Al Mamzar gates are charged once and included."],
  },
  "al-qusais": {
    lead: "Al Qusais is Dubai's eastern edge, with E311 next door. A car lift from Al Qusais takes the gate-free route to Al Quoz, DIP and Jebel Ali. Monthly seats.",
    pickup: "Usually collected on Damascus Street or near Al Qusais metro station, close to the residential blocks.",
    roads: "Al Qusais sits next to Sheikh Mohammed bin Zayed Road (E311), the gate-free road south to Al Quoz, DIP and Jebel Ali. For Deira the car uses Airport Road, and for Bur Dubai and Business Bay one of the creek bridges, which have Salik gates.",
    leave: "7:30 for Deira, 7:15 for Business Bay and Downtown, 6:45 for Al Quoz, 6:15 for Jebel Ali and DIP.",
    transit: "Al Qusais station is on the Green Line, good for Deira and Bur Dubai. Southern Dubai needs a change and often a bus at the end, which is where a car lift saves the most time.",
    faq: ["Is Al Qusais a good place to live for a Jebel Ali job?", "It works with a car lift: E311 has no Salik gates and the trip is about 45 to 60 minutes before 7am. By metro it is much longer, with a change and a long ride down the Red Line."],
  },
  "al-nahda-dubai": {
    lead: "From Al Nahda (Dubai), next to Sharjah, a car lift collects you near Stadium or Al Nahda metro and drives you to work. Monthly shared and private.",
    pickup: "Pick-ups are on Al Nahda's main roads near Stadium and Al Nahda stations, or at a building entrance where the driver can stop.",
    roads: "Al Nahda (Dubai) is close to Al Ittihad Road and E311. Deira and the airport area are 15 to 20 minutes away; Business Bay and Downtown need a creek bridge with a Salik gate; Al Quoz and Jebel Ali are reached on E311, which has none.",
    leave: "7:45 for Deira, 7:15 for Business Bay and Downtown, 6:45 for Al Quoz, 6:15 for Jebel Ali.",
    transit: "Stadium and Al Nahda stations are on the Green Line, so Deira, Union and Bur Dubai are easy by metro. A car lift saves the change for southern offices.",
    faq: ["Is Al Nahda Dubai or Al Nahda Sharjah better for commuting?", "Al Nahda Dubai is better: no border queue, Green Line stations and E311 next door. Al Nahda Sharjah is often cheaper to rent and almost as close, so many people compare the two."],
  },
  muhaisnah: {
    lead: "Muhaisnah sits beside E311, so a car lift from Muhaisnah reaches Al Quoz, DIP and Jebel Ali without Salik gates. Early shared seats every working day.",
    pickup: "We agree a fixed corner on Muhaisnah's main roads or near Al Qusais, where the car can stop safely before 6am.",
    roads: "Muhaisnah is right on Sheikh Mohammed bin Zayed Road (E311), so most trips are a straight run south with no Salik gates. Trips to Deira use Al Qusais and Airport Road.",
    leave: "Most Muhaisnah car lifts leave between 5:45 and 6:30 for shifts in Al Quoz, DIP and Jebel Ali. For Deira, 7:30 is enough.",
    transit: "There is no metro in Muhaisnah itself, and buses to the industrial areas are slow. That is why shared car lifts are common here.",
    faq: ["Can I get a car lift from Muhaisnah for an early shift?", "Yes. Most routes from here serve 6am to 8am shifts. Tell us your start time and site, and we match you to a car on that run."],
  },
  "al-warqa": {
    lead: "Al Warqa has no metro, so most residents drive or share a car lift. Al Khail and Ras Al Khor roads take you to Business Bay without Salik gates.",
    pickup: "Collected at your building or at a main junction in Al Warqa 1 to 4, depending on the route.",
    roads: "From Al Warqa the car joins Ras Al Khor Road or Al Khail Road (E44), neither of which has Salik gates, for Business Bay, Downtown, Al Quoz and Dubai Hills. Deira trips go through Mirdif and Airport Road.",
    leave: "7:15 for Business Bay and Downtown, 7:00 for Al Quoz, 6:30 for JLT and Marina, 7:30 for Deira.",
    transit: "The nearest metro is the Red Line at Rashidiya, a bus or taxi ride away. For most Al Warqa jobs, a shared car is the only practical alternative to driving.",
    faq: ["Does a car lift from Al Warqa to Business Bay pay Salik?", "Usually not: Ras Al Khor Road and Al Khail Road have no Salik gates. Where a route does pass one, the toll is already in your monthly price."],
  },
  mirdif: {
    lead: "From Mirdif, a monthly car lift reaches Deira, the airport and Business Bay on the routes local drivers use, collected at home or near City Centre Mirdif.",
    pickup: "Collected at your villa or building, or near City Centre Mirdif on the main road.",
    roads: "Mirdif connects to Airport Road for Deira and the airport area, Al Garhoud Bridge (Salik) for Bur Dubai and Karama, and E311 and Ras Al Khor Road for Business Bay and Al Quoz, which have no gates.",
    leave: "7:30 for Deira and the airport area, 7:15 for Business Bay and Downtown, 6:45 for Al Quoz and Dubai Hills, 6:15 for Jebel Ali.",
    transit: "Rashidiya station (Red Line) is close but usually needs a short taxi or bus. Many Mirdif families use a car lift for school-age teens and for staff without cars.",
    faq: ["Is there a ladies-only car lift from Mirdif?", "Yes, on request. Tell us when you book. Ladies-only seats are easiest to match on popular routes like Mirdif to Deira and Mirdif to Business Bay."],
  },
  "international-city": {
    lead: "International City has no metro and buses are slow, so car lifts are how most residents commute. Ras Al Khor Road reaches Business Bay with no Salik gates.",
    pickup: "Each cluster has its own exits, so we agree a pick-up point at your cluster's main road (China, England, France, Persia and so on), not deep inside.",
    roads: "From International City the car takes Ras Al Khor Road or Al Khail Road (E44), both gate-free, to Business Bay, Downtown and Al Quoz. Deira trips use the Dubai–Al Ain Road and Garhoud area. The cluster exits queue from about 7:15.",
    leave: "7:00 for Business Bay and Downtown, 6:45 for Al Quoz, 6:15 for JLT, Marina and Jebel Ali, 7:15 for Deira.",
    transit: "No metro. RTA buses link to the Red Line at Rashidiya and to Union, but door to door it is often over an hour.",
    faq: ["Why is a car lift so popular in International City?", "No metro, slow buses and cheap rents mean thousands of people need a daily ride out at the same time. Shared seats split the cost of a car that would otherwise sit in traffic with one person."],
  },
  dso: {
    lead: "From Dubai Silicon Oasis, a car lift takes the Dubai–Al Ain Road and Ras Al Khor Road to Business Bay and Downtown with no Salik gates. Monthly seats.",
    pickup: "Collected at your building in DSO or near Silicon Central, which most cars pass on the way out.",
    roads: "DSO connects to the Dubai–Al Ain Road (E66) and E311. Business Bay, Downtown and Al Quoz are reached on Ras Al Khor or Al Khail roads, which have no gates. Trips to Deira go through the Garhoud area.",
    leave: "7:15 for Business Bay and Downtown, 7:00 for Al Quoz and Dubai Hills, 6:30 for JLT and Marina.",
    transit: "No metro station in DSO. Buses connect to the Red Line, so a car lift is the faster daily choice for most people without a car.",
    faq: ["How long is the car lift from DSO to Business Bay?", "About 25 to 35 minutes in the morning on Ras Al Khor Road, longer if you leave after 8am. Coming home after 5pm, allow 40 minutes or more."],
  },
  "al-karama": {
    lead: "Karama is central, close to the metro and the creek bridges. A car lift from Karama suits offices off the metro: Al Quoz, DIP, Jebel Ali. Monthly prices.",
    pickup: "Collected near ADCB station, Karama Park or on Sheikh Khalifa bin Zayed Road. Inside Karama's blocks, parking makes door pick-up slow.",
    roads: "From Karama the car reaches Sheikh Zayed Road in minutes. Heading to Marina, JLT or Jebel Ali, Sheikh Zayed Road passes the Al Safa and Al Barsha gates, so many drivers use Al Khail Road (E44) instead, which has none. Deira is across Al Maktoum or Al Garhoud Bridge (Salik).",
    leave: "8:00 for Business Bay and Downtown, 7:30 for Al Quoz, 7:00 for JLT, Marina and Dubai Hills, 6:30 for Jebel Ali and DIP.",
    transit: "ADCB station (Red Line) and BurJuman, an interchange, are within walking distance of most of Karama. Use the metro if your office is near a station.",
    faq: ["Do I need a car lift if I live in Karama?", "Only if your office is far from a station. Karama is one of the best-connected neighbourhoods in Dubai. Most Karama car-lift riders work in Al Quoz, DIP or Jebel Ali."],
  },
  "bur-dubai": {
    lead: "Bur Dubai is old, dense and central. A car lift collects you at a main-road point and takes you south to Al Quoz, Dubai Hills or Jebel Ali. Monthly seats.",
    pickup: "Usually on Khalid Bin Al Waleed Road, near Al Fahidi station or by Meena Bazaar on a main road. In the Meena Bazaar lanes, cars cannot stop.",
    roads: "Bur Dubai sits on the creek's west bank: Deira is across Al Maktoum Bridge (Salik) or the Infinity Bridge (no Salik). Southern offices are reached on Sheikh Zayed Road (Al Safa and Al Barsha gates) or Al Khail Road (none).",
    leave: "7:45 for Business Bay and Downtown, 7:15 for Al Quoz, 7:00 for JLT and Marina, 6:30 for Jebel Ali.",
    transit: "Al Fahidi (Green Line) and BurJuman (Red and Green) are nearby. The metro covers most office districts; the car lift is for the rest.",
    faq: ["Is there a car lift from Bur Dubai to Jebel Ali Free Zone?", "Yes, it is one of the most common routes. It runs before 7am, and the driver chooses Sheikh Zayed Road or Al Khail Road on the day. Salik is included either way."],
  },
  burjuman: {
    lead: "BurJuman is where both metro lines meet, so a car lift from here is for offices the metro does not reach. Pick-up on Khalid Bin Al Waleed Road. Monthly price.",
    pickup: "Collected at the BurJuman side of Khalid Bin Al Waleed Road or Sheikh Khalifa bin Zayed Road: easy for the car, a short walk from the towers.",
    roads: "BurJuman is a few minutes from Sheikh Zayed Road and Al Maktoum Bridge. Going south, Sheikh Zayed Road passes the Al Safa and Al Barsha gates; Al Khail Road has none. Deira is across Al Maktoum Bridge (Salik) or the Infinity Bridge (free).",
    leave: "8:00 for Business Bay, 7:30 for Al Quoz, 7:00 for Marina and JLT, 6:30 for Jebel Ali and DIP.",
    transit: "BurJuman station connects the Red and Green Lines, the best metro access in the city. A car lift only beats it for Al Quoz, DIP, Jebel Ali and other areas far from a station.",
    faq: ["Is it worth paying for a car lift from BurJuman?", "Only if your office is far from a station. For DIP, Jebel Ali or Al Quoz, a shared seat saves a change and a long walk or bus at the end."],
  },
  "al-satwa": {
    lead: "Al Satwa sits beside Sheikh Zayed Road, a short drive to Downtown and Business Bay. A car lift from Satwa suits Al Quoz, Marina and Jebel Ali offices.",
    pickup: "Collected on Al Satwa Road or near Al Jafiliya station, on a main road where the car can stop.",
    roads: "From Satwa the car is on Sheikh Zayed Road within minutes. Going south it passes the Al Safa gates (charged once for both) and then Al Barsha, so for Marina and Jebel Ali drivers often cut across to Al Khail Road, which has none.",
    leave: "8:15 for Downtown and Business Bay, 7:45 for Al Quoz, 7:15 for Marina and JLT, 6:45 for Jebel Ali.",
    transit: "Al Jafiliya and the World Trade Centre stations (Red Line) are close. For Downtown and Business Bay, the metro is hard to beat.",
    faq: ["Which Salik gates does a car lift from Satwa to Marina pass?", "On Sheikh Zayed Road, usually Al Safa (both gates count once within an hour) and Al Barsha. On Al Khail Road, none. Salik is included in your monthly price either way."],
  },
  "discovery-gardens": {
    lead: "Discovery Gardens is next to Jebel Ali, DIP and the Marina, so car lifts from here are short. Downtown and Deira are a long ride. Monthly prices.",
    pickup: "Each street of Discovery Gardens has a loop road, so the car collects you at your building's street entrance or near the Discovery Gardens metro station.",
    roads: "Jebel Ali Free Zone, DIP, JLT, Marina and Media City are 10 to 20 minutes away. For Downtown, Business Bay and Deira the car uses Sheikh Zayed Road (Jebel Ali, Al Barsha and Al Safa gates) or Al Khail Road (none), depending on traffic.",
    leave: "7:30 for Jebel Ali and DIP, 8:00 for JLT and Marina, 7:00 for Business Bay and Downtown, 6:30 for Deira.",
    transit: "Discovery Gardens station is on the Red Line. Jebel Ali Free Zone and DIP still need a bus or a long walk, which is where car lifts help.",
    faq: ["Is a car lift from Discovery Gardens to Jebel Ali Free Zone worth it?", "Often, yes. It is a short drive but an awkward public-transport trip, and a shared seat costs much less than a daily taxi. Most riders save 30 minutes or more each way."],
  },
  jvc: {
    lead: "JVC has no metro and a few busy exits. A car lift from JVC uses Al Khail Road (no Salik) to Business Bay and Downtown, or Hessa Street to the Marina.",
    pickup: "JVC is a ring of districts, so we collect from your building's road or a nearby circle exit, agreed when you book.",
    roads: "From JVC the car leaves by Al Khail Road (E44, no Salik) for Al Quoz, Dubai Hills, Business Bay and Downtown, or by Hessa Street to Sheikh Zayed Road for Barsha Heights, Media City and the Marina. The exits queue from about 7:30.",
    leave: "7:15 for Business Bay and Downtown, 7:30 for Al Quoz and Dubai Hills, 7:45 for Media City and the Marina, 6:45 for Deira.",
    transit: "No metro in JVC. Feeder buses connect to Red Line stations, but the trip is long. Most people without a car use a car lift or taxis.",
    faq: ["How long is the car lift from JVC to Business Bay?", "About 25 to 40 minutes in the morning on Al Khail Road, which has no Salik gates. JVC's own exits are the slowest part, so an earlier pick-up saves more than it seems."],
  },
  "al-barsha-1": {
    lead: "Al Barsha 1 sits behind Mall of the Emirates, next to Sheikh Zayed Road and Al Khail Road. A car lift from Barsha suits Al Quoz, Jebel Ali and Deira offices.",
    pickup: "Collected on your street in Al Barsha 1 or near Mall of the Emirates and Sharaf DG station, on a road where the car can stop.",
    roads: "The Al Barsha Salik gate is on Sheikh Zayed Road right by Mall of the Emirates. For Downtown and Business Bay, drivers often use Al Khail Road (no gates). Al Quoz is next door, and Jebel Ali is 25 to 30 minutes south.",
    leave: "7:45 for Business Bay and Downtown, 8:00 for Al Quoz, 7:15 for Jebel Ali and DIP, 6:45 for Deira and Al Qusais.",
    transit: "Mall of the Emirates and Sharaf DG stations (Red Line) are close. Offices on the Red Line are easy by metro; Al Quoz and DIP are not.",
    faq: ["Do I pay the Al Barsha Salik gate with a car lift?", "No. Any Salik on your route is already in the monthly price. Drivers avoid it where Al Khail Road is just as quick."],
  },
  meydan: {
    lead: "Meydan sits between Al Khail Road and Ras Al Khor Road, close to Business Bay and Downtown. A car lift from Meydan suits offices across the city.",
    pickup: "Collected at your building in Meydan or MBR City, or at a main-road point we agree when you book.",
    roads: "From Meydan the car reaches Business Bay and Downtown in 10 to 20 minutes, via the Business Bay Crossing (Salik) or Al Khail Road (none). Al Quoz and Dubai Hills are easy on Al Khail Road; Deira needs a creek crossing.",
    leave: "8:15 for Business Bay and Downtown, 7:45 for Al Quoz and Dubai Hills, 7:15 for Marina and JLT, 7:15 for Deira.",
    transit: "No metro station in Meydan. The nearest Red Line stations are in Business Bay and Downtown, a taxi or bus ride away, which is why car lifts are common here.",
    faq: ["Is a car lift from Meydan to DIFC or Downtown worth it?", "For a short trip, a shared seat is often cheaper than a daily taxi each way. It also means one fixed pick-up time instead of waiting for a taxi at rush hour."],
  },
};

export const liftBrief = (area?: string) => (area ? LIFT_BRIEFS[area] : undefined);
