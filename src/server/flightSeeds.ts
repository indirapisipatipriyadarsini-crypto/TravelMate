export interface FlightSeedRecord {
  destinationId: number;
  airlineName: string;
  airlineCode: string;
  flightNumber: string;
  originCity: string;
  originCode: string;
  destinationAirport: string;
  destinationCode: string;
  departureTime: string;
  arrivalTime: string;
  durationText: string;
  stops: number;
  cabinClass: string;
  ticketPrice: number;
  seatsAvailable: number;
}

interface AirportInfo {
  airport: string;
  code: string;
  region: 'domestic' | 'south_asia' | 'middle_east' | 'se_east_asia' | 'europe' | 'africa' | 'americas' | 'oceania';
}

const SLUG_AIRPORT_MAP: Record<string, AirportInfo> = {
  'goa-coastal-retreat': { airport: 'Manohar International Airport', code: 'GOX', region: 'domestic' },
  'kashmir-alpine-valley': { airport: 'Srinagar International Airport', code: 'SXR', region: 'domestic' },
  'jaipur-royal-heritage': { airport: 'Jaipur International Airport', code: 'JAI', region: 'domestic' },
  'kerala-backwater-serenity': { airport: 'Cochin International Airport', code: 'COK', region: 'domestic' },
  'ladakh-high-passes': { airport: 'Kushok Bakula Rimpochee Airport', code: 'IXL', region: 'domestic' },
  'andaman-coral-islands': { airport: 'Veer Savarkar International Airport', code: 'IXZ', region: 'domestic' },
  'delhi-agra-golden-triangle': { airport: 'Indira Gandhi International Airport', code: 'DEL', region: 'domestic' },
  'mumbai-coastal-metropolis': { airport: 'Chhatrapati Shivaji Maharaj Intl Airport', code: 'BOM', region: 'domestic' },
  'bengaluru-coorg-hills': { airport: 'Kempegowda International Airport', code: 'BLR', region: 'domestic' },
  'udaipur-royal-lakes': { airport: 'Maharana Pratap Airport', code: 'UDR', region: 'domestic' },
  'varanasi-sacred-ghats': { airport: 'Lal Bahadur Shastri Airport', code: 'VNS', region: 'domestic' },
  'shimla-manali-himalayas': { airport: 'Kullu–Manali Bhuntar Airport', code: 'KUU', region: 'domestic' },
  'rishikesh-mussoorie-foothills': { airport: 'Jolly Grant Airport Dehradun', code: 'DED', region: 'domestic' },
  'kolkata-darjeeling-heritage': { airport: 'Netaji Subhas Chandra Bose Intl Airport', code: 'CCU', region: 'domestic' },
  'hyderabad-nizami-trail': { airport: 'Rajiv Gandhi International Airport', code: 'HYD', region: 'domestic' },
  'chennai-pondicherry-coast': { airport: 'Chennai International Airport', code: 'MAA', region: 'domestic' },
  'uluwatu-cliffside-bali': { airport: 'Ngurah Rai International Airport', code: 'DPS', region: 'se_east_asia' },
  'dubai-desert-skyline': { airport: 'Dubai International Airport', code: 'DXB', region: 'middle_east' },
};

const COUNTRY_AIRPORT_MAP: Record<string, [string, string, AirportInfo['region']]> = {
  Afghanistan: ['Kabul International Airport', 'KBL', 'south_asia'],
  Albania: ['Tirana International Airport', 'TIA', 'europe'],
  Algeria: ['Houari Boumediene Airport', 'ALG', 'africa'],
  Andorra: ['Andorra–La Seu d\'Urgell Airport', 'LEU', 'europe'],
  Angola: ['Quatro de Fevereiro Airport', 'LAD', 'africa'],
  'Antigua and Barbuda': ['V. C. Bird International Airport', 'ANU', 'americas'],
  Argentina: ['Ezeiza International Airport', 'EZE', 'americas'],
  Armenia: ['Zvartnots International Airport', 'EVN', 'europe'],
  Australia: ['Sydney Kingsford Smith Airport', 'SYD', 'oceania'],
  Austria: ['Vienna International Airport', 'VIE', 'europe'],
  Azerbaijan: ['Heydar Aliyev International Airport', 'GYD', 'middle_east'],
  Bahamas: ['Lynden Pindling International Airport', 'NAS', 'americas'],
  Bahrain: ['Bahrain International Airport', 'BAH', 'middle_east'],
  Bangladesh: ['Hazrat Shahjalal International Airport', 'DAC', 'south_asia'],
  Barbados: ['Grantley Adams International Airport', 'BGI', 'americas'],
  Belarus: ['Minsk National Airport', 'MSQ', 'europe'],
  Belgium: ['Brussels Airport', 'BRU', 'europe'],
  Belize: ['Philip S. W. Goldson International Airport', 'BZE', 'americas'],
  Benin: ['Cadjehoun Airport', 'COO', 'africa'],
  Bhutan: ['Paro International Airport', 'PBH', 'south_asia'],
  Bolivia: ['El Alto International Airport', 'LPB', 'americas'],
  'Bosnia and Herzegovina': ['Sarajevo International Airport', 'SJJ', 'europe'],
  Botswana: ['Sir Seretse Khama International Airport', 'GBE', 'africa'],
  Brazil: ['Rio de Janeiro Galeao International Airport', 'GIG', 'americas'],
  Brunei: ['Brunei International Airport', 'BWN', 'se_east_asia'],
  Bulgaria: ['Sofia Airport', 'SOF', 'europe'],
  'Burkina Faso': ['Thomas Sankara International Airport', 'OUA', 'africa'],
  Burundi: ['Melchior Ndadaye International Airport', 'BJM', 'africa'],
  'Cabo Verde': ['Amilcar Cabral International Airport', 'SID', 'africa'],
  Cambodia: ['Siem Reap–Angkor International Airport', 'SAI', 'se_east_asia'],
  Cameroon: ['Yaounde Nsimalen International Airport', 'NSI', 'africa'],
  Canada: ['Vancouver International Airport', 'YVR', 'americas'],
  'Central African Republic': ['Bangui M\'Poko International Airport', 'BGF', 'africa'],
  Chad: ['N\'Djamena International Airport', 'NDJ', 'africa'],
  Chile: ['Arturo Merino Benitez International Airport', 'SCL', 'americas'],
  China: ['Beijing Capital International Airport', 'PEK', 'se_east_asia'],
  Colombia: ['El Dorado International Airport', 'BOG', 'americas'],
  Comoros: ['Prince Said Ibrahim International Airport', 'HAH', 'africa'],
  Congo: ['Maya-Maya Airport', 'BZV', 'africa'],
  'Costa Rica': ['Juan Santamaria International Airport', 'SJO', 'americas'],
  Croatia: ['Dubrovnik Airport', 'DBV', 'europe'],
  Cuba: ['Jose Marti International Airport', 'HAV', 'americas'],
  Cyprus: ['Larnaca International Airport', 'LCA', 'europe'],
  'Czech Republic': ['Vaclav Havel Airport Prague', 'PRG', 'europe'],
  'Democratic Republic of the Congo': ['N\'djili International Airport', 'FIH', 'africa'],
  Denmark: ['Copenhagen Airport', 'CPH', 'europe'],
  Djibouti: ['Djibouti–Ambouli International Airport', 'JIB', 'africa'],
  Dominica: ['Douglas–Charles Airport', 'DOM', 'americas'],
  'Dominican Republic': ['Punta Cana International Airport', 'PUJ', 'americas'],
  Ecuador: ['Mariscal Sucre International Airport', 'UIO', 'americas'],
  Egypt: ['Cairo International Airport', 'CAI', 'middle_east'],
  'El Salvador': ['El Salvador International Airport', 'SAL', 'americas'],
  'Equatorial Guinea': ['Malabo International Airport', 'SSG', 'africa'],
  Eritrea: ['Asmara International Airport', 'ASM', 'africa'],
  Estonia: ['Lennart Meri Tallinn Airport', 'TLL', 'europe'],
  Eswatini: ['King Mswati III International Airport', 'SHO', 'africa'],
  Ethiopia: ['Bole International Airport', 'ADD', 'africa'],
  Fiji: ['Nadi International Airport', 'NAN', 'oceania'],
  Finland: ['Helsinki-Vantaa Airport', 'HEL', 'europe'],
  France: ['Paris Charles de Gaulle Airport', 'CDG', 'europe'],
  Gabon: ['Leon-Mba International Airport', 'LBV', 'africa'],
  Gambia: ['Banjul International Airport', 'BJL', 'africa'],
  Georgia: ['Tbilisi International Airport', 'TBS', 'europe'],
  Germany: ['Munich International Airport', 'MUC', 'europe'],
  Ghana: ['Kotoka International Airport', 'ACC', 'africa'],
  Greece: ['Athens International Airport', 'ATH', 'europe'],
  Grenada: ['Maurice Bishop International Airport', 'GND', 'americas'],
  Guatemala: ['La Aurora International Airport', 'GUA', 'americas'],
  Guinea: ['Ahmed Sekou Toure International Airport', 'CKY', 'africa'],
  'Guinea-Bissau': ['Osvaldo Vieira International Airport', 'OXB', 'africa'],
  Guyana: ['Cheddi Jagan International Airport', 'GEO', 'americas'],
  Haiti: ['Toussaint Louverture International Airport', 'PAP', 'americas'],
  Honduras: ['Juan Manuel Galvez International Airport', 'RTB', 'americas'],
  Hungary: ['Budapest Ferenc Liszt International Airport', 'BUD', 'europe'],
  Iceland: ['Keflavik International Airport', 'KEF', 'europe'],
  India: ['Indira Gandhi International Airport', 'DEL', 'domestic'],
  Indonesia: ['Ngurah Rai International Airport', 'DPS', 'se_east_asia'],
  Iran: ['Imam Khomeini International Airport', 'IKA', 'middle_east'],
  Iraq: ['Baghdad International Airport', 'BGW', 'middle_east'],
  Ireland: ['Dublin Airport', 'DUB', 'europe'],
  Israel: ['Ben Gurion Airport', 'TLV', 'middle_east'],
  Italy: ['Leonardo da Vinci–Fiumicino Airport', 'FCO', 'europe'],
  'Ivory Coast': ['Felix-Houphouet-Boigny International Airport', 'ABJ', 'africa'],
  Jamaica: ['Sangster International Airport', 'MBJ', 'americas'],
  Japan: ['Tokyo Haneda International Airport', 'HND', 'se_east_asia'],
  Jordan: ['Queen Alia International Airport', 'AMM', 'middle_east'],
  Kazakhstan: ['Almaty International Airport', 'ALA', 'south_asia'],
  Kenya: ['Jomo Kenyatta International Airport', 'NBO', 'africa'],
  Kiribati: ['Bonriki International Airport', 'TRW', 'oceania'],
  Kuwait: ['Kuwait International Airport', 'KWI', 'middle_east'],
  Kyrgyzstan: ['Manas International Airport', 'FRU', 'south_asia'],
  Laos: ['Luang Prabang International Airport', 'LPQ', 'se_east_asia'],
  Latvia: ['Riga International Airport', 'RIX', 'europe'],
  Lebanon: ['Beirut–Rafic Hariri International Airport', 'BEY', 'middle_east'],
  Lesotho: ['Moshoeshoe I International Airport', 'MSU', 'africa'],
  Liberia: ['Roberts International Airport', 'ROB', 'africa'],
  Libya: ['Mitiga International Airport', 'MJI', 'africa'],
  Liechtenstein: ['Zurich Airport (Liechtenstein Transfer)', 'ZRH', 'europe'],
  Lithuania: ['Vilnius Čiurlionis Airport', 'VNO', 'europe'],
  Luxembourg: ['Luxembourg Airport', 'LUX', 'europe'],
  Madagascar: ['Ivato International Airport', 'TNR', 'africa'],
  Malawi: ['Kamuzu International Airport', 'LLW', 'africa'],
  Malaysia: ['Kuala Lumpur International Airport', 'KUL', 'se_east_asia'],
  Maldives: ['Velana International Airport', 'MLE', 'south_asia'],
  Mali: ['Modibo Keita International Airport', 'BKO', 'africa'],
  Malta: ['Malta International Airport', 'MLA', 'europe'],
  'Marshall Islands': ['Marshall Islands International Airport', 'MAJ', 'oceania'],
  Mauritania: ['Nouakchott–Oumtounsy International Airport', 'NKC', 'africa'],
  Mauritius: ['Sir Seewoosagur Ramgoolam International Airport', 'MRU', 'africa'],
  Mexico: ['Mexico City International Airport', 'MEX', 'americas'],
  Micronesia: ['Pohnpei International Airport', 'PNI', 'oceania'],
  Moldova: ['Chisinau International Airport', 'RMO', 'europe'],
  Monaco: ['Nice Cote d\'Azur Heliport Hub', 'NCE', 'europe'],
  Mongolia: ['Chinggis Khaan International Airport', 'UBN', 'se_east_asia'],
  Montenegro: ['Tivat Airport', 'TIV', 'europe'],
  Morocco: ['Marrakesh Menara Airport', 'RAK', 'africa'],
  Mozambique: ['Maputo International Airport', 'MPM', 'africa'],
  Myanmar: ['Yangon International Airport', 'RGN', 'se_east_asia'],
  Namibia: ['Hosea Kutako International Airport', 'WDH', 'africa'],
  Nauru: ['Nauru International Airport', 'INU', 'oceania'],
  Nepal: ['Tribhuvan International Airport', 'KTM', 'south_asia'],
  Netherlands: ['Amsterdam Airport Schiphol', 'AMS', 'europe'],
  'New Zealand': ['Auckland Airport', 'AKL', 'oceania'],
  Nicaragua: ['Augusto C. Sandino International Airport', 'MGA', 'americas'],
  Niger: ['Diori Hamani International Airport', 'NIM', 'africa'],
  Nigeria: ['Murtala Muhammed International Airport', 'LOS', 'africa'],
  'North Korea': ['Pyongyang Sunan International Airport', 'FNJ', 'se_east_asia'],
  'North Macedonia': ['Skopje International Airport', 'SKP', 'europe'],
  Norway: ['Oslo Gardermoen Airport', 'OSL', 'europe'],
  Oman: ['Muscat International Airport', 'MCT', 'middle_east'],
  Pakistan: ['Islamabad International Airport', 'ISB', 'south_asia'],
  Palau: ['Roman Tmetuchl International Airport', 'ROR', 'oceania'],
  Palestine: ['Queen Alia Regional Gateway', 'AMM', 'middle_east'],
  Panama: ['Tocumen International Airport', 'PTY', 'americas'],
  'Papua New Guinea': ['Jacksons International Airport', 'POM', 'oceania'],
  Paraguay: ['Silvio Pettirossi International Airport', 'ASU', 'americas'],
  Peru: ['Jorge Chavez International Airport', 'LIM', 'americas'],
  Philippines: ['Ninoy Aquino International Airport', 'MNL', 'se_east_asia'],
  Poland: ['Krakow John Paul II International Airport', 'KRK', 'europe'],
  Portugal: ['Humberto Delgado Airport Lisbon', 'LIS', 'europe'],
  Qatar: ['Hamad International Airport', 'DOH', 'middle_east'],
  Romania: ['Henri Coanda International Airport', 'OTP', 'europe'],
  Russia: ['Sheremetyevo International Airport', 'SVO', 'europe'],
  Rwanda: ['Kigali International Airport', 'KGL', 'africa'],
  'Saint Kitts and Nevis': ['Robert L. Bradshaw International Airport', 'SKB', 'americas'],
  'Saint Lucia': ['Hewanorra International Airport', 'UVF', 'americas'],
  'Saint Vincent and the Grenadines': ['Argyle International Airport', 'SVD', 'americas'],
  Samoa: ['Faleolo International Airport', 'APW', 'oceania'],
  'San Marino': ['Federico Fellini Rimini Airport', 'RMI', 'europe'],
  'Sao Tome and Principe': ['Sao Tome International Airport', 'TMS', 'africa'],
  'Saudi Arabia': ['King Khalid International Airport', 'RUH', 'middle_east'],
  Senegal: ['Blaise Diagne International Airport', 'DSS', 'africa'],
  Serbia: ['Belgrade Nikola Tesla Airport', 'BEG', 'europe'],
  Seychelles: ['Seychelles International Airport', 'SEZ', 'africa'],
  'Sierra Leone': ['Lungi International Airport', 'FNA', 'africa'],
  Singapore: ['Singapore Changi Airport', 'SIN', 'se_east_asia'],
  Slovakia: ['M. R. Stefanik Airport', 'BTS', 'europe'],
  Slovenia: ['Ljubljana Joze Pucnik Airport', 'LJU', 'europe'],
  'Solomon Islands': ['Honiara International Airport', 'HIR', 'oceania'],
  Somalia: ['Aden Adde International Airport', 'MGQ', 'africa'],
  'South Africa': ['Cape Town International Airport', 'CPT', 'africa'],
  'South Korea': ['Incheon International Airport', 'ICN', 'se_east_asia'],
  'South Sudan': ['Juba International Airport', 'JUB', 'africa'],
  Spain: ['Josep Tarradellas Barcelona–El Prat Airport', 'BCN', 'europe'],
  'Sri Lanka': ['Bandaranaike International Airport', 'CMB', 'south_asia'],
  Sudan: ['Port Sudan International Airport', 'PZU', 'africa'],
  Suriname: ['Johan Adolf Pengel International Airport', 'PBM', 'americas'],
  Sweden: ['Stockholm Arlanda Airport', 'ARN', 'europe'],
  Switzerland: ['Zurich Airport', 'ZRH', 'europe'],
  Syria: ['Damascus International Airport', 'DAM', 'middle_east'],
  Tajikistan: ['Dushanbe International Airport', 'DYU', 'south_asia'],
  Tanzania: ['Kilimanjaro International Airport', 'JRO', 'africa'],
  Thailand: ['Suvarnabhumi Airport Bangkok', 'BKK', 'se_east_asia'],
  'Timor-Leste': ['Presidente Nicolau Lobato International Airport', 'DIL', 'se_east_asia'],
  Togo: ['Gnassingbe Eyadema International Airport', 'LFW', 'africa'],
  Tonga: ['Fua\'amotu International Airport', 'TBU', 'oceania'],
  'Trinidad and Tobago': ['Piarco International Airport', 'POS', 'americas'],
  Tunisia: ['Tunis–Carthage International Airport', 'TUN', 'africa'],
  Turkey: ['Istanbul Airport', 'IST', 'europe'],
  Turkmenistan: ['Ashgabat International Airport', 'ASB', 'south_asia'],
  Tuvalu: ['Funafuti International Airport', 'FUN', 'oceania'],
  Uganda: ['Entebbe International Airport', 'EBB', 'africa'],
  Ukraine: ['Lviv Danylo Halytskyi International Airport', 'LWO', 'europe'],
  'United Arab Emirates': ['Dubai International Airport', 'DXB', 'middle_east'],
  'United Kingdom': ['London Heathrow Airport', 'LHR', 'europe'],
  'United States': ['John F. Kennedy International Airport', 'JFK', 'americas'],
  Uruguay: ['Carrasco International Airport', 'MVD', 'americas'],
  Uzbekistan: ['Samarkand International Airport', 'SKD', 'south_asia'],
  Vanuatu: ['Bauerfield International Airport', 'VLI', 'oceania'],
  'Vatican City': ['Leonardo da Vinci–Fiumicino Airport', 'FCO', 'europe'],
  Venezuela: ['Simon Bolivar International Airport', 'CCS', 'americas'],
  Vietnam: ['Noi Bai International Airport Hanoi', 'HAN', 'se_east_asia'],
  Yemen: ['Socotra Airport', 'SCT', 'middle_east'],
  Zambia: ['Harry Mwanga Nkumbula International Airport', 'LVI', 'africa'],
  Zimbabwe: ['Victoria Falls Airport', 'VFA', 'africa'],
};

const ORIGIN_HUBS = [
  { city: 'New Delhi', code: 'DEL' },
  { city: 'Mumbai', code: 'BOM' },
  { city: 'Bengaluru', code: 'BLR' },
  { city: 'Hyderabad', code: 'HYD' },
  { city: 'Chennai', code: 'MAA' },
  { city: 'Kolkata', code: 'CCU' },
  { city: 'Ahmedabad', code: 'AMD' },
] as const;

interface AirlineProfile {
  name: string;
  code: string;
}

const REGION_AIRLINES: Record<AirportInfo['region'], ReadonlyArray<AirlineProfile>> = {
  domestic: [
    { name: 'IndiGo', code: '6E' },
    { name: 'Air India', code: 'AI' },
    { name: 'Akasa Air', code: 'QP' },
    { name: 'Air India Express', code: 'IX' },
  ],
  south_asia: [
    { name: 'IndiGo', code: '6E' },
    { name: 'Air India', code: 'AI' },
    { name: 'SriLankan Airlines', code: 'UL' },
    { name: 'Uzbekistan Airways', code: 'HY' },
  ],
  middle_east: [
    { name: 'Emirates', code: 'EK' },
    { name: 'Qatar Airways', code: 'QR' },
    { name: 'Etihad Airways', code: 'EY' },
    { name: 'Air India', code: 'AI' },
  ],
  se_east_asia: [
    { name: 'Singapore Airlines', code: 'SQ' },
    { name: 'Thai Airways', code: 'TG' },
    { name: 'ANA', code: 'NH' },
    { name: 'IndiGo', code: '6E' },
  ],
  europe: [
    { name: 'Lufthansa', code: 'LH' },
    { name: 'Air France', code: 'AF' },
    { name: 'British Airways', code: 'BA' },
    { name: 'Swiss International', code: 'LX' },
  ],
  africa: [
    { name: 'Ethiopian Airlines', code: 'ET' },
    { name: 'Kenya Airways', code: 'KQ' },
    { name: 'Qatar Airways', code: 'QR' },
    { name: 'Emirates', code: 'EK' },
  ],
  americas: [
    { name: 'United Airlines', code: 'UA' },
    { name: 'Air Canada', code: 'AC' },
    { name: 'Lufthansa', code: 'LH' },
    { name: 'Emirates', code: 'EK' },
  ],
  oceania: [
    { name: 'Qantas', code: 'QF' },
    { name: 'Singapore Airlines', code: 'SQ' },
    { name: 'Air New Zealand', code: 'NZ' },
    { name: 'Malaysia Airlines', code: 'MH' },
  ],
};

const REGION_BASE_MINUTES: Record<AirportInfo['region'], number> = {
  domestic: 145,
  south_asia: 195,
  middle_east: 245,
  se_east_asia: 390,
  europe: 575,
  africa: 640,
  americas: 1060,
  oceania: 840,
};

const REGION_BASE_FARE: Record<AirportInfo['region'], number> = {
  domestic: 7600,
  south_asia: 21800,
  middle_east: 28900,
  se_east_asia: 39500,
  europe: 61500,
  africa: 66000,
  americas: 96500,
  oceania: 79000,
};

function resolveAirportInfo(slug: string, country: string): AirportInfo {
  if (SLUG_AIRPORT_MAP[slug]) {
    return SLUG_AIRPORT_MAP[slug];
  }
  const entry = COUNTRY_AIRPORT_MAP[country];
  if (entry) {
    return { airport: entry[0], code: entry[1], region: entry[2] };
  }
  const code = country.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'INT';
  return { airport: `${country} International Airport`, code, region: 'europe' };
}

function formatTime(totalMinutes: number): string {
  const normalized = ((totalMinutes % 1440) + 1440) % 1440;
  const hh = Math.floor(normalized / 60);
  const mm = normalized % 60;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

function formatDuration(minutes: number): string {
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hrs}h ${String(mins).padStart(2, '0')}m`;
}

export function buildFlightsForDestination(dest: {
  id: number;
  slug: string;
  country: string;
}): FlightSeedRecord[] {
  const info = resolveAirportInfo(dest.slug, dest.country);
  const airlines = REGION_AIRLINES[info.region];
  const baseMins = REGION_BASE_MINUTES[info.region];
  const baseFare = REGION_BASE_FARE[info.region];

  if (info.region === 'domestic') {
    const validDomesticHubs = ORIGIN_HUBS.filter((hub) => hub.code !== info.code).slice(0, 5);
    const depStarts = [375, 535, 765, 995, 1185]; // 06:15, 08:55, 12:45, 16:35, 19:45

    return validDomesticHubs.map((hub, idx) => {
      const airline = airlines[(dest.id + idx) % airlines.length];
      const stops = idx === 4 && (info.code === 'KUU' || info.code === 'IXZ' || info.code === 'IXL') ? 1 : 0;
      const durationMins = 85 + ((dest.id * 13 + idx * 19) % 75) + stops * 95;
      const depMins = depStarts[idx] + ((dest.id * 7) % 20);
      const arrMins = depMins + durationMins;
      const flightNum = `${airline.code}-${120 + ((dest.id * 23 + idx * 41) % 860)}`;
      const cabinClass = idx === 2 ? 'Flex Economy' : 'Economy';
      const domesticBase = info.code === 'IXZ' || info.code === 'IXL' || info.code === 'SXR' ? 7900 : 5400;
      const fareMultiplier = idx === 2 ? 1.18 : stops === 0 ? 1.04 : 0.92;
      const jitter = ((dest.id * 29 + idx * 17) % 12) * 200;
      const ticketPrice = Math.round((domesticBase * fareMultiplier + jitter) / 100) * 100;
      const seatsAvailable = 8 + ((dest.id * 5 + idx * 7) % 24);

      return {
        destinationId: dest.id,
        airlineName: airline.name,
        airlineCode: airline.code,
        flightNumber: flightNum,
        originCity: hub.city,
        originCode: hub.code,
        destinationAirport: info.airport,
        destinationCode: info.code,
        departureTime: formatTime(depMins),
        arrivalTime: formatTime(arrMins),
        durationText: formatDuration(durationMins),
        stops,
        cabinClass,
        ticketPrice,
        seatsAvailable,
      };
    });
  }

  // Seed 4 flights per international destination across major Indian departure hubs
  const hubIndices = [0, 1, 2, dest.id % 2 === 0 ? 3 : 4];
  const depStarts = [385, 580, 865, 1335]; // 06:25, 09:40, 14:25, 22:15

  return hubIndices.map((hubIdx, idx) => {
    const hub = ORIGIN_HUBS[hubIdx];
    const airline = airlines[(dest.id + idx) % airlines.length];
    const stops =
      info.region === 'south_asia' || info.region === 'middle_east'
        ? idx === 3
          ? 1
          : 0
        : info.region === 'europe' || info.region === 'se_east_asia'
          ? idx < 2
            ? 0
            : 1
          : 1;

    const durationMins = baseMins + stops * 115 + ((dest.id * 11 + idx * 23) % 45);
    const depMins = depStarts[idx] + ((dest.id * 5) % 25);
    const arrMins = depMins + durationMins;
    const flightNum = `${airline.code}-${110 + ((dest.id * 17 + idx * 31) % 850)}`;
    const cabinClass = idx === 2 ? 'Premium Economy' : 'Economy';
    const fareMultiplier = idx === 2 ? 1.24 : stops === 0 ? 1.06 : 0.94;
    const jitter = ((dest.id * 37 + idx * 19) % 15) * 250;
    const ticketPrice = Math.round((baseFare * fareMultiplier + jitter) / 100) * 100;
    const seatsAvailable = 6 + ((dest.id * 3 + idx * 7) % 26);

    return {
      destinationId: dest.id,
      airlineName: airline.name,
      airlineCode: airline.code,
      flightNumber: flightNum,
      originCity: hub.city,
      originCode: hub.code,
      destinationAirport: info.airport,
      destinationCode: info.code,
      departureTime: formatTime(depMins),
      arrivalTime: formatTime(arrMins),
      durationText: formatDuration(durationMins),
      stops,
      cabinClass,
      ticketPrice,
      seatsAvailable,
    };
  });
}
