import type { ItineraryDay } from '../types/travel.ts';

export interface CountryDestinationSeed {
  slug: string;
  title: string;
  location: string;
  country: string;
  category: string;
  durationDays: number;
  durationNights: number;
  pricePerPerson: number;
  rating: number;
  reviewCount: number;
  isPopular: number;
  isFeaturedPackage: number;
  imageUrl: string;
  shortDescription: string;
  description: string;
  bestTime: string;
  highlights: string[];
  inclusions: string[];
  itinerary: ItineraryDay[];
}

type CompactCountryTuple = [
  country: string,
  city: string,
  title: string,
  category: 'Beach' | 'Mountain' | 'Heritage' | 'Island' | 'Wildlife' | 'City & Culture',
  nights: number,
  priceInr: number,
  bestTime: string,
  svgTheme: string
];

// 192 additional sovereign countries (India, Indonesia, and United Arab Emirates are already seeded as flagship packages)
// Total across seeded destinations = all 195 sovereign countries in the world.
const WORLD_COUNTRY_TUPLES: ReadonlyArray<CompactCountryTuple> = [
  // Asia (45 additional + India, Indonesia, UAE = 48)
  ['Afghanistan', 'Bamyan & Kabul', 'Bamyan Valleys & Heritage Trail', 'Mountain', 5, 68000, 'May to September', 'svg:mountain'],
  ['Armenia', 'Yerevan & Lake Sevan', 'Armenian Monasteries & Caucasus', 'Heritage', 5, 74000, 'May to October', 'svg:heritage'],
  ['Azerbaijan', 'Baku & Gabala', 'Baku Old City & Caspian Highlands', 'City & Culture', 5, 64500, 'April to October', 'svg:city'],
  ['Bahrain', 'Manama & Muharraq', 'Bahrain Pearl Trail & Gulf Coast', 'City & Culture', 4, 58000, 'November to March', 'svg:city'],
  ['Bangladesh', 'Dhaka & Sundarbans', 'Sundarbans Mangroves & Tea Hills', 'Wildlife', 5, 36000, 'November to February', 'svg:wildlife'],
  ['Bhutan', 'Paro & Thimphu', 'Tiger\'s Nest & Himalayan Kingdoms', 'Mountain', 6, 48500, 'March to May & Oct-Nov', 'svg:mountain'],
  ['Brunei', 'Bandar Seri Begawan', 'Royal Mosques & Ulu Temburong Rainforest', 'Heritage', 4, 62000, 'February to May', 'svg:heritage'],
  ['Cambodia', 'Siem Reap & Phnom Penh', 'Angkor Wat Sunrise & Khmer Heritage', 'Heritage', 5, 51000, 'November to March', 'svg:heritage'],
  ['China', 'Beijing, Xi\'an & Guilin', 'Great Wall, Terracotta & Karst Peaks', 'Heritage', 7, 94000, 'April to May & Sep-Oct', 'svg:heritage'],
  ['Cyprus', 'Paphos & Limassol', 'Mediterranean Coves & Ancient Ruins', 'Beach', 5, 86000, 'May to October', 'svg:beach'],
  ['Georgia', 'Tbilisi & Kazbegi', 'Caucasus Wine Valleys & Alpine Peaks', 'Mountain', 6, 69000, 'May to October', 'svg:mountain'],
  ['Iran', 'Shiraz, Isfahan & Tehran', 'Persian Turquoise Domes & Bazaars', 'Heritage', 6, 72000, 'March to May & Sep-Nov', 'svg:heritage'],
  ['Iraq', 'Baghdad & Erbil', 'Mesopotamian Citadel & Zagros Hills', 'Heritage', 5, 79000, 'March to April & Oct-Nov', 'svg:heritage'],
  ['Israel', 'Jerusalem & Tel Aviv', 'Old City Stone Lanes & Mediterranean Coast', 'Heritage', 6, 108000, 'April to May & Sep-Oct', 'svg:heritage'],
  ['Japan', 'Tokyo, Kyoto & Hakone', 'Bullet Trains, Temples & Mount Fuji', 'City & Culture', 7, 138000, 'March to May & Oct-Nov', 'svg:city'],
  ['Jordan', 'Petra, Wadi Rum & Amman', 'Rose-Red Petra & Desert Stargazing', 'Heritage', 6, 89000, 'March to May & Sep-Nov', 'svg:heritage'],
  ['Kazakhstan', 'Almaty & Charyn Canyon', 'Tian Shan Alpine Lakes & Steppe Canyons', 'Mountain', 5, 63000, 'May to September', 'svg:mountain'],
  ['Kuwait', 'Kuwait City & Failaka', 'Arabian Gulf Towers & Cultural Museums', 'City & Culture', 4, 61000, 'November to March', 'svg:city'],
  ['Kyrgyzstan', 'Bishkek & Issyk-Kul', 'Nomadic Yurts & Celestial Mountains', 'Mountain', 6, 66000, 'June to September', 'svg:mountain'],
  ['Laos', 'Luang Prabang & Vang Vieng', 'Mekong Waterfalls & Golden Temples', 'Heritage', 5, 54000, 'November to March', 'svg:heritage'],
  ['Lebanon', 'Beirut, Byblos & Baalbek', 'Cedar Mountains & Phoenician Coast', 'Heritage', 5, 82000, 'April to June & Sep-Oct', 'svg:heritage'],
  ['Malaysia', 'Kuala Lumpur & Langkawi', 'Skyline Towers & Andaman Island Resorts', 'Island', 5, 49500, 'December to April', 'svg:island'],
  ['Maldives', 'Male & Baa Atoll', 'Overwater Lagoon Villas & Reef Snorkeling', 'Island', 4, 78000, 'November to April', 'svg:island'],
  ['Mongolia', 'Ulaanbaatar & Gobi', 'Endless Steppe, Ger Camps & Sand Dunes', 'Wildlife', 6, 98000, 'June to September', 'svg:wildlife'],
  ['Myanmar', 'Bagan & Inle Lake', 'Bagan Pagoda Plains & Floating Villages', 'Heritage', 5, 56000, 'November to February', 'svg:heritage'],
  ['Nepal', 'Kathmandu & Pokhara', 'Annapurna Vistas & Phewa Lake Retreat', 'Mountain', 5, 28500, 'October to December & Mar-Apr', 'svg:mountain'],
  ['North Korea', 'Pyongyang & Mount Myohyang', 'Guided Monument & Mountain Circuit', 'City & Culture', 5, 112000, 'May to September', 'svg:city'],
  ['Oman', 'Muscat, Nizwa & Wahiba Sands', 'Fjords, Desert Camps & Ancient Forts', 'Heritage', 5, 67000, 'October to April', 'svg:dubai'],
  ['Pakistan', 'Hunza Valley & Skardu', 'Karakoram Glaciers & Apricot Valleys', 'Mountain', 6, 59000, 'May to October', 'svg:mountain'],
  ['Palestine', 'Bethlehem & Jericho', 'Historic Olive Hills & Desert Oases', 'Heritage', 4, 84000, 'March to May & Sep-Nov', 'svg:heritage'],
  ['Philippines', 'El Nido, Palawan & Cebu', 'Limestone Lagoons & Emerald Coves', 'Island', 6, 68000, 'December to May', 'svg:island'],
  ['Qatar', 'Doha & Khor Al Adaid', 'Inland Sea Dunes & Souq Waqif Nights', 'City & Culture', 4, 59500, 'November to March', 'svg:dubai'],
  ['Saudi Arabia', 'AlUla, Riyadh & Red Sea', 'Sandstone Tombs of Hegra & Desert Luxury', 'Heritage', 5, 88000, 'November to March', 'svg:dubai'],
  ['Singapore', 'Marina Bay & Sentosa', 'Gardens by the Bay & Island Escapes', 'City & Culture', 4, 58000, 'Year-Round', 'svg:city'],
  ['South Korea', 'Seoul, Gyeongju & Busan', 'Palaces, Hanok Villages & Coastal Trains', 'City & Culture', 6, 118000, 'April to June & Sep-Nov', 'svg:city'],
  ['Sri Lanka', 'Kandy, Ella & Bentota', 'Tea Highlands, Safaris & Southern Beaches', 'Beach', 6, 44000, 'December to April', 'svg:beach'],
  ['Syria', 'Damascus & Aleppo', 'Ancient Souqs & Levantine Stone Heritage', 'Heritage', 5, 81000, 'April to May & Sep-Oct', 'svg:heritage'],
  ['Tajikistan', 'Dushanbe & Pamir Highway', 'High-Altitude Turquoise Alpine Lakes', 'Mountain', 6, 76000, 'June to September', 'svg:mountain'],
  ['Thailand', 'Bangkok, Phuket & Krabi', 'Limestone Islands, Night Markets & Temples', 'Beach', 5, 42500, 'November to March', 'svg:beach'],
  ['Timor-Leste', 'Dili & Atauro Island', 'Untouched Coral Reefs & Mountain Ridges', 'Island', 5, 79000, 'May to November', 'svg:island'],
  ['Turkey', 'Istanbul & Cappadocia', 'Hot Air Balloons & Bosphorus Palaces', 'Heritage', 7, 92000, 'April to June & Sep-Oct', 'svg:heritage'],
  ['Turkmenistan', 'Ashgabat & Darvaza', 'Silk Road Cities & Desert Crater', 'Heritage', 5, 87000, 'April to May & Sep-Oct', 'svg:heritage'],
  ['Uzbekistan', 'Samarkand, Bukhara & Khiva', 'Silk Road Mosaic Madrasas & Courtyards', 'Heritage', 6, 71000, 'April to June & Sep-Oct', 'svg:heritage'],
  ['Vietnam', 'Hanoi, Ha Long Bay & Hoi An', 'Emerald Bay Cruises & Lantern Towns', 'City & Culture', 6, 54000, 'February to April & Aug-Oct', 'svg:island'],
  ['Yemen', 'Socotra Island & Hadhramaut', 'Dragon Blood Trees & Turquoise Dunes', 'Island', 6, 115000, 'October to April', 'svg:island'],

  // Europe (44 countries)
  ['Albania', 'Tirana & Albanian Riviera', 'Ionian Turquoise Bays & Stone Villages', 'Beach', 5, 89000, 'May to September', 'svg:beach'],
  ['Andorra', 'Andorra la Vella & Grandvalira', 'Pyrenees Ski Peaks & Duty-Free Valleys', 'Mountain', 4, 96000, 'December to April & Jul-Aug', 'svg:mountain'],
  ['Austria', 'Vienna, Salzburg & Hallstatt', 'Imperial Palaces & Alpine Lake Villages', 'Mountain', 6, 128000, 'May to October & Dec-Feb', 'svg:mountain'],
  ['Belarus', 'Minsk & Mir Castle', 'Medieval Castles & Birch Forest Lakes', 'Heritage', 5, 84000, 'May to September', 'svg:heritage'],
  ['Belgium', 'Brussels, Bruges & Ghent', 'Medieval Canals, Guildhalls & Chocolatiers', 'City & Culture', 5, 114000, 'April to October', 'svg:city'],
  ['Bosnia and Herzegovina', 'Sarajevo & Mostar', 'Ottoman Stone Bridges & Emerald Rivers', 'Heritage', 5, 88000, 'May to September', 'svg:heritage'],
  ['Bulgaria', 'Sofia, Plovdiv & Bansko', 'Rila Monasteries & Rose Valley Hills', 'Heritage', 5, 86000, 'May to October', 'svg:heritage'],
  ['Croatia', 'Dubrovnik, Split & Hvar', 'Adriatic Walled Towns & Dalmatian Islands', 'Beach', 6, 124000, 'May to September', 'svg:beach'],
  ['Czech Republic', 'Prague & Cesky Krumlov', 'Gothic Spires, Castles & Vltava Bridges', 'Heritage', 5, 112000, 'April to October', 'svg:heritage'],
  ['Denmark', 'Copenhagen & Aarhus', 'Nordic Waterfronts, Design & Nyhavn', 'City & Culture', 5, 132000, 'May to September', 'svg:city'],
  ['Estonia', 'Tallinn & Saaremaa', 'Baltic Cobblestone Old Town & Pine Islands', 'Heritage', 4, 98000, 'May to September', 'svg:heritage'],
  ['Finland', 'Helsinki & Rovaniemi', 'Lapland Glass Igloos & Arctic Northern Lights', 'Mountain', 6, 154000, 'December to March & Jun-Aug', 'svg:mountain'],
  ['France', 'Paris, Nice & Provence', 'Eiffel Boulevards, Riviera & Vineyards', 'City & Culture', 7, 148000, 'April to October', 'svg:city'],
  ['Germany', 'Berlin, Munich & Bavaria', 'Alpine Fairytale Castles & Historic Capitals', 'City & Culture', 6, 132000, 'May to October', 'svg:city'],
  ['Greece', 'Athens, Santorini & Mykonos', 'Whitewashed Calderas & Aegean Sunsets', 'Island', 6, 129000, 'May to October', 'svg:island'],
  ['Hungary', 'Budapest & Lake Balaton', 'Danube Thermal Baths & Parliament Views', 'City & Culture', 5, 102000, 'April to October', 'svg:city'],
  ['Iceland', 'Reykjavik & South Coast', 'Glacier Lagoons, Waterfalls & Aurora Skies', 'Mountain', 6, 168000, 'September to March & Jun-Aug', 'svg:mountain'],
  ['Ireland', 'Dublin, Galway & Cliffs of Moher', 'Emerald Coastlines & Historic Castles', 'Heritage', 6, 134000, 'May to September', 'svg:heritage'],
  ['Italy', 'Rome, Florence & Amalfi', 'Renaissance Art, Canals & Coastal Cliffs', 'Heritage', 7, 146000, 'April to June & Sep-Oct', 'svg:heritage'],
  ['Latvia', 'Riga & Jurmala', 'Art Nouveau Boulevards & Baltic Pine Shores', 'City & Culture', 4, 94000, 'May to September', 'svg:city'],
  ['Liechtenstein', 'Vaduz & Malbun', 'Rhine Valley Castles & Alpine Meadows', 'Mountain', 4, 139000, 'June to September', 'svg:mountain'],
  ['Lithuania', 'Vilnius & Curonian Spit', 'Baroque Old Towns & Baltic Sand Dunes', 'Heritage', 5, 95000, 'May to September', 'svg:heritage'],
  ['Luxembourg', 'Luxembourg City & Vianden', 'Cliffside Fortresses & Moselle Vineyards', 'Heritage', 4, 126000, 'May to October', 'svg:heritage'],
  ['Malta', 'Valletta, Mdina & Gozo', 'Limestone Harbors & Blue Lagoon Coves', 'Island', 5, 108000, 'April to October', 'svg:island'],
  ['Moldova', 'Chisinau & Orheiul Vechi', 'Underground Wine Cellars & Rolling Hills', 'Heritage', 4, 82000, 'May to October', 'svg:heritage'],
  ['Monaco', 'Monte Carlo & Port Hercule', 'French Riviera Harbor & Cliffside Gardens', 'City & Culture', 4, 175000, 'May to September', 'svg:beach'],
  ['Montenegro', 'Kotor Bay & Budva', 'Adriatic Fjords & Walled Seaside Citadels', 'Beach', 5, 104000, 'May to September', 'svg:beach'],
  ['Netherlands', 'Amsterdam & Giethoorn', 'Canal Rings, Windmills & Tulip Gardens', 'City & Culture', 5, 129000, 'April to September', 'svg:city'],
  ['North Macedonia', 'Skopje & Lake Ohrid', 'Balkan Mountain Lakes & Cliffside Churches', 'Heritage', 5, 87000, 'May to September', 'svg:heritage'],
  ['Norway', 'Oslo, Bergen & Geirangerfjord', 'Dramatic Fjords, Glaciers & Scenic Rail', 'Mountain', 6, 164000, 'May to September', 'svg:mountain'],
  ['Poland', 'Krakow, Warsaw & Zakopane', 'Medieval Market Squares & Tatra Peaks', 'Heritage', 5, 98000, 'May to September', 'svg:heritage'],
  ['Portugal', 'Lisbon, Porto & Algarve', 'Tram Hills, Douro Valleys & Atlantic Cliffs', 'Beach', 6, 124000, 'April to October', 'svg:beach'],
  ['Romania', 'Bucharest, Brasov & Transylvania', 'Carpathian Castles & Painted Monasteries', 'Heritage', 6, 94000, 'May to October', 'svg:heritage'],
  ['Russia', 'Moscow & Saint Petersburg', 'Kremlin Domes, Hermitage & River Cruises', 'City & Culture', 6, 109000, 'May to September', 'svg:city'],
  ['San Marino', 'City of San Marino', 'Mount Titano Towers & Adriatic Panoramas', 'Heritage', 3, 118000, 'May to September', 'svg:heritage'],
  ['Serbia', 'Belgrade & Novi Sad', 'Danube Fortresses & Vibrant Riverfronts', 'City & Culture', 5, 89000, 'May to October', 'svg:city'],
  ['Slovakia', 'Bratislava & High Tatras', 'Alpine Ridge Trails & Medieval Spis Castle', 'Mountain', 5, 96000, 'May to October', 'svg:mountain'],
  ['Slovenia', 'Ljubljana & Lake Bled', 'Emerald Glacial Lakes & Julian Alps', 'Mountain', 5, 116000, 'May to September', 'svg:mountain'],
  ['Spain', 'Barcelona, Madrid & Seville', 'Gaudi Architecture, Flamenco & Costa del Sol', 'City & Culture', 7, 139000, 'April to June & Sep-Oct', 'svg:city'],
  ['Sweden', 'Stockholm & Swedish Lapland', 'Archipelago Islands & Nordic Heritage', 'City & Culture', 5, 142000, 'May to September', 'svg:city'],
  ['Switzerland', 'Zurich, Lucerne & Interlaken', 'Jungfraujoch Glaciers & Panoramic Express Trains', 'Mountain', 6, 169000, 'April to October & Dec-Feb', 'svg:mountain'],
  ['Ukraine', 'Kyiv & Lviv', 'Golden-Domed Cathedrals & Carpathian Foothills', 'Heritage', 5, 86000, 'May to September', 'svg:heritage'],
  ['United Kingdom', 'London, Edinburgh & Highlands', 'Royal Landmarks, Lochs & Historic Castles', 'City & Culture', 7, 149000, 'May to September', 'svg:city'],
  ['Vatican City', 'St. Peter\'s Basilica & Museums', 'Vatican Museums, Gardens & Papal Heritage', 'Heritage', 3, 122000, 'April to June & Sep-Oct', 'svg:heritage'],

  // Africa (54 countries)
  ['Algeria', 'Algiers & Tassili n\'Ajjer', 'Mediterranean Casbah & Saharan Rock Art', 'Heritage', 6, 96000, 'October to April', 'svg:heritage'],
  ['Angola', 'Luanda & Kalandula Falls', 'Atlantic Bay & Dramatic Waterfall Plateaus', 'Wildlife', 5, 108000, 'May to October', 'svg:wildlife'],
  ['Benin', 'Cotonou, Ouidah & Ganvie', 'Stilt Lake Villages & Royal Palaces of Abomey', 'Heritage', 5, 92000, 'November to March', 'svg:heritage'],
  ['Botswana', 'Okavango Delta & Chobe', 'Mokoro Delta Safaris & Savanna Lodges', 'Wildlife', 6, 178000, 'May to October', 'svg:wildlife'],
  ['Burkina Faso', 'Ouagadougou & Banfora', 'Sandstone Domes & Karfiguela Cascades', 'Wildlife', 5, 94000, 'November to February', 'svg:wildlife'],
  ['Burundi', 'Bujumbura & Lake Tanganyika', 'Lakeside Beaches & Highland Tea Hills', 'Beach', 5, 98000, 'June to September', 'svg:beach'],
  ['Cabo Verde', 'Sal, Boa Vista & Mindelo', 'Volcanic Islands & Atlantic Trade-Wind Shores', 'Island', 5, 118000, 'November to June', 'svg:island'],
  ['Cameroon', 'Yaounde, Kribi & Mount Cameroon', 'Atlantic Falls & Rainforest Wildlife Reserves', 'Wildlife', 6, 104000, 'November to February', 'svg:wildlife'],
  ['Central African Republic', 'Bangui & Dzanga-Sangha', 'Lowland Rainforest Sanctuaries & River Lodges', 'Wildlife', 5, 134000, 'December to March', 'svg:wildlife'],
  ['Chad', 'N\'Djamena & Ennedi Plateau', 'Saharan Sandstone Arches & Oasis Lakes', 'Wildlife', 6, 128000, 'November to February', 'svg:dubai'],
  ['Comoros', 'Moroni & Moheli', 'Ylang-Ylang Islands & Indian Ocean Reefs', 'Island', 5, 106000, 'May to November', 'svg:island'],
  ['Congo', 'Brazzaville & Odzala', 'Congo River Rapids & Rainforest Trekking', 'Wildlife', 5, 129000, 'June to September', 'svg:wildlife'],
  ['Democratic Republic of the Congo', 'Kinshasa & Virunga', 'Volcanic Mountain Parks & Great River Trails', 'Wildlife', 6, 136000, 'June to September', 'svg:wildlife'],
  ['Djibouti', 'Djibouti City & Lake Assal', 'Salt Crater Lakes & Red Sea Whale Shark Bays', 'Island', 5, 104000, 'November to February', 'svg:island'],
  ['Egypt', 'Cairo, Luxor & Aswan', 'Pyramids of Giza & Luxury Nile River Cruise', 'Heritage', 6, 79000, 'October to April', 'svg:heritage'],
  ['Equatorial Guinea', 'Malabo & Bioko Island', 'Volcanic Calderas & Gulf of Guinea Forests', 'Island', 5, 124000, 'December to February', 'svg:island'],
  ['Eritrea', 'Asmara & Massawa', 'Modernist Highland Capital & Red Sea Islands', 'Heritage', 5, 99000, 'October to March', 'svg:heritage'],
  ['Eswatini', 'Mbabane & Hlane Royal Park', 'Mountain Kingdoms & Big-Game Savanna', 'Wildlife', 5, 106000, 'May to September', 'svg:wildlife'],
  ['Ethiopia', 'Addis Ababa & Lalibela', 'Rock-Hewn Churches & Simien Escarpments', 'Heritage', 6, 98000, 'October to March', 'svg:heritage'],
  ['Gabon', 'Libreville & Loango Park', 'Coastal Savannas & Atlantic Surfing Hippos', 'Wildlife', 5, 132000, 'June to September', 'svg:wildlife'],
  ['Gambia', 'Banjul & River Gambia', 'Golden Atlantic Coast & Birding Reserves', 'Beach', 5, 96000, 'November to April', 'svg:beach'],
  ['Ghana', 'Accra, Cape Coast & Kumasi', 'Atlantic Heritage Castles & Ashanti Culture', 'Heritage', 6, 104000, 'November to March', 'svg:heritage'],
  ['Guinea', 'Conakry & Fouta Djallon', 'Highland Canyon Waterfalls & Island Shores', 'Mountain', 5, 102000, 'November to March', 'svg:mountain'],
  ['Guinea-Bissau', 'Bissau & Bijagos Archipelago', 'Tidal Biosphere Islands & Portuguese Forts', 'Island', 5, 109000, 'November to April', 'svg:island'],
  ['Ivory Coast', 'Abidjan & Grand-Bassam', 'Lagoon Skylines & Historic Colonial Coast', 'City & Culture', 5, 106000, 'November to March', 'svg:city'],
  ['Kenya', 'Nairobi & Maasai Mara', 'Great Migration Savanna Safari & Diani Coast', 'Wildlife', 6, 128000, 'June to October & Jan-Feb', 'svg:wildlife'],
  ['Lesotho', 'Maseru & Sani Pass', 'Mountain Kingdom Passes & Pony Treks', 'Mountain', 5, 112000, 'April to September', 'svg:mountain'],
  ['Liberia', 'Monrovia & Sapo Park', 'Atlantic Surfing Points & Coastal Rainforests', 'Beach', 5, 105000, 'November to April', 'svg:beach'],
  ['Libya', 'Tripoli & Leptis Magna', 'Roman Coastal Amphitheaters & Sahara Oases', 'Heritage', 5, 108000, 'October to April', 'svg:heritage'],
  ['Madagascar', 'Antananarivo & Morondava', 'Baobab Avenues, Lemurs & Nosy Be Reefs', 'Wildlife', 7, 134000, 'April to November', 'svg:wildlife'],
  ['Malawi', 'Lilongwe & Lake Malawi', 'Freshwater Snorkeling & Zomba Plateau', 'Beach', 5, 104000, 'May to October', 'svg:beach'],
  ['Mali', 'Bamako & Djenne', 'Niger River Boats & Sudano-Sahelian Heritage', 'Heritage', 5, 109000, 'November to February', 'svg:heritage'],
  ['Mauritania', 'Nouakchott & Chinguetti', 'Caravan Library Oases & Sahara Train', 'Heritage', 5, 114000, 'November to March', 'svg:dubai'],
  ['Mauritius', 'Grand Baie & Le Morne', 'Coral Lagoon Resorts & Black River Gorges', 'Island', 5, 76000, 'May to December', 'svg:island'],
  ['Morocco', 'Marrakech, Fes & Merzouga', 'Atlas Passes, Blue Medina & Sahara Camps', 'Heritage', 7, 104000, 'March to May & Sep-Nov', 'svg:heritage'],
  ['Mozambique', 'Maputo & Bazaruto Archipelago', 'Dhow Sailing & Indian Ocean Sandbars', 'Island', 6, 124000, 'May to November', 'svg:island'],
  ['Namibia', 'Windhoek, Sossusvlei & Etosha', 'Red Sand Dunes & Desert Wildlife Lodges', 'Wildlife', 7, 148000, 'May to October', 'svg:wildlife'],
  ['Niger', 'Niamey & Agadez', 'Air Mountains & Saharan Oasis Caravans', 'Heritage', 5, 112000, 'November to February', 'svg:dubai'],
  ['Nigeria', 'Lagos & Abuja', 'Atlantic Art Galleries & Zuma Rock Highlands', 'City & Culture', 5, 98000, 'November to February', 'svg:city'],
  ['Rwanda', 'Kigali & Volcanoes Park', 'Misty Mountain Gorilla Trails & Lake Kivu', 'Wildlife', 5, 165000, 'June to September & Dec-Feb', 'svg:wildlife'],
  ['Sao Tome and Principe', 'Sao Tome & Principe Bay', 'Volcanic Emerald Peaks & Cocoa Plantations', 'Island', 5, 128000, 'June to September', 'svg:island'],
  ['Senegal', 'Dakar, Goree & Saint-Louis', 'Pink Lake Retba & Atlantic Heritage Islands', 'City & Culture', 5, 104000, 'November to May', 'svg:city'],
  ['Seychelles', 'Mahe, Praslin & La Digue', 'Granite Boulder Coves & Coral Sanctuaries', 'Island', 5, 98000, 'April to May & Oct-Nov', 'svg:island'],
  ['Sierra Leone', 'Freetown & Tokeh Beach', 'Palm-Backed Peninsula Shores & Sanctuary Isles', 'Beach', 5, 108000, 'November to April', 'svg:beach'],
  ['Somalia', 'Mogadishu & Berbera', 'Indian Ocean Lido Coast & Ancient Cave Art', 'Beach', 5, 116000, 'December to March', 'svg:beach'],
  ['South Africa', 'Cape Town, Kruger & Winelands', 'Table Mountain, Big Five Safari & Coastlines', 'Wildlife', 7, 144000, 'May to October & Nov-Mar', 'svg:wildlife'],
  ['South Sudan', 'Juba & Bandingilo', 'White Nile Floodplains & Wildlife Migration', 'Wildlife', 5, 134000, 'December to April', 'svg:wildlife'],
  ['Sudan', 'Khartoum & Meroe', 'Nubian Desert Pyramids & Nile Confluence', 'Heritage', 5, 108000, 'November to February', 'svg:heritage'],
  ['Tanzania', 'Serengeti, Ngorongoro & Zanzibar', 'Savanna Game Drives & Spice Island Beaches', 'Wildlife', 7, 152000, 'June to October', 'svg:wildlife'],
  ['Togo', 'Lome & Koutammakou', 'Gulf of Guinea Coast & UNESCO Mud Towers', 'Heritage', 5, 99000, 'November to March', 'svg:heritage'],
  ['Tunisia', 'Tunis, Sidi Bou Said & Sahara', 'Blue-White Cliff Villages & Roman Ruins', 'Beach', 5, 92000, 'April to June & Sep-Oct', 'svg:beach'],
  ['Uganda', 'Entebbe, Bwindi & Murchison', 'Nile Waterfalls & Primate Rainforest Trails', 'Wildlife', 6, 138000, 'June to August & Dec-Feb', 'svg:wildlife'],
  ['Zambia', 'Livingstone & South Luangwa', 'Victoria Falls Mist & Walking Safaris', 'Wildlife', 6, 146000, 'May to October', 'svg:wildlife'],
  ['Zimbabwe', 'Victoria Falls & Hwange', 'Thunderous Falls & Zambezi Sunset Cruises', 'Wildlife', 6, 142000, 'May to October', 'svg:wildlife'],

  // North & Central America & Caribbean (23 countries)
  ['Antigua and Barbuda', 'St. John\'s & English Harbour', '365 Turquoise Beaches & Sailing Harbors', 'Island', 5, 162000, 'December to April', 'svg:island'],
  ['Bahamas', 'Nassau & Exuma Cays', 'Clear Sandbars & Reef Island Villas', 'Island', 5, 168000, 'December to April', 'svg:island'],
  ['Barbados', 'Bridgetown & Platinum Coast', 'Coral Coves, Catamarans & Botanic Gardens', 'Island', 5, 158000, 'December to April', 'svg:island'],
  ['Belize', 'Ambergris Caye & San Ignacio', 'Great Blue Hole Reef & Mayan Canopy Ruins', 'Island', 6, 149000, 'November to April', 'svg:island'],
  ['Canada', 'Vancouver, Banff & Toronto', 'Turquoise Rockies Lakes & Niagara Wonders', 'Mountain', 7, 178000, 'June to September', 'svg:mountain'],
  ['Costa Rica', 'Arenal, Monteverde & Manuel Antonio', 'Cloud Forests, Volcanoes & Pacific Wildlife', 'Wildlife', 7, 156000, 'December to April', 'svg:wildlife'],
  ['Cuba', 'Havana, Vinales & Varadero', 'Classic Boulevards, Tobacco Valleys & Cays', 'City & Culture', 6, 148000, 'November to April', 'svg:city'],
  ['Dominica', 'Roseau & Morne Trois Pitons', 'Volcanic Hot Springs & Emerald Waterfalls', 'Island', 5, 154000, 'December to May', 'svg:island'],
  ['Dominican Republic', 'Punta Cana & Santo Domingo', 'Colonial Plazas & Palm-Lined Caribbean Bays', 'Beach', 6, 144000, 'December to April', 'svg:beach'],
  ['El Salvador', 'San Salvador & Ruta de las Flores', 'Coffee Volcanoes & Pacific Surf Coves', 'Mountain', 5, 136000, 'November to April', 'svg:mountain'],
  ['Grenada', 'St. George\'s & Grand Anse', 'Spice Island Falls & Crescent White Sands', 'Island', 5, 156000, 'January to May', 'svg:island'],
  ['Guatemala', 'Antigua, Lake Atitlan & Tikal', 'Volcano-Ringed Lakes & Jungle Pyramids', 'Heritage', 6, 142000, 'November to April', 'svg:heritage'],
  ['Haiti', 'Cap-Haitien & Labadee', 'Citadelle Mountain Fortress & Azure Bays', 'Heritage', 5, 138000, 'November to March', 'svg:heritage'],
  ['Honduras', 'Roatan & Copan Ruins', 'Mesoamerican Barrier Reef & Carved Ruins', 'Island', 6, 144000, 'February to May', 'svg:island'],
  ['Jamaica', 'Montego Bay & Negril', 'Blue Mountain Coffee & Sunset Cliffs', 'Beach', 5, 149000, 'November to April', 'svg:beach'],
  ['Mexico', 'Mexico City, Oaxaca & Cancun', 'Mayan Riviera, Cenotes & Culinary Plazas', 'Heritage', 7, 146000, 'November to April', 'svg:heritage'],
  ['Nicaragua', 'Granada & Ometepe Island', 'Twin Volcano Island & Pastel Colonial Streets', 'Heritage', 5, 138000, 'November to April', 'svg:heritage'],
  ['Panama', 'Panama City & Bocas del Toro', 'Canal Locks, Cloud Highlands & Island Reefs', 'City & Culture', 6, 144000, 'December to April', 'svg:city'],
  ['Saint Kitts and Nevis', 'Basseterre & Nevis Peak', 'Volcanic Rainforests & Quiet Cove Resorts', 'Island', 5, 162000, 'December to April', 'svg:island'],
  ['Saint Lucia', 'Soufriere & Rodney Bay', 'Twin Piton Peaks & Caribbean Sailing Bays', 'Island', 5, 164000, 'December to May', 'svg:island'],
  ['Saint Vincent and the Grenadines', 'Kingstown & Bequia', 'Grenadine Reef Sailing & Volcanic Trails', 'Island', 5, 161000, 'December to May', 'svg:island'],
  ['Trinidad and Tobago', 'Port of Spain & Pigeon Point', 'Coral Lagoons & Tropical Rainforest Trails', 'Island', 5, 148000, 'January to May', 'svg:island'],
  ['United States', 'New York, San Francisco & Grand Canyon', 'Iconic Skylines, National Parks & Coastal Drives', 'City & Culture', 8, 198000, 'April to October', 'svg:city'],

  // South America (12 countries)
  ['Argentina', 'Buenos Aires, Iguazu & Patagonia', 'Tango Boulevards, Falls & Andean Glaciers', 'Mountain', 8, 186000, 'October to April', 'svg:mountain'],
  ['Bolivia', 'La Paz & Uyuni Salt Flats', 'Mirror Salt Plains & High Andean Lagoons', 'Mountain', 6, 152000, 'May to October', 'svg:mountain'],
  ['Brazil', 'Rio de Janeiro & Iguazu Falls', 'Sugarloaf Panoramas, Beaches & Rainforests', 'Beach', 7, 168000, 'April to October', 'svg:beach'],
  ['Chile', 'Santiago, Atacama & Torres del Paine', 'Desert Stargazing & Granite Patagonia Peaks', 'Mountain', 8, 184000, 'October to April', 'svg:mountain'],
  ['Colombia', 'Bogota, Medellin & Cartagena', 'Coffee Haciendas & Walled Caribbean Streets', 'City & Culture', 6, 148000, 'December to March & Jul-Aug', 'svg:city'],
  ['Ecuador', 'Quito, Andes & Galapagos', 'Volcano Avenue & Giant Tortoise Archipelago', 'Wildlife', 7, 194000, 'December to May', 'svg:wildlife'],
  ['Guyana', 'Georgetown & Kaieteur Falls', 'Amazonian Canopy & Single-Drop Waterfall', 'Wildlife', 5, 152000, 'February to April & Sep-Nov', 'svg:wildlife'],
  ['Paraguay', 'Asuncion & Encarnacion', 'Jesuit Stone Missions & Parana Riverfronts', 'Heritage', 5, 144000, 'May to September', 'svg:heritage'],
  ['Peru', 'Lima, Cusco & Machu Picchu', 'Sacred Valley Terraces & Incan Citadel', 'Heritage', 7, 174000, 'May to September', 'svg:heritage'],
  ['Suriname', 'Paramaribo & Brownsberg', 'Wooden Heritage Quarters & Jungle Reserves', 'Wildlife', 5, 148000, 'February to April & Aug-Nov', 'svg:wildlife'],
  ['Uruguay', 'Montevideo, Colonia & Punta del Este', 'Cobbled River Towns & Atlantic Beach Resorts', 'Beach', 5, 156000, 'November to March', 'svg:beach'],
  ['Venezuela', 'Caracas & Canaima', 'Angel Falls Tepuis & Caribbean Los Roques', 'Wildlife', 6, 158000, 'December to April', 'svg:wildlife'],

  // Oceania (14 countries)
  ['Australia', 'Sydney, Melbourne & Great Barrier Reef', 'Opera Harbor, Reef Diving & Great Ocean Road', 'City & Culture', 8, 172000, 'September to November & Mar-May', 'svg:city'],
  ['Fiji', 'Nadi, Mamanuca & Yasawa Islands', 'South Pacific Coral Lagoons & Island Bure Stays', 'Island', 5, 146000, 'May to October', 'svg:island'],
  ['Kiribati', 'Tarawa & Christmas Island', 'Equatorial Atolls & Crystal Pacific Flats', 'Island', 5, 168000, 'May to October', 'svg:island'],
  ['Marshall Islands', 'Majuro & Arno Atoll', 'Ring Coral Lagoons & Palm Sandspits', 'Island', 5, 172000, 'December to April', 'svg:island'],
  ['Micronesia', 'Pohnpei & Chuuk Lagoon', 'Basalt Nan Madol Ruins & Pacific Reefs', 'Island', 5, 169000, 'December to April', 'svg:island'],
  ['Nauru', 'Yaren & Anibare Bay', 'Coral Pinnacles & Quiet Pacific Coastlines', 'Island', 4, 158000, 'May to October', 'svg:island'],
  ['New Zealand', 'Auckland, Rotorua & Queenstown', 'Milford Sound Fjords, Alps & Geothermal Valleys', 'Mountain', 8, 188000, 'November to April', 'svg:mountain'],
  ['Palau', 'Koror & Rock Islands', 'Emerald Mushroom Isles & Jellyfish Lagoons', 'Island', 5, 154000, 'November to April', 'svg:island'],
  ['Papua New Guinea', 'Port Moresby & Kokoda', 'Highland Cultural Festivals & Coral Fjords', 'Wildlife', 6, 166000, 'May to October', 'svg:wildlife'],
  ['Samoa', 'Apia & Lalomanu', 'To Sua Ocean Trench & White Sand Lagoons', 'Island', 5, 152000, 'May to October', 'svg:island'],
  ['Solomon Islands', 'Honiara & Marovo Lagoon', 'World\'s Largest Saltwater Lagoon & Rainforests', 'Island', 5, 162000, 'June to October', 'svg:island'],
  ['Tonga', 'Nuku\'alofa & Vava\'u', 'South Pacific Whale Coves & Coral Islands', 'Island', 5, 154000, 'May to October', 'svg:island'],
  ['Tuvalu', 'Funafuti Atoll', 'Tranquil Atoll Lagoon & Polynesian Hospitality', 'Island', 4, 164000, 'May to October', 'svg:island'],
  ['Vanuatu', 'Port Vila & Tanna Island', 'Blue Lagoons, Cascades & Yasur Crater', 'Island', 5, 152000, 'April to October', 'svg:island'],
];

function slugifyCountryPackage(country: string): string {
  return `${country.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')}-explorer`;
}

const PHOTO_PATHS = {
  goaBeach: '/src/assets/images/dest_goa_beach_1797182601381.jpg',
  kashmirHimalaya: '/src/assets/images/dest_kashmir_lake_1797182602180.jpg',
  jaipurPalace: '/src/assets/images/dest_jaipur_palace_1797182602745.jpg',
  keralaBackwaters: '/src/assets/images/dest_kerala_houseboat_1797182600389.jpg',
  baliCliffs: '/src/assets/images/dest_bali_cliffs_1797182601261.jpg',
  alpineEurope: '/src/assets/images/photo_alpine_europe_1797183515844.jpg',
  mediterraneanIsland: '/src/assets/images/photo_mediterranean_island_1797183516160.jpg',
  worldMetropolis: '/src/assets/images/photo_world_metropolis_1797183516407.jpg',
  ancientHeritage: '/src/assets/images/photo_ancient_heritage_1797183515380.jpg',
  savannaWildlife: '/src/assets/images/photo_savanna_wildlife_1797183516437.jpg',
  tropicalCoast: '/src/assets/images/photo_tropical_coast_1797183515484.jpg',
} as const;

const HIMALAYAN_AND_ASIAN_PEAKS = new Set(['Nepal', 'Bhutan', 'Pakistan', 'Afghanistan', 'Tajikistan', 'Kyrgyzstan', 'Kazakhstan']);
const SOUTH_SILK_HERITAGE = new Set(['Iran', 'Uzbekistan', 'Turkmenistan', 'Cambodia', 'Myanmar', 'Laos', 'Brunei', 'China']);
const TROPICAL_RIVER_COUNTRIES = new Set(['Bangladesh', 'Sri Lanka', 'Suriname', 'Guyana']);
const TROPICAL_CLIFF_AND_REEF_ISLES = new Set([
  'Maldives', 'Thailand', 'Vietnam', 'Philippines', 'Malaysia', 'Fiji', 'Palau', 'Samoa',
  'Tonga', 'Tuvalu', 'Vanuatu', 'Kiribati', 'Marshall Islands', 'Micronesia', 'Nauru',
  'Solomon Islands', 'Timor-Leste', 'Comoros', 'Seychelles', 'Mauritius', 'Bahamas',
  'Belize', 'Dominican Republic', 'Jamaica', 'Brazil', 'Uruguay', 'Venezuela',
]);
const MEDITERRANEAN_ISLAND_RIVIERA = new Set([
  'Greece', 'Croatia', 'Cyprus', 'Malta', 'Montenegro', 'Albania', 'Portugal', 'Monaco',
  'Cabo Verde', 'Sao Tome and Principe', 'Barbados', 'Antigua and Barbuda', 'Saint Lucia',
  'Grenada', 'Dominica', 'Saint Kitts and Nevis', 'Saint Vincent and the Grenadines',
  'Trinidad and Tobago', 'Honduras', 'Tunisia', 'Mozambique', 'Djibouti', 'Equatorial Guinea',
  'Guinea-Bissau', 'Gambia', 'Liberia', 'Sierra Leone', 'Somalia', 'Malawi', 'Burundi',
]);
const MODERN_CITY_METROPOLIS = new Set([
  'Japan', 'South Korea', 'Singapore', 'United Kingdom', 'France', 'Germany', 'Netherlands',
  'Belgium', 'Denmark', 'Sweden', 'Russia', 'Spain', 'United States', 'Australia',
  'Qatar', 'Bahrain', 'Kuwait', 'Azerbaijan', 'North Korea', 'Cuba', 'Panama', 'Colombia',
  'Nigeria', 'Ivory Coast', 'Senegal', 'Serbia', 'Hungary', 'Latvia',
]);

function resolveRealisticPhoto(country: string, category: CompactCountryTuple[3], theme: string): string {
  if (HIMALAYAN_AND_ASIAN_PEAKS.has(country)) {
    return PHOTO_PATHS.kashmirHimalaya;
  }
  if (SOUTH_SILK_HERITAGE.has(country)) {
    return PHOTO_PATHS.jaipurPalace;
  }
  if (TROPICAL_RIVER_COUNTRIES.has(country)) {
    return PHOTO_PATHS.keralaBackwaters;
  }
  if (country === 'Timor-Leste' || country === 'Portugal' || country === 'Australia') {
    return country === 'Australia' ? PHOTO_PATHS.worldMetropolis : PHOTO_PATHS.baliCliffs;
  }
  if (TROPICAL_CLIFF_AND_REEF_ISLES.has(country)) {
    return category === 'Island' && ['Philippines', 'Samoa', 'Vanuatu', 'Yemen'].includes(country)
      ? PHOTO_PATHS.baliCliffs
      : PHOTO_PATHS.tropicalCoast;
  }
  if (MEDITERRANEAN_ISLAND_RIVIERA.has(country)) {
    return PHOTO_PATHS.mediterraneanIsland;
  }
  if (MODERN_CITY_METROPOLIS.has(country)) {
    return PHOTO_PATHS.worldMetropolis;
  }
  switch (theme) {
    case 'svg:mountain':
      return PHOTO_PATHS.alpineEurope;
    case 'svg:wildlife':
      return PHOTO_PATHS.savannaWildlife;
    case 'svg:island':
      return PHOTO_PATHS.mediterraneanIsland;
    case 'svg:beach':
      return PHOTO_PATHS.tropicalCoast;
    case 'svg:city':
      return PHOTO_PATHS.worldMetropolis;
    case 'svg:dubai':
    case 'svg:heritage':
    default:
      return PHOTO_PATHS.ancientHeritage;
  }
}

export function buildAllWorldCountrySeeds(): CountryDestinationSeed[] {
  return WORLD_COUNTRY_TUPLES.map(([country, city, title, category, nights, priceInr, bestTime, svgTheme], idx) => {
    const days = nights + 1;
    const rating = Number((4.65 + ((idx * 7) % 30) / 100).toFixed(2));
    const reviewCount = 48 + ((idx * 19) % 210);
    return {
      slug: slugifyCountryPackage(country),
      title: `${country}: ${title}`,
      location: city,
      country,
      category,
      durationDays: days,
      durationNights: nights,
      pricePerPerson: priceInr,
      rating,
      reviewCount,
      isPopular: 0,
      isFeaturedPackage: 0,
      imageUrl: resolveRealisticPhoto(country, category, svgTheme),
      shortDescription: `Explore ${city} in ${country} with curated stays, airport transfers, and guided local experiences.`,
      description: `Discover the highlights of ${country} across ${city} on this ${nights}-night, ${days}-day curated itinerary. Designed with vetted 4-star stays, seamless airport transfers, and guided cultural and scenic excursions.`,
      bestTime,
      highlights: [
        `${nights} nights in handpicked boutique hotels in ${city}`,
        `Guided signature landmarks and heritage walk in ${country}`,
        'Private round-trip airport transfers and local coordination',
        'Curated regional dining and flexible leisure window',
      ],
      inclusions: [
        `${nights}-Night 4-Star Stay`,
        'Daily Buffet Breakfast',
        'Airport Transfers',
        'Guided City & Scenic Tour',
      ],
      itinerary: Array.from({ length: days }, (_, dayIdx) => ({
        day: dayIdx + 1,
        title:
          dayIdx === 0
            ? `Arrival in ${city}`
            : dayIdx === days - 1
              ? `Departure from ${country}`
              : dayIdx === 1
                ? `${city} Iconic Landmarks`
                : `Regional Discovery & Cultural Highlights`,
        summary:
          dayIdx === 0
            ? `Airport welcome in ${city} and private transfer to your hotel with check-in assistance.`
            : dayIdx === days - 1
              ? `Relaxed breakfast at the hotel followed by private airport drop-off.`
              : `Full-day curated sightseeing across ${city} and scenic surroundings with a local specialist.`,
      })),
    };
  });
}

export const ALL_195_COUNTRIES: ReadonlyArray<string> = Array.from(
  new Set([
    'India',
    'Indonesia',
    'United Arab Emirates',
    ...WORLD_COUNTRY_TUPLES.map(([country]) => country),
  ])
).sort((a, b) => a.localeCompare(b));
