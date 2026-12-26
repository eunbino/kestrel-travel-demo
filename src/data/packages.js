// Eight fixed-date routes. Prices are per person on twin sharing, in INR.
// Everything on the site — cards, filters, the detail modal and the enquiry
// form's destination list — is derived from this file.

export const categories = [
  { id: 'all', label: 'All' },
  { id: 'domestic', label: 'Domestic' },
  { id: 'international', label: 'International' },
  { id: 'honeymoon', label: 'Honeymoon' },
  { id: 'adventure', label: 'Adventure' },
  { id: 'family', label: 'Family' }
]

export const packages = [
  {
    id: 'kashmir',
    short: 'Kashmir Valley',
    title: 'Srinagar, Gulmarg & Pahalgam',
    region: 'Kashmir',
    scope: 'domestic',
    tags: ['domestic', 'family'],
    days: 6,
    nights: 5,
    departure: 'Ex-Delhi',
    bestTime: 'March–May · September–November',
    groupSize: '2–8 · private',
    price: 38900,
    rating: 4.8,
    reviews: 46,
    image: 'images/pkg-kashmir.webp',
    imageAlt: 'Late-autumn meadow and deodar pines below the snow-dusted Apharwat ridge in Gulmarg',
    highlightLine: 'Houseboat night on Dal Lake · Gulmarg gondola · Betaab Valley',
    highlights: [
      'One night on a deluxe houseboat, Dal Lake, with an evening shikara ride',
      'Gulmarg gondola, Phase 1 and Phase 2 (weather permitting)',
      'A day in Pahalgam — Betaab Valley, Aru and Chandanwari by local union taxi',
      'Mughal gardens and the old city walk in Srinagar'
    ],
    overview:
      'The usual Kashmir circuit, paced so you are not in a car every day. Two nights in Srinagar, one in Gulmarg and two in Pahalgam, with a private Innova and a Kashmiri driver who has worked with us since 2016.',
    stay: '1 houseboat + 4 hotels (3★ equivalent), breakfast and dinner included',
    itinerary: [
      { day: 'Day 1', title: 'Arrive Srinagar · houseboat check-in', text: 'Airport pick-up and transfer to your houseboat on Dal Lake (about 25 minutes). Evening shikara ride, then dinner on board.' },
      { day: 'Day 2', title: 'Srinagar — Mughal gardens and the old city', text: 'Nishat and Shalimar gardens, Hazratbal, Jamia Masjid and a lunch stop near Polo View. Overnight in a hotel on Boulevard Road.' },
      { day: 'Day 3', title: 'Srinagar to Gulmarg (2 hrs)', text: 'Drive up to Gulmarg. Gondola Phase 1 and 2 with pre-booked slots, then a walk in the meadow. Night in Gulmarg.' },
      { day: 'Day 4', title: 'Gulmarg to Pahalgam via Awantipora (5–6 hrs)', text: 'An early start, a stop at the Awantipora ruins, and lunch at a dhaba on the way. Evening on the Lidder river bank.' },
      { day: 'Day 5', title: 'Pahalgam — valleys day', text: 'Local union taxi to Betaab Valley, Aru and Chandanwari (included). Afternoon free — pony rides and walks are optional and paid directly.' },
      { day: 'Day 6', title: 'Pahalgam to Srinagar airport', text: 'About 3 hours; leave with a buffer for the airport. Drop at Srinagar airport.' }
    ],
    included: [
      '5 nights — 1 deluxe houseboat, 4 hotels (3★ equivalent)',
      'Breakfast and dinner every day',
      'Private Innova or Dzire with driver for all transfers and sightseeing',
      'Airport pick-up and drop',
      'Gulmarg gondola Phase 1 + 2 tickets',
      'One shikara ride (shared boat, ~40 minutes)',
      'Union taxi at Pahalgam for Betaab, Aru and Chandanwari',
      'GST and a named trip manager on WhatsApp'
    ],
    excluded: [
      'Flights to and from Srinagar',
      'Lunch on all days and any meal not listed',
      'Pony rides, sledge rides and snow boots',
      'Entry tickets not listed above',
      'Extra charges if roads close for snowfall and the route is changed'
    ],
    goodToKnow: 'The gondola shuts in heavy snow or high wind; Phase 2 can be closed between December and February. We rebook or refund the ticket the same day.'
  },
  {
    id: 'kerala',
    short: 'Kerala Backwaters',
    title: 'Munnar, Thekkady, Alleppey & Marari',
    region: 'Kerala',
    scope: 'domestic',
    tags: ['domestic', 'honeymoon'],
    days: 7,
    nights: 6,
    departure: 'Ex-Kochi',
    bestTime: 'September–March',
    groupSize: '2–6 · private',
    price: 41500,
    rating: 4.9,
    reviews: 61,
    image: 'images/pkg-kerala.webp',
    imageAlt: 'A traditional houseboat moored on a palm-lined canal in the Kerala backwaters',
    highlightLine: 'Tea-estate stay in Munnar · Periyar lake boat · overnight houseboat, Alleppey',
    highlights: [
      'Two nights in a tea-estate bungalow above Munnar',
      'Periyar lake boat safari at Thekkady (early slot)',
      'Private houseboat overnight at Alleppey, all meals cooked on board',
      'One quiet night at Marari beach to finish'
    ],
    overview:
      'Hills, spice villages, backwater and one beach night — the classic Kerala line without the rushed day-trips. The houseboat is a two-bedroom private boat, not a shared cruise.',
    stay: '4 boutique hotels or homestays + 1 private AC houseboat + 1 beach resort; breakfast daily',
    itinerary: [
      { day: 'Day 1', title: 'Arrive Kochi · Fort Kochi', text: 'Airport pick-up, check in at Fort Kochi. Late-afternoon walk past the fishing nets and St Francis Church; a Kathakali performance can be booked for the evening.' },
      { day: 'Day 2', title: 'Kochi to Munnar (4 hrs)', text: 'Drive through the spice belt, with stops at Cheeyappara falls and a cardamom shop. Tea-estate bungalow check-in by evening.' },
      { day: 'Day 3', title: 'Munnar — tea country', text: 'Eravikulam National Park (early slot), Mattupetty dam and the tea museum. Afternoon free at the estate.' },
      { day: 'Day 4', title: 'Munnar to Thekkady (3 hrs)', text: 'Morning drive to Thekkady. Afternoon Periyar lake boat safari; optional spice plantation walk.' },
      { day: 'Day 5', title: 'Thekkady to Alleppey (4 hrs)', text: 'Board the houseboat at noon. Cruise the narrow canals, lunch and dinner cooked on board. Overnight on the boat.' },
      { day: 'Day 6', title: 'Houseboat to Marari beach (1 hr)', text: 'Disembark after breakfast and drive to Marari. The rest of the day is yours — beach, pool, ayurvedic massage on request.' },
      { day: 'Day 7', title: 'Marari to Kochi airport', text: 'About 1 hour 45 minutes to Kochi airport. Drop with time for domestic or international check-in.' }
    ],
    included: [
      '6 nights — 4 hotels/homestays, 1 private AC houseboat, 1 beach resort',
      'Daily breakfast; all meals on the houseboat',
      'Private AC sedan (Innova for 4 or more travellers) with driver',
      'Airport transfers in Kochi',
      'Periyar lake boat safari',
      'Eravikulam National Park entry',
      'GST and a named trip manager on WhatsApp'
    ],
    excluded: [
      'Flights to and from Kochi',
      'Lunch and dinner on all days except the houseboat',
      'Kathakali show, massages and plantation walks',
      'Entry fees not listed above',
      'Tips and personal expenses'
    ],
    goodToKnow: 'Houseboats do not cruise after 5:30 pm (forest department rule). The boat anchors overnight on the lake — take a light jacket for the early morning.'
  },
  {
    id: 'ladakh',
    short: 'Ladakh Road Trip',
    title: 'Leh, Nubra, Turtuk & Pangong',
    region: 'Ladakh',
    scope: 'domestic',
    tags: ['domestic', 'adventure'],
    days: 7,
    nights: 6,
    departure: 'Ex-Leh',
    bestTime: 'June–September',
    groupSize: '2–8 · private',
    price: 54800,
    rating: 4.8,
    reviews: 28,
    image: 'images/pkg-ladakh.webp',
    imageAlt: 'A narrow road along a river valley between bare mountains in Ladakh',
    highlightLine: 'Khardung La · Hunder dunes · a night at Pangong',
    highlights: [
      'Two full rest days at Leh at the start — on purpose',
      'Khardung La (5,359 m), Diskit monastery and the Hunder dunes',
      'Turtuk village on the Shyok river, and a night in a Pangong camp',
      'Oxygen cylinder and oximeter in the car throughout'
    ],
    overview:
      'A road trip that takes altitude seriously. Nothing is scheduled on day one, and day two is a short local sightseeing day. From day three onwards it is the loop most people come for — Leh, Nubra and Pangong.',
    stay: '3 nights hotel in Leh + 2 nights camp at Hunder + 1 camp at Pangong; breakfast and dinner',
    itinerary: [
      { day: 'Day 1', title: 'Arrive Leh (3,500 m) · rest', text: 'Airport pick-up and hotel check-in. Nothing else. Drink water, sleep, and keep a morning flight if you can.' },
      { day: 'Day 2', title: 'Leh — short sightseeing', text: 'Leh Palace, Shanti Stupa, Hall of Fame and the main bazaar. Our driver checks blood oxygen in the evening.' },
      { day: 'Day 3', title: 'Leh to Nubra via Khardung La (5 hrs)', text: 'Over Khardung La, stop at Diskit monastery, then to Hunder. Optional double-hump camel ride on the dunes.' },
      { day: 'Day 4', title: 'Nubra — Turtuk day trip', text: 'Drive to Turtuk, the last village on the Shyok before the border, and back. Afternoon free at the camp.' },
      { day: 'Day 5', title: 'Nubra to Pangong via Shyok road (5–6 hrs)', text: 'The Agham–Shyok road to the lake. Check in at the camp, tea by the water, early dinner.' },
      { day: 'Day 6', title: 'Pangong to Leh via Chang La (5 hrs)', text: 'Sunrise on the lake, then back over Chang La. Stop at Thiksey monastery. Night in Leh.' },
      { day: 'Day 7', title: 'Sangam and Leh airport', text: 'Morning drive to the Indus–Zanskar confluence and Magnetic Hill (2–3 hrs), then airport drop.' }
    ],
    included: [
      '6 nights — 3 hotel nights in Leh, 2 Hunder camp nights, 1 Pangong camp night',
      'Breakfast and dinner daily',
      'Private Xylo or Innova with a Ladakhi driver (no self-drive)',
      'Inner Line Permits for Nubra and Pangong',
      'Oxygen cylinder, oximeter and basic first-aid kit in the car',
      'Airport pick-up and drop in Leh',
      'GST and a named trip manager on WhatsApp'
    ],
    excluded: [
      'Flights to and from Leh',
      'Lunch on all days',
      'Camel ride, rafting, zipline and other activities',
      'Monastery camera fees',
      'Tips and personal expenses'
    ],
    goodToKnow: 'Please do not skip the rest day. If you have heart or blood-pressure conditions, talk to your doctor before booking — Leh is at 3,500 m and Khardung La at 5,359 m.'
  },
  {
    id: 'meghalaya',
    short: 'Meghalaya',
    title: 'Shillong, Cherrapunji, Dawki & Mawlynnong',
    region: 'Meghalaya',
    scope: 'domestic',
    tags: ['domestic', 'adventure', 'family'],
    days: 5,
    nights: 4,
    departure: 'Ex-Guwahati',
    bestTime: 'October–April',
    groupSize: '2–8 · private',
    price: 28900,
    rating: 4.7,
    reviews: 34,
    image: 'images/pkg-meghalaya.webp',
    imageAlt: 'A living root bridge across a forest stream in Meghalaya',
    highlightLine: 'Double-decker root bridge · Umngot river boat · Mawlynnong',
    highlights: [
      'The double-decker living root bridge at Nongriat (moderate trek, about 3,500 steps down and up)',
      'Boat ride on the Umngot river at Dawki, clear water between November and February',
      'Mawlynnong village and the single-decker root bridge',
      'Nohkalikai Falls and Mawsmai caves in Cherrapunji'
    ],
    overview:
      'Five days from Guwahati into the Khasi hills. Two nights in Cherrapunji make the trek to Nongriat optional and unhurried; the rest is waterfalls, caves and the drive down to Dawki.',
    stay: '4 nights — 2 Shillong, 2 Cherrapunji (3★ hotels and homestays); breakfast and dinner',
    itinerary: [
      { day: 'Day 1', title: 'Guwahati airport to Shillong (3 hrs)', text: 'Pick-up at Guwahati airport, a stop at Umiam Lake, and check-in at Shillong. Evening at Police Bazaar.' },
      { day: 'Day 2', title: 'Shillong to Cherrapunji (2 hrs)', text: 'Nohkalikai Falls, Mawsmai caves and the Seven Sisters falls view. Overnight in Cherrapunji.' },
      { day: 'Day 3', title: 'Cherrapunji — Nongriat trek', text: 'Trek to the double-decker living root bridge with a local guide (about 4–5 hrs return). A shorter walk to the single-decker bridge is the easier alternative.' },
      { day: 'Day 4', title: 'Cherrapunji to Dawki and Mawlynnong', text: 'Drive down to Dawki for the Umngot river boat ride, then Mawlynnong village and its root bridge. Night in Shillong.' },
      { day: 'Day 5', title: 'Shillong to Guwahati airport (3 hrs)', text: 'Drive back to Guwahati airport.' }
    ],
    included: [
      '4 nights in 3★ hotels / homestays, breakfast and dinner',
      'Private Ertiga or Innova with driver, all tolls and parking',
      'Guwahati airport pick-up and drop',
      'Umngot river boat ride (shared boat)',
      'Local guide for the Nongriat trek',
      'GST and a named trip manager on WhatsApp'
    ],
    excluded: [
      'Flights to and from Guwahati',
      'Lunch on all days',
      'Entry fees and camera charges',
      'Extra transport for the single-decker bridge walk',
      'Tips and personal expenses'
    ],
    goodToKnow: 'The Nongriat trek is 3,500-odd steps each way and slippery between June and September. The Umngot river is at its clearest from November to February; after rain it runs muddy.'
  },
  {
    id: 'bali',
    short: 'Bali',
    title: 'Ubud, Seminyak & Nusa Penida',
    region: 'Bali',
    scope: 'international',
    tags: ['international', 'honeymoon'],
    days: 6,
    nights: 5,
    departure: 'Ex-Kolkata · 1 stop',
    bestTime: 'April–October',
    groupSize: '2–6 · private',
    price: 68000,
    rating: 4.8,
    reviews: 52,
    image: 'images/pkg-bali.webp',
    imageAlt: 'Morning mist over the Tegallalang rice terraces near Ubud, Bali',
    highlightLine: 'Tegallalang terraces · Nusa Penida day trip · 4★ stay in Seminyak',
    highlights: [
      'Two nights in a garden villa in Ubud, three in a 4★ hotel in Seminyak',
      'Nusa Penida day trip with fast boat, Kelingking Beach and a snorkel stop',
      'Tegallalang rice terraces and Tirta Empul with a private English-speaking driver',
      'Flower-bath and dinner set-up on request for honeymoon couples'
    ],
    overview:
      'Six nights split between Ubud and Seminyak, with the Nusa Penida day trip done from a Seminyak base. Flights from Kolkata with one stop, 20 kg baggage included.',
    stay: '2 nights Ubud garden villa + 3 nights Seminyak 4★ hotel; daily breakfast',
    itinerary: [
      { day: 'Day 1', title: 'Kolkata to Denpasar · transfer to Ubud', text: 'Fly via Singapore or Kuala Lumpur and land at Denpasar. Private transfer to Ubud (about 1.5 hrs).' },
      { day: 'Day 2', title: 'Ubud — rice terraces and temples', text: 'Tegallalang terraces early, Tirta Empul, and a coffee stop at a plantation. Afternoon free in Ubud market.' },
      { day: 'Day 3', title: 'Ubud waterfalls, then Seminyak', text: 'Tegenungan and Tibumana falls in the morning with a private driver. Check out of Ubud, stop at Tanah Lot for sunset, and reach the Seminyak hotel by evening.' },
      { day: 'Day 4', title: 'Nusa Penida day trip', text: 'Early fast boat from Sanur; Kelingking Beach, Angel’s Billabong and a snorkel stop at Crystal Bay. Back in Seminyak for dinner.' },
      { day: 'Day 5', title: 'Seminyak — free day', text: 'Beach, pool or a spa slot. Uluwatu temple and the Kecak sunset show can be added for the evening.' },
      { day: 'Day 6', title: 'Seminyak to Denpasar airport', text: 'Free morning, late checkout on request, private airport transfer.' }
    ],
    included: [
      'Return economy flights from Kolkata with 20 kg checked baggage (1 stop)',
      '5 nights — 2 Ubud garden villa + 3 Seminyak 4★ hotel',
      'Daily breakfast',
      'Private airport transfers and two full-day private tours with a driver',
      'Nusa Penida day tour with fast boat, guide and snorkel stop',
      'GST and a named trip manager on WhatsApp'
    ],
    excluded: [
      'Visa on arrival (IDR 500,000) and Bali tourist levy (IDR 150,000)',
      'Lunch and dinner not listed',
      'Mount Batur sunrise trek (optional, from USD 55)',
      'Spa, extra tours and tips'
    ],
    goodToKnow: 'Bali’s rainy season runs November to March; afternoons can be wet but mornings are usually clear. Nusa Penida boats are cancelled in rough seas — we move the day or refund the tour.'
  },
  {
    id: 'japan',
    short: 'Kyoto & Tokyo',
    title: 'Kyoto, Nara, Hakone & Tokyo in autumn',
    region: 'Japan',
    scope: 'international',
    tags: ['international', 'family'],
    days: 8,
    nights: 7,
    departure: 'Ex-Kolkata · 1 stop',
    bestTime: 'March–April · November',
    groupSize: '2–6 · private',
    price: 142000,
    rating: 4.8,
    reviews: 23,
    image: 'images/pkg-kyoto.webp',
    imageAlt: 'A stone-paved lane of wooden townhouses in Higashiyama, Kyoto, with maple leaves overhead',
    highlightLine: 'Fushimi Inari at 7am · Shinkansen to Tokyo · Hakone and Lake Ashi',
    highlights: [
      'Four nights in Kyoto, three in Tokyo, both near the main station',
      'Fushimi Inari early morning, before the tour groups arrive',
      'Reserved Shinkansen seats from Kyoto to Tokyo',
      'Day trips to Nara and Hakone, plus a 7-day IC card top-up'
    ],
    overview:
      'An eight-day first trip to Japan with the transport made simple: trains between cities, a reserved bullet-train seat and day trips to Nara and Hakone. Hotels are simple 3★ rooms near the stations, chosen for the trains rather than the views.',
    stay: '4 nights Kyoto + 3 nights Tokyo (3★ hotels, walking distance to the main station); daily breakfast',
    itinerary: [
      { day: 'Day 1', title: 'Kolkata to Kyoto', text: 'Fly to Kansai with one stop. Airport express to Kyoto and check-in; about 75 minutes from the airport.' },
      { day: 'Day 2', title: 'Eastern Kyoto at dawn', text: 'Fushimi Inari by 7 am, then Tofuku-ji and a walk through Gion in the evening.' },
      { day: 'Day 3', title: 'Arashiyama and north-west Kyoto', text: 'Bamboo grove early, Tenryu-ji garden, the Sagano train; Kinkaku-ji on the way back.' },
      { day: 'Day 4', title: 'Nara day trip', text: 'Train to Nara (45 min). Todai-ji, the deer park and Kasuga Taisha. Back in Kyoto for the evening.' },
      { day: 'Day 5', title: 'Kyoto to Tokyo by Shinkansen', text: 'Reserved seats on the Hikari or Nozomi (2 hrs 15 min). Afternoon at Senso-ji and Asakusa.' },
      { day: 'Day 6', title: 'Tokyo — Meiji Jingu, Harajuku, Shibuya', text: 'A city day with a metro pass: Meiji Jingu, Omotesando, Harajuku and Shibuya Sky at sunset (paid separately).' },
      { day: 'Day 7', title: 'Hakone day trip', text: 'Train to Hakone, ropeway over Owakudani and a boat across Lake Ashi. Mount Fuji is visible on clear days.' },
      { day: 'Day 8', title: 'Tokyo to Kolkata', text: 'Transfer to Narita or Haneda and fly home with one stop.' }
    ],
    included: [
      'Return economy flights from Kolkata with 30 kg checked baggage (1 stop)',
      '7 nights in 3★ hotels close to Kyoto and Tokyo stations, daily breakfast',
      'Airport transfers and airport express tickets',
      'Reserved Shinkansen Kyoto–Tokyo',
      'Hakone Free Pass and Nara day train tickets',
      'IC card loaded with ¥2,000 for local trains',
      'GST and a named trip manager on WhatsApp'
    ],
    excluded: [
      'Japan visa fee and travel insurance',
      'Lunch and dinner on all days',
      'teamLab, Shibuya Sky and other attraction tickets',
      'Tips and personal expenses'
    ],
    goodToKnow: 'November is peak autumn — book six to eight weeks ahead for better hotel rates. Cherry blossom weeks (late March to early April) carry a 12–18% supplement.'
  },
  {
    id: 'switzerland',
    short: 'Swiss Alps',
    title: 'Lucerne, Interlaken, Jungfraujoch & Zermatt',
    region: 'Switzerland',
    scope: 'international',
    tags: ['international', 'honeymoon'],
    days: 8,
    nights: 7,
    departure: 'Ex-Kolkata · 1 stop',
    bestTime: 'June–September · December–March',
    groupSize: '2–6 · private',
    price: 185000,
    rating: 4.9,
    reviews: 18,
    image: 'images/pkg-swiss.webp',
    imageAlt: 'A red regional train crossing a stone viaduct in the Swiss Alps in late autumn',
    highlightLine: 'Jungfraujoch · Matterhorn from Gornergrat · 8-day Swiss Travel Pass',
    highlights: [
      'Eight-day Swiss Travel Pass — trains, boats, buses and museum entry',
      'Jungfraujoch and the Gornergrat railway included',
      'Two nights in Lucerne, three in Interlaken and two in Zermatt',
      'The Luzern–Interlaken Express, with seat reservations'
    ],
    overview:
      'Switzerland without a rented car: trains for the whole week, one pass for the network, and hotels within a short walk of each station. Days are planned around the weather windows for Jungfraujoch and the Matterhorn.',
    stay: '7 nights in 3★/4★ hotels near the station (Lucerne 2, Interlaken 3, Zermatt 2); daily breakfast',
    itinerary: [
      { day: 'Day 1', title: 'Kolkata to Lucerne', text: 'Fly to Zurich with one stop; train to Lucerne (about 1 hr). Evening walk by the Chapel Bridge.' },
      { day: 'Day 2', title: 'Lucerne and Mt Pilatus', text: 'Golden round trip — cogwheel train up, cable car down — if the weather holds. Otherwise lake cruise and the old town.' },
      { day: 'Day 3', title: 'Lucerne to Interlaken', text: 'The Luzern–Interlaken Express (about 2 hrs) with seat reservations. Afternoon by Lake Brienz.' },
      { day: 'Day 4', title: 'Jungfraujoch', text: 'Eiger Express to Jungfraujoch (3,454 m), the Sphinx observatory and the ice palace. Back by late afternoon.' },
      { day: 'Day 5', title: 'Lauterbrunnen and Grindelwald', text: 'Valley day by train: Lauterbrunnen falls, Wengen and Grindelwald. Third night in Interlaken.' },
      { day: 'Day 6', title: 'Interlaken to Zermatt (2.5 hrs)', text: 'Train via Spiez and Visp; check in and take an evening walk through the village.' },
      { day: 'Day 7', title: 'Gornergrat and the Matterhorn', text: 'Cogwheel train up to Gornergrat (3,089 m) for the Matterhorn view. Free afternoon.' },
      { day: 'Day 8', title: 'Zermatt to Zurich airport', text: 'Train to Zurich airport (about 3.5 hrs) for the flight home.' }
    ],
    included: [
      'Return economy flights from Kolkata with 23 kg checked baggage (1 stop)',
      '7 nights in 3★/4★ hotels near the stations, daily breakfast',
      '8-day Swiss Travel Pass (2nd class) for trains, boats, buses and museums',
      'Jungfraujoch return ticket',
      'Gornergrat return ticket',
      'Lucerne–Interlaken Express seat reservation',
      'GST and a named trip manager on WhatsApp'
    ],
    excluded: [
      'Schengen visa fee and travel insurance',
      'Lunch and dinner on all days',
      'City tax paid at the hotel',
      'Optional activities and tips'
    ],
    goodToKnow: 'Mountain railways close in high wind or heavy snow. With the Travel Pass and included tickets, unused sections are refunded where the operator allows it. Summer nights are cool — bring a light layer.'
  },
  {
    id: 'turkey',
    short: 'Cappadocia & Istanbul',
    title: 'Istanbul and Göreme',
    region: 'Türkiye',
    scope: 'international',
    tags: ['international', 'adventure', 'honeymoon'],
    days: 6,
    nights: 5,
    departure: 'Ex-Kolkata · direct',
    bestTime: 'April–June · September–November',
    groupSize: '2–8 · private',
    price: 95500,
    rating: 4.8,
    reviews: 31,
    image: 'images/pkg-cappadocia.webp',
    imageAlt: 'Hot-air balloons drifting over the rock valleys of Göreme, Cappadocia at sunrise',
    highlightLine: 'Sunrise balloon · cave-hotel stay · Bosphorus ferry',
    highlights: [
      'Standard-basket hot-air balloon flight at sunrise (about 60 minutes)',
      'Three nights in a cave hotel in Göreme, two in a 4★ hotel in Istanbul',
      'Two full-day Cappadocia tours with a local guide and lunch',
      'Direct Turkish Airlines flights from Kolkata, 30 kg baggage'
    ],
    overview:
      'Six nights across Turkey’s two most different landscapes: the old city and ferries of Istanbul, then the rock valleys of Cappadocia. Direct flights from Kolkata make the flying the easy part.',
    stay: '2 nights Istanbul 4★ (Sultanahmet) + 3 nights Göreme cave hotel; daily breakfast',
    itinerary: [
      { day: 'Day 1', title: 'Kolkata to Istanbul', text: 'Direct flight (about 7 hrs). Private transfer to the hotel in Sultanahmet; evening free.' },
      { day: 'Day 2', title: 'Istanbul old city and the Bosphorus', text: 'Hagia Sophia (entry paid separately), Blue Mosque, the Grand Bazaar and an afternoon Bosphorus ferry.' },
      { day: 'Day 3', title: 'Fly to Kayseri · Göreme', text: 'Morning flight to Kayseri, transfer to Göreme (1 hr). Check in to the cave hotel; sunset from the ridge.' },
      { day: 'Day 4', title: 'Balloon at sunrise · north Cappadocia', text: 'Pick-up about an hour before dawn for the balloon flight. After breakfast, the north tour: Göreme Open Air Museum, Paşabağ, Devrent and Avanos.' },
      { day: 'Day 5', title: 'South Cappadocia', text: 'Red Valley, Çavuşin, Derinkuyu underground city and Selime monastery. Lunch included; evening free.' },
      { day: 'Day 6', title: 'Göreme to Kolkata', text: 'Transfer to Kayseri airport and fly via Istanbul to Kolkata, arriving late evening.' }
    ],
    included: [
      'Return Turkish Airlines flights from Kolkata with 30 kg checked baggage',
      'Domestic flights Istanbul–Kayseri–Istanbul',
      '5 nights — 2 in Istanbul 4★, 3 in a Göreme cave hotel',
      'Daily breakfast and two tour lunches',
      'Hot-air balloon flight (standard basket, ~60 minutes)',
      'Two full-day Cappadocia tours with a guide and van',
      'Bosphorus ferry and all airport transfers',
      'GST and a named trip manager on WhatsApp'
    ],
    excluded: [
      'Türkiye visa fee',
      'Lunch and dinner not listed',
      'Hagia Sophia and other attraction entry fees',
      'Premium balloon baskets and optional activities',
      'Tips and personal expenses'
    ],
    goodToKnow: 'Balloon flights depend on wind and are cancelled by the civil aviation authority when conditions are unsafe. The flight fee is refunded in full if you are not rebooked.'
  }
]

export function formatINR(value) {
  return '₹' + Number(value).toLocaleString('en-IN')
}

export function getPackage(id) {
  return packages.find((p) => p.id === id) || null
}
