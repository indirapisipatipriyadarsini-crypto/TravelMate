import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { buildAllWorldCountrySeeds } from './worldCountries.ts';
import { INDIA_DOMESTIC_SEEDS } from './indiaDomesticSeeds.ts';
import { buildFlightsForDestination } from './flightSeeds.ts';
import { buildPlacesAndHotelsForDestination } from './placesAndHotelsSeeds.ts';
import type { Attraction, Booking, Destination, Flight, Hotel, ItineraryDay, PublicUser, Review, UserRole, BookingStatus } from '../types/travel.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'travelmate.db');

let dbInstance: DatabaseSync | null = null;

export function getDb(): DatabaseSync {
  if (dbInstance) {
    return dbInstance;
  }

  fs.mkdirSync(DATA_DIR, { recursive: true });
  const db = new DatabaseSync(DB_PATH);

  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT NOT NULL DEFAULT '',
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS destinations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      location TEXT NOT NULL,
      country TEXT NOT NULL,
      category TEXT NOT NULL,
      duration_days INTEGER NOT NULL,
      duration_nights INTEGER NOT NULL,
      price_per_person REAL NOT NULL,
      rating REAL NOT NULL DEFAULT 4.8,
      review_count INTEGER NOT NULL DEFAULT 0,
      is_popular INTEGER NOT NULL DEFAULT 1,
      is_featured_package INTEGER NOT NULL DEFAULT 1,
      image_url TEXT NOT NULL,
      short_description TEXT NOT NULL,
      description TEXT NOT NULL,
      best_time TEXT NOT NULL,
      highlights_json TEXT NOT NULL,
      inclusions_json TEXT NOT NULL,
      itinerary_json TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS attractions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      destination_id INTEGER NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      area TEXT NOT NULL,
      category TEXT NOT NULL,
      visit_duration TEXT NOT NULL,
      entry_fee TEXT NOT NULL,
      description TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS hotels (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      destination_id INTEGER NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
      hotel_name TEXT NOT NULL,
      neighborhood TEXT NOT NULL,
      star_rating INTEGER NOT NULL CHECK (star_rating >= 3 AND star_rating <= 5),
      guest_rating REAL NOT NULL DEFAULT 4.6,
      room_type TEXT NOT NULL,
      board_basis TEXT NOT NULL,
      check_in_time TEXT NOT NULL DEFAULT '14:00',
      check_out_time TEXT NOT NULL DEFAULT '11:00',
      price_per_night REAL NOT NULL,
      amenities_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS flights (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      destination_id INTEGER NOT NULL REFERENCES destinations(id) ON DELETE CASCADE,
      airline_name TEXT NOT NULL,
      airline_code TEXT NOT NULL,
      flight_number TEXT NOT NULL,
      origin_city TEXT NOT NULL,
      origin_code TEXT NOT NULL,
      destination_airport TEXT NOT NULL,
      destination_code TEXT NOT NULL,
      departure_time TEXT NOT NULL,
      arrival_time TEXT NOT NULL,
      duration_text TEXT NOT NULL,
      stops INTEGER NOT NULL DEFAULT 0,
      cabin_class TEXT NOT NULL DEFAULT 'Economy',
      ticket_price REAL NOT NULL,
      seats_available INTEGER NOT NULL DEFAULT 18,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      booking_reference TEXT NOT NULL UNIQUE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      destination_id INTEGER NOT NULL REFERENCES destinations(id) ON DELETE RESTRICT,
      flight_id INTEGER NULL REFERENCES flights(id) ON DELETE SET NULL,
      flight_summary TEXT NOT NULL DEFAULT '',
      flight_price REAL NOT NULL DEFAULT 0,
      hotel_id INTEGER NULL REFERENCES hotels(id) ON DELETE SET NULL,
      hotel_summary TEXT NOT NULL DEFAULT '',
      hotel_price REAL NOT NULL DEFAULT 0,
      travel_date TEXT NOT NULL,
      travellers INTEGER NOT NULL CHECK (travellers >= 1 AND travellers <= 20),
      unit_price REAL NOT NULL,
      taxes_amount REAL NOT NULL,
      total_price REAL NOT NULL,
      contact_phone TEXT NOT NULL,
      special_requests TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'Confirmed' CHECK (status IN ('Pending', 'Confirmed', 'Completed', 'Cancelled')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      destination_id INTEGER REFERENCES destinations(id) ON DELETE SET NULL,
      author_name TEXT NOT NULL,
      author_city TEXT NOT NULL,
      trip_label TEXT NOT NULL,
      rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
      quote TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_destinations_category ON destinations(category);
    CREATE INDEX IF NOT EXISTS idx_attractions_destination_id ON attractions(destination_id);
    CREATE INDEX IF NOT EXISTS idx_hotels_destination_id ON hotels(destination_id);
    CREATE INDEX IF NOT EXISTS idx_flights_destination_id ON flights(destination_id);
    CREATE INDEX IF NOT EXISTS idx_flights_origin_code ON flights(origin_code);
    CREATE INDEX IF NOT EXISTS idx_bookings_user_id ON bookings(user_id);
    CREATE INDEX IF NOT EXISTS idx_bookings_destination_id ON bookings(destination_id);
  `);

  migrateSchema(db);
  seedInitialData(db);
  dbInstance = db;
  return db;
}

function migrateSchema(db: DatabaseSync): void {
  const bookingCols = db.prepare('PRAGMA table_info(bookings)').all() as Array<{ name: string }>;
  const colNames = new Set(bookingCols.map((c) => c.name));
  if (!colNames.has('flight_id')) {
    db.exec('ALTER TABLE bookings ADD COLUMN flight_id INTEGER NULL REFERENCES flights(id) ON DELETE SET NULL');
  }
  if (!colNames.has('flight_summary')) {
    db.exec("ALTER TABLE bookings ADD COLUMN flight_summary TEXT NOT NULL DEFAULT ''");
  }
  if (!colNames.has('flight_price')) {
    db.exec('ALTER TABLE bookings ADD COLUMN flight_price REAL NOT NULL DEFAULT 0');
  }
  if (!colNames.has('hotel_id')) {
    db.exec('ALTER TABLE bookings ADD COLUMN hotel_id INTEGER NULL REFERENCES hotels(id) ON DELETE SET NULL');
  }
  if (!colNames.has('hotel_summary')) {
    db.exec("ALTER TABLE bookings ADD COLUMN hotel_summary TEXT NOT NULL DEFAULT ''");
  }
  if (!colNames.has('hotel_price')) {
    db.exec('ALTER TABLE bookings ADD COLUMN hotel_price REAL NOT NULL DEFAULT 0');
  }
}

function seedInitialData(db: DatabaseSync): void {
  const destCountRow = db.prepare('SELECT COUNT(*) AS count FROM destinations').get() as { count: number };
  if (destCountRow.count === 0) {
    const insertDest = db.prepare(`
      INSERT INTO destinations (
        slug, title, location, country, category, duration_days, duration_nights,
        price_per_person, rating, review_count, is_popular, is_featured_package,
        image_url, short_description, description, best_time,
        highlights_json, inclusions_json, itinerary_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const seedDestinations: Array<{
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
    }> = [
      {
        slug: 'goa-coastal-retreat',
        title: 'Goa Coastal Retreat',
        location: 'North & South Goa',
        country: 'India',
        category: 'Beach',
        durationDays: 5,
        durationNights: 4,
        pricePerPerson: 18500,
        rating: 4.9,
        reviewCount: 428,
        isPopular: 1,
        isFeaturedPackage: 1,
        imageUrl: '/src/assets/images/dest_goa_beach_1797182601381.jpg',
        shortDescription: 'Palm-fringed shores, Portuguese heritage quarters, and private sunset catamaran cruising.',
        description: 'Unwind along Goa\'s quiet southern coves and vibrant northern promenades with boutique beachfront stays, curated spice plantation tours, and guided Fontainhas heritage walks designed for effortless coastal relaxation.',
        bestTime: 'October to March',
        highlights: [
          '4 nights in a boutique beachfront resort',
          'Private sunset catamaran cruise on the Mandovi',
          'Guided Fontainhas Latin Quarter & Old Goa walk',
          'South Goa coastal cove excursion'
        ],
        inclusions: ['4-Star Beachfront Stay', 'Daily Buffet Breakfast', 'AC Airport Transfers', 'Private Sightseeing Cab'],
        itinerary: [
          { day: 1, title: 'Arrival & Beachfront Check-In', summary: 'Private airport pickup and welcome refreshments at your palm-lined coastal resort.' },
          { day: 2, title: 'Old Goa & Fontainhas Heritage', summary: 'Morning walk through historic basilicas and colorful lanes followed by a spice estate lunch.' },
          { day: 3, title: 'South Goa Coves & Catamaran Cruise', summary: 'Explore Agonda and Palolem beaches before boarding a golden-hour sailing boat.' },
          { day: 4, title: 'Coastal Leisure & Wellness', summary: 'Unscheduled day for ocean swims, cafe hopping, or Ayurvedic spa treatments.' },
          { day: 5, title: 'Departure', summary: 'Relaxed breakfast followed by private airport drop-off.' }
        ]
      },
      {
        slug: 'kashmir-alpine-valley',
        title: 'Kashmir Alpine Valley',
        location: 'Srinagar, Gulmarg & Pahalgam',
        country: 'India',
        category: 'Mountain',
        durationDays: 6,
        durationNights: 5,
        pricePerPerson: 29900,
        rating: 4.95,
        reviewCount: 512,
        isPopular: 1,
        isFeaturedPackage: 1,
        imageUrl: '/src/assets/images/dest_kashmir_lake_1797182602180.jpg',
        shortDescription: 'Walnut-wood houseboats on Dal Lake, Gulmarg alpine meadows, and serene Pahalgam valleys.',
        description: 'Experience Kashmir at an unhurried pace with an authentic stay aboard a carved cedar houseboat, Gondola rides across snow-draped ridges in Gulmarg, and riverside trails along the Lidder in Pahalgam.',
        bestTime: 'March to October & Winter Snow',
        highlights: [
          'Sunrise Shikara glide across mirror-calm Dal Lake',
          'Gulmarg Gondola alpine ridge ascent',
          'Mughal Gardens & Old Srinagar craft bazaar',
          'Betaab Valley & Lidder riverside picnic'
        ],
        inclusions: ['Deluxe Houseboat & 4-Star Stays', 'Breakfast & Kashmiri Dinner', 'Heated SUV Transfers', 'Gondola Assistance'],
        itinerary: [
          { day: 1, title: 'Srinagar Arrival & Houseboat Welcome', summary: 'Private transfer to Dal Lake and warm saffron Kahwa aboard a heritage houseboat.' },
          { day: 2, title: 'Mughal Gardens & Sunset Shikara', summary: 'Visit Nishat Bagh and Shalimar Bagh before an evening glide across floating gardens.' },
          { day: 3, title: 'Gulmarg Alpine Excursion', summary: 'Day trip to Gulmarg meadows with Gondola cable car access to Apharwat slopes.' },
          { day: 4, title: 'Drive to Pahalgam', summary: 'Scenic journey through Pampore saffron fields to your riverside mountain hotel.' },
          { day: 5, title: 'Aru & Betaab Valley', summary: 'Guided exploration of pine forests and glacier-fed Himalayan streams.' },
          { day: 6, title: 'Srinagar Departure', summary: 'Morning airport transfer after breakfast.' }
        ]
      },
      {
        slug: 'jaipur-royal-heritage',
        title: 'Jaipur Royal Heritage',
        location: 'Jaipur & Amer, Rajasthan',
        country: 'India',
        category: 'Heritage',
        durationDays: 4,
        durationNights: 3,
        pricePerPerson: 16400,
        rating: 4.85,
        reviewCount: 319,
        isPopular: 1,
        isFeaturedPackage: 1,
        imageUrl: '/src/assets/images/dest_jaipur_palace_1797182602745.jpg',
        shortDescription: 'Pink sandstone palaces, hilltop Amer Fort citadels, and curated Rajasthani culinary evenings.',
        description: 'Step into Rajasthan\'s royal architectural legacy with stays in restored haveli estates, private morning access to Amer Fort, and evening courtyard dining paired with folk music.',
        bestTime: 'October to March',
        highlights: [
          'Guided tour of Amer Fort, City Palace & Hawa Mahal',
          'Restored heritage haveli stay with courtyard pool',
          'Sunset panoramic views from Nahargarh Fort',
          'Bapu Bazaar & Johari gemstone artisan walk'
        ],
        inclusions: ['Heritage Haveli Accommodation', 'Daily Breakfast & 1 Royal Dinner', 'AC Private Chauffeur', 'Local Historian Guide'],
        itinerary: [
          { day: 1, title: 'Arrival & Pink City Courtyard', summary: 'Check in to your restored heritage haveli and enjoy an evening lantern-lit walk.' },
          { day: 2, title: 'Amer Fort & Jal Mahal', summary: 'Morning ascent to Amer Fort followed by Jantar Mantar and City Palace chambers.' },
          { day: 3, title: 'Artisans, Bazaars & Nahargarh Sunset', summary: 'Block-printing workshop in Sanganer and sunset views overlooking Jaipur.' },
          { day: 4, title: 'Departure', summary: 'Breakfast and private drop-off to airport or railway station.' }
        ]
      },
      {
        slug: 'kerala-backwater-serenity',
        title: 'Kerala Backwater Serenity',
        location: 'Alleppey, Kumarakom & Munnar',
        country: 'India',
        category: 'Backwaters',
        durationDays: 5,
        durationNights: 4,
        pricePerPerson: 22800,
        rating: 4.92,
        reviewCount: 386,
        isPopular: 1,
        isFeaturedPackage: 1,
        imageUrl: '/src/assets/images/dest_kerala_houseboat_1797182600389.jpg',
        shortDescription: 'Private luxury kettuvallam houseboats, emerald tea estates, and traditional Ayurvedic wellness.',
        description: 'Drift through palm-fringed canals on a private crewed kettuvallam houseboat before ascending into Munnar\'s misty tea plantations for cardamom-scented mountain air.',
        bestTime: 'September to March',
        highlights: [
          'Overnight private luxury houseboat with onboard chef',
          'Munnar Eravikulam & tea plantation trail',
          'Authentic Kerala Sadya & fresh catch coastal meals',
          'Rejuvenating Abhyanga wellness session'
        ],
        inclusions: ['Tea Estate Resort & Private Houseboat', 'All Houseboat Meals & Breakfasts', 'Private AC Sedan', 'Backwater Cruise'],
        itinerary: [
          { day: 1, title: 'Kochi Arrival to Munnar Hills', summary: 'Scenic drive past Cheeyappara waterfalls into Munnar\'s emerald tea hills.' },
          { day: 2, title: 'Munnar Tea Gardens & Viewpoints', summary: 'Tea museum visit, Mattupetty Dam, and misty shola forest trails.' },
          { day: 3, title: 'Alleppey Private Houseboat', summary: 'Board your private wooden kettuvallam at noon and cruise Vembanad canals.' },
          { day: 4, title: 'Kumarakom Lakeside Resort', summary: 'Disembark after breakfast for a tranquil lakeside wellness stay.' },
          { day: 5, title: 'Kochi Departure', summary: 'Transfer to Cochin International Airport via Fort Kochi.' }
        ]
      },
      {
        slug: 'uluwatu-cliffside-bali',
        title: 'Uluwatu Cliffside Bali',
        location: 'Uluwatu, Ubud & Seminyak',
        country: 'Indonesia',
        category: 'International',
        durationDays: 6,
        durationNights: 5,
        pricePerPerson: 46500,
        rating: 4.94,
        reviewCount: 604,
        isPopular: 1,
        isFeaturedPackage: 1,
        imageUrl: '/src/assets/images/dest_bali_cliffs_1797182601261.jpg',
        shortDescription: 'Oceanfront limestone cliffs, jungle infinity villas in Ubud, and sunset temple ceremonies.',
        description: 'Pair Bali\'s dramatic southern limestone cliffs with tranquil Ubud rice terraces. Includes private airport transfers, cliffside infinity pool stays, and guided temple culture tours.',
        bestTime: 'April to October',
        highlights: [
          'Cliffside Uluwatu Temple & sunset Kecak dance',
          'Ubud Tegalalang rice terraces & sacred water temple',
          'Nusa Penida fast-boat island day excursion',
          'Private pool villa upgrade options'
        ],
        inclusions: ['5-Night Boutique Resorts', 'Daily Breakfast & 2 Lunches', 'Private Island Chauffeur', 'Nusa Penida Boat Tickets'],
        itinerary: [
          { day: 1, title: 'Denpasar Arrival & Ubud Jungle Villa', summary: 'Airport meet-and-greet and transfer to Ubud\'s lush river valley.' },
          { day: 2, title: 'Tegalalang & Tirta Empul', summary: 'Morning swing over terraced paddies and Balinese purification temple visit.' },
          { day: 3, title: 'Nusa Penida Island Day Tour', summary: 'Fast boat crossing to Kelingking cliffs and Crystal Bay snorkeling.' },
          { day: 4, title: 'Transfer to Uluwatu Cliffs', summary: 'Check in to your oceanfront cliff resort and evening Kecak fire dance.' },
          { day: 5, title: 'Beach Clubs & Sunset Dining', summary: 'Leisure day along Padang Padang cove and Jimbaran seafood dinner.' },
          { day: 6, title: 'Departure', summary: 'Private transfer to Ngurah Rai International Airport.' }
        ]
      },
      {
        slug: 'ladakh-high-passes',
        title: 'Ladakh High Passes',
        location: 'Leh, Nubra Valley & Pangong',
        country: 'India',
        category: 'Mountain',
        durationDays: 7,
        durationNights: 6,
        pricePerPerson: 34200,
        rating: 4.88,
        reviewCount: 274,
        isPopular: 1,
        isFeaturedPackage: 0,
        imageUrl: '/src/assets/images/dest_kashmir_lake_1797182602180.jpg',
        shortDescription: 'Sapphire Pangong Lake, Khardung La mountain pass, and whitewashed Tibetan monasteries.',
        description: 'Journey across the world\'s highest motorable passes with built-in acclimatization, luxury glamping beside Pangong Tso, and star-filled desert nights in Nubra Valley.',
        bestTime: 'May to September',
        highlights: [
          'Khardung La pass crossing at 17,582 ft',
          'Pangong Lake overnight luxury camp',
          'Hunder sand dunes & Bactrian camel ride',
          'Thiksey & Hemis monastery morning prayers'
        ],
        inclusions: ['Leh Boutique Hotel & Luxury Camps', 'Breakfast & Dinner Daily', 'Oxygen-Equipped SUV', 'Inner Line Permits'],
        itinerary: [
          { day: 1, title: 'Leh Arrival & Acclimatization', summary: 'Rest and gentle evening walk through Leh market.' },
          { day: 2, title: 'Monasteries & Magnetic Hill', summary: 'Visit Sangam confluence, Hall of Fame, and Shanti Stupa.' },
          { day: 3, title: 'Khardung La to Nubra Valley', summary: 'Cross the high pass into Hunder\'s silver dunes.' },
          { day: 4, title: 'Turtuk Village Excursion', summary: 'Explore Balti culture and apricot orchards near the Shyok river.' },
          { day: 5, title: 'Nubra to Pangong Lake', summary: 'Dramatic Shyok river valley drive to luminous blue Pangong Tso.' },
          { day: 6, title: 'Chang La Pass back to Leh', summary: 'Sunrise by the lake and return via Thiksey Monastery.' },
          { day: 7, title: 'Leh Departure', summary: 'Early morning transfer to Kushok Bakula Rimpochee Airport.' }
        ]
      },
      {
        slug: 'andaman-coral-islands',
        title: 'Andaman Coral Islands',
        location: 'Port Blair, Havelock & Neil Island',
        country: 'India',
        category: 'Island',
        durationDays: 5,
        durationNights: 4,
        pricePerPerson: 31500,
        rating: 4.87,
        reviewCount: 245,
        isPopular: 0,
        isFeaturedPackage: 1,
        imageUrl: '/src/assets/images/photo_tropical_coast_1797183515484.jpg',
        shortDescription: 'Crystal-clear turquoise lagoons, Radhanagar white sands, and guided reef snorkeling.',
        description: 'Escape to India\'s tropical archipelago with high-speed catamaran island hops, guided coral snorkeling at Elephant Beach, and tranquil evenings on Neil Island.',
        bestTime: 'October to May',
        highlights: [
          'Radhanagar Beach sunset rated Asia\'s finest',
          'Guided coral reef snorkeling at Elephant Beach',
          'Makruzz premium high-speed ferry transfers',
          'Cellular Jail light & sound heritage show'
        ],
        inclusions: ['Island Beach Resorts', 'Daily Breakfast', 'Inter-Island High-Speed Ferries', 'Snorkeling Session'],
        itinerary: [
          { day: 1, title: 'Port Blair Arrival', summary: 'Corbyn\'s Cove visit and evening Cellular Jail light & sound program.' },
          { day: 2, title: 'Ferry to Havelock Island', summary: 'Sail on Makruzz to Havelock and sunset walk at Radhanagar Beach.' },
          { day: 3, title: 'Elephant Beach Reef Snorkeling', summary: 'Speedboat ride and guided snorkeling over living coral gardens.' },
          { day: 4, title: 'Neil Island Natural Bridge', summary: 'Explore Bharatpur lagoon and Laxmanpur sunset point.' },
          { day: 5, title: 'Return & Departure', summary: 'Morning ferry back to Port Blair for your flight home.' }
        ]
      },
      {
        slug: 'dubai-desert-skyline',
        title: 'Dubai Desert & Skyline',
        location: 'Downtown Dubai & Red Dunes',
        country: 'UAE',
        category: 'International',
        durationDays: 5,
        durationNights: 4,
        pricePerPerson: 52000,
        rating: 4.86,
        reviewCount: 358,
        isPopular: 0,
        isFeaturedPackage: 1,
        imageUrl: '/src/assets/images/photo_world_metropolis_1797183516407.jpg',
        shortDescription: 'Burj Khalifa observatory, Marina dhow dinner cruise, and golden Arabian desert safari.',
        description: 'Blend futuristic architecture with Arabian desert heritage. Includes 4-star Downtown stays, Burj Khalifa 124th-floor tickets, and an evening Bedouin camp barbecue.',
        bestTime: 'November to March',
        highlights: [
          'Burj Khalifa At The Top 124th & 125th floor access',
          '4x4 Red Dunes desert safari & stargazing dinner',
          'Dubai Marina luxury dhow cruise',
          'Old Dubai Gold & Spice Souk abra crossing'
        ],
        inclusions: ['4-Star Downtown Hotel', 'Daily Breakfast & 2 Dinners', 'Private Airport Transfers', 'Attraction Entry Tickets'],
        itinerary: [
          { day: 1, title: 'Arrival & Marina Dhow Cruise', summary: 'Airport pickup and evening dining cruise past illuminated Marina towers.' },
          { day: 2, title: 'Old Dubai & Burj Khalifa', summary: 'Al Fahidi historic district, creek abra boat, and sunset from Burj Khalifa.' },
          { day: 3, title: 'Desert Safari & Dunes BBQ', summary: 'Afternoon 4x4 dune bashing, camel trek, and live cultural performances.' },
          { day: 4, title: 'Museum of the Future & JBR', summary: 'Free time for shopping, beaches, or optional Abu Dhabi excursion.' },
          { day: 5, title: 'Departure', summary: 'Private drop-off at Dubai International Airport.' }
        ]
      }
    ];

    for (const d of seedDestinations) {
      insertDest.run(
        d.slug,
        d.title,
        d.location,
        d.country,
        d.category,
        d.durationDays,
        d.durationNights,
        d.pricePerPerson,
        d.rating,
        d.reviewCount,
        d.isPopular,
        d.isFeaturedPackage,
        d.imageUrl,
        d.shortDescription,
        d.description,
        d.bestTime,
        JSON.stringify(d.highlights),
        JSON.stringify(d.inclusions),
        JSON.stringify(d.itinerary)
      );
    }
  }

  const reviewCountRow = db.prepare('SELECT COUNT(*) AS count FROM reviews').get() as { count: number };
  if (reviewCountRow.count === 0) {
    const insertReview = db.prepare(`
      INSERT INTO reviews (destination_id, author_name, author_city, trip_label, rating, quote)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const seedReviews = [
      {
        destinationId: 2,
        authorName: 'Ananya Deshmukh',
        authorCity: 'Pune',
        tripLabel: 'Kashmir Alpine Valley · 6D/5N',
        rating: 5,
        quote: 'Our Srinagar houseboat and Gulmarg Gondola passes were confirmed within minutes of booking, saving us over ₹8,000 compared to fragmented local bookings.'
      },
      {
        destinationId: 5,
        authorName: 'Rohan & Meera Nair',
        authorCity: 'Bengaluru',
        tripLabel: 'Uluwatu Cliffside Bali · 6D/5N',
        rating: 5,
        quote: 'Every airport pickup and Nusa Penida boat transfer ran on the dot. Having the full itinerary and GST-inclusive breakdown upfront gave us total peace of mind.'
      },
      {
        destinationId: 4,
        authorName: 'Vikramjit Singh',
        authorCity: 'New Delhi',
        tripLabel: 'Kerala Backwater Serenity · 5D/4N',
        rating: 5,
        quote: 'TravelMate matched us with a private Alleppey kettuvallam crew and Munnar tea estate stay that felt genuinely curated rather than a cookie-cutter tour bus.'
      }
    ];

    for (const r of seedReviews) {
      insertReview.run(r.destinationId, r.authorName, r.authorCity, r.tripLabel, r.rating, r.quote);
    }
  }

  // Normalize UAE label so all 195 country names are canonical
  db.prepare("UPDATE destinations SET country = 'United Arab Emirates' WHERE country = 'UAE'").run();

  // Ensure all 195 sovereign countries exist in the relational destinations catalog
  const existingCountRow = db
    .prepare('SELECT COUNT(DISTINCT country) AS cnt FROM destinations')
    .get() as { cnt: number };

  if (existingCountRow.cnt < 195) {
    const worldSeeds = buildAllWorldCountrySeeds();
    const insertCountryDest = db.prepare(`
      INSERT OR IGNORE INTO destinations (
        slug, title, location, country, category, duration_days, duration_nights,
        price_per_person, rating, review_count, is_popular, is_featured_package,
        image_url, short_description, description, best_time,
        highlights_json, inclusions_json, itinerary_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    db.exec('BEGIN');
    try {
      for (const d of worldSeeds) {
        insertCountryDest.run(
          d.slug,
          d.title,
          d.location,
          d.country,
          d.category,
          d.durationDays,
          d.durationNights,
          d.pricePerPerson,
          d.rating,
          d.reviewCount,
          d.isPopular,
          d.isFeaturedPackage,
          d.imageUrl,
          d.shortDescription,
          d.description,
          d.bestTime,
          JSON.stringify(d.highlights),
          JSON.stringify(d.inclusions),
          JSON.stringify(d.itinerary)
        );
      }
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  }

  // Ensure comprehensive domestic India city & circuit destinations exist
  const indiaCountRow = db
    .prepare("SELECT COUNT(*) AS cnt FROM destinations WHERE country = 'India'")
    .get() as { cnt: number };

  if (indiaCountRow.cnt < 16) {
    const insertDomesticDest = db.prepare(`
      INSERT OR IGNORE INTO destinations (
        slug, title, location, country, category, duration_days, duration_nights,
        price_per_person, rating, review_count, is_popular, is_featured_package,
        image_url, short_description, description, best_time,
        highlights_json, inclusions_json, itinerary_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    db.exec('BEGIN');
    try {
      for (const d of INDIA_DOMESTIC_SEEDS) {
        insertDomesticDest.run(
          d.slug,
          d.title,
          d.location,
          d.country,
          d.category,
          d.durationDays,
          d.durationNights,
          d.pricePerPerson,
          d.rating,
          d.reviewCount,
          d.isPopular,
          d.isFeaturedPackage,
          d.imageUrl,
          d.shortDescription,
          d.description,
          d.bestTime,
          JSON.stringify(d.highlights),
          JSON.stringify(d.inclusions),
          JSON.stringify(d.itinerary)
        );
      }
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  }

  // Upgrade any legacy svg: destination image references to realistic regional photographs
  const worldSeedsForPhotos = buildAllWorldCountrySeeds();
  const hasSvgRow = db.prepare("SELECT id FROM destinations WHERE image_url LIKE 'svg:%' LIMIT 1").get();
  if (hasSvgRow) {
    const updatePhoto = db.prepare('UPDATE destinations SET image_url = ? WHERE slug = ?');
    db.exec('BEGIN');
    try {
      updatePhoto.run('/src/assets/images/dest_kashmir_lake_1797182602180.jpg', 'ladakh-high-passes');
      updatePhoto.run('/src/assets/images/photo_tropical_coast_1797183515484.jpg', 'andaman-coral-islands');
      updatePhoto.run('/src/assets/images/photo_world_metropolis_1797183516407.jpg', 'dubai-desert-skyline');
      for (const d of worldSeedsForPhotos) {
        updatePhoto.run(d.imageUrl, d.slug);
      }
      db.prepare(
        "UPDATE destinations SET image_url = '/src/assets/images/photo_world_metropolis_1797183516407.jpg' WHERE image_url LIKE 'svg:%'"
      ).run();
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  }

  // Seed realistic flights and ticket prices for every destination missing flights
  const missingFlightDests = db
    .prepare(`
      SELECT d.id, d.slug, d.country
      FROM destinations d
      LEFT JOIN flights f ON f.destination_id = d.id
      WHERE f.id IS NULL
    `)
    .all() as Array<{ id: number; slug: string; country: string }>;

  if (missingFlightDests.length > 0) {
    const insertFlight = db.prepare(`
      INSERT INTO flights (
        destination_id, airline_name, airline_code, flight_number,
        origin_city, origin_code, destination_airport, destination_code,
        departure_time, arrival_time, duration_text, stops,
        cabin_class, ticket_price, seats_available
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    db.exec('BEGIN');
    try {
      for (const dest of missingFlightDests) {
        const flightSeeds = buildFlightsForDestination(dest);
        for (const f of flightSeeds) {
          insertFlight.run(
            f.destinationId,
            f.airlineName,
            f.airlineCode,
            f.flightNumber,
            f.originCity,
            f.originCode,
            f.destinationAirport,
            f.destinationCode,
            f.departureTime,
            f.arrivalTime,
            f.durationText,
            f.stops,
            f.cabinClass,
            f.ticketPrice,
            f.seatsAvailable
          );
        }
      }
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  }

  // Seed recommended places to visit (attractions) for any destination missing them
  const missingAttractionsDests = db
    .prepare(`
      SELECT d.id, d.slug, d.title, d.location, d.country, d.category, d.price_per_person, d.duration_nights
      FROM destinations d
      LEFT JOIN attractions a ON a.destination_id = d.id
      WHERE a.id IS NULL
    `)
    .all() as Array<{
      id: number;
      slug: string;
      title: string;
      location: string;
      country: string;
      category: string;
      price_per_person: number;
      duration_nights: number;
    }>;

  if (missingAttractionsDests.length > 0) {
    const insertAttraction = db.prepare(`
      INSERT INTO attractions (destination_id, name, area, category, visit_duration, entry_fee, description)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    db.exec('BEGIN');
    try {
      for (const dest of missingAttractionsDests) {
        const { places } = buildPlacesAndHotelsForDestination({
          id: dest.id,
          slug: dest.slug,
          title: dest.title,
          location: dest.location,
          country: dest.country,
          category: dest.category,
          pricePerPerson: Number(dest.price_per_person),
          durationNights: Number(dest.duration_nights),
        });
        for (const p of places) {
          insertAttraction.run(p.destinationId, p.name, p.area, p.category, p.visitDuration, p.entryFee, p.description);
        }
      }
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  }

  // Seed recommended check-in hotels with nightly prices for any destination missing them
  const missingHotelsDests = db
    .prepare(`
      SELECT d.id, d.slug, d.title, d.location, d.country, d.category, d.price_per_person, d.duration_nights
      FROM destinations d
      LEFT JOIN hotels h ON h.destination_id = d.id
      WHERE h.id IS NULL
    `)
    .all() as Array<{
      id: number;
      slug: string;
      title: string;
      location: string;
      country: string;
      category: string;
      price_per_person: number;
      duration_nights: number;
    }>;

  if (missingHotelsDests.length > 0) {
    const insertHotel = db.prepare(`
      INSERT INTO hotels (
        destination_id, hotel_name, neighborhood, star_rating, guest_rating,
        room_type, board_basis, check_in_time, check_out_time, price_per_night, amenities_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    db.exec('BEGIN');
    try {
      for (const dest of missingHotelsDests) {
        const { hotels } = buildPlacesAndHotelsForDestination({
          id: dest.id,
          slug: dest.slug,
          title: dest.title,
          location: dest.location,
          country: dest.country,
          category: dest.category,
          pricePerPerson: Number(dest.price_per_person),
          durationNights: Number(dest.duration_nights),
        });
        for (const h of hotels) {
          insertHotel.run(
            h.destinationId,
            h.hotelName,
            h.neighborhood,
            h.starRating,
            h.guestRating,
            h.roomType,
            h.boardBasis,
            h.checkInTime,
            h.checkOutTime,
            h.pricePerNight,
            JSON.stringify(h.amenities)
          );
        }
      }
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  }

  // Upgrade Ladakh & Andaman to curated real-world properties when unbooked
  for (const curatedSlug of ['ladakh-high-passes', 'andaman-coral-islands']) {
    const destRow = db
      .prepare('SELECT id, slug, title, location, country, category, price_per_person, duration_nights FROM destinations WHERE slug = ?')
      .get(curatedSlug) as
      | {
          id: number;
          slug: string;
          title: string;
          location: string;
          country: string;
          category: string;
          price_per_person: number;
          duration_nights: number;
        }
      | undefined;

    if (!destRow) continue;

    const hasGenericHotel = db
      .prepare("SELECT id FROM hotels WHERE destination_id = ? AND (hotel_name LIKE 'Alpine Crest%' OR hotel_name LIKE 'Coral Bay%') LIMIT 1")
      .get(destRow.id);

    if (hasGenericHotel) {
      const bookingRef = db
        .prepare('SELECT COUNT(*) AS cnt FROM bookings WHERE destination_id = ? AND hotel_id IS NOT NULL')
        .get(destRow.id) as { cnt: number };

      if (bookingRef.cnt === 0) {
        const curated = buildPlacesAndHotelsForDestination({
          id: destRow.id,
          slug: destRow.slug,
          title: destRow.title,
          location: destRow.location,
          country: destRow.country,
          category: destRow.category,
          pricePerPerson: Number(destRow.price_per_person),
          durationNights: Number(destRow.duration_nights),
        });
        db.exec('BEGIN');
        try {
          db.prepare('DELETE FROM attractions WHERE destination_id = ?').run(destRow.id);
          db.prepare('DELETE FROM hotels WHERE destination_id = ?').run(destRow.id);
          const insAttr = db.prepare(
            'INSERT INTO attractions (destination_id, name, area, category, visit_duration, entry_fee, description) VALUES (?, ?, ?, ?, ?, ?, ?)'
          );
          for (const p of curated.places) {
            insAttr.run(p.destinationId, p.name, p.area, p.category, p.visitDuration, p.entryFee, p.description);
          }
          const insHotel = db.prepare(
            'INSERT INTO hotels (destination_id, hotel_name, neighborhood, star_rating, guest_rating, room_type, board_basis, check_in_time, check_out_time, price_per_night, amenities_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
          );
          for (const h of curated.hotels) {
            insHotel.run(
              h.destinationId,
              h.hotelName,
              h.neighborhood,
              h.starRating,
              h.guestRating,
              h.roomType,
              h.boardBasis,
              h.checkInTime,
              h.checkOutTime,
              h.pricePerNight,
              JSON.stringify(h.amenities)
            );
          }
          db.exec('COMMIT');
        } catch (err) {
          db.exec('ROLLBACK');
          throw err;
        }
      }
    }
  }
}

export function mapDestinationRow(row: Record<string, unknown>): Destination {
  return {
    id: Number(row.id),
    slug: String(row.slug),
    title: String(row.title),
    location: String(row.location),
    country: String(row.country),
    category: String(row.category),
    durationDays: Number(row.duration_days),
    durationNights: Number(row.duration_nights),
    pricePerPerson: Number(row.price_per_person),
    rating: Number(row.rating),
    reviewCount: Number(row.review_count),
    isPopular: Boolean(row.is_popular),
    isFeaturedPackage: Boolean(row.is_featured_package),
    imageUrl: String(row.image_url),
    shortDescription: String(row.short_description),
    description: String(row.description),
    bestTime: String(row.best_time),
    highlights: safeParseJson<string[]>(String(row.highlights_json), []),
    inclusions: safeParseJson<string[]>(String(row.inclusions_json), []),
    itinerary: safeParseJson<ItineraryDay[]>(String(row.itinerary_json), []),
    createdAt: String(row.created_at),
  };
}

export function mapUserRow(row: Record<string, unknown>): PublicUser {
  return {
    id: Number(row.id),
    fullName: String(row.full_name),
    email: String(row.email),
    phone: String(row.phone ?? ''),
    role: (row.role === 'admin' ? 'admin' : 'user') as UserRole,
    createdAt: String(row.created_at),
    ...(row.booking_count !== undefined ? { bookingCount: Number(row.booking_count) } : {}),
  };
}

export function mapFlightRow(row: Record<string, unknown>): Flight {
  return {
    id: Number(row.id),
    destinationId: Number(row.destination_id),
    airlineName: String(row.airline_name),
    airlineCode: String(row.airline_code),
    flightNumber: String(row.flight_number),
    originCity: String(row.origin_city),
    originCode: String(row.origin_code),
    destinationAirport: String(row.destination_airport),
    destinationCode: String(row.destination_code),
    departureTime: String(row.departure_time),
    arrivalTime: String(row.arrival_time),
    durationText: String(row.duration_text),
    stops: Number(row.stops),
    cabinClass: String(row.cabin_class),
    ticketPrice: Number(row.ticket_price),
    seatsAvailable: Number(row.seats_available),
    createdAt: String(row.created_at),
    ...(row.destination_title !== undefined ? { destinationTitle: String(row.destination_title) } : {}),
    ...(row.destination_slug !== undefined ? { destinationSlug: String(row.destination_slug) } : {}),
    ...(row.destination_country !== undefined ? { destinationCountry: String(row.destination_country) } : {}),
    ...(row.destination_location !== undefined ? { destinationLocation: String(row.destination_location) } : {}),
    ...(row.destination_image_url !== undefined ? { destinationImageUrl: String(row.destination_image_url) } : {}),
    ...(row.destination_min_hotel_price !== undefined && row.destination_min_hotel_price !== null
      ? { destinationMinHotelPrice: Number(row.destination_min_hotel_price) }
      : {}),
  };
}

export function mapAttractionRow(row: Record<string, unknown>): Attraction {
  return {
    id: Number(row.id),
    destinationId: Number(row.destination_id),
    name: String(row.name),
    area: String(row.area),
    category: String(row.category),
    visitDuration: String(row.visit_duration),
    entryFee: String(row.entry_fee),
    description: String(row.description),
  };
}

export function mapHotelRow(row: Record<string, unknown>): Hotel {
  return {
    id: Number(row.id),
    destinationId: Number(row.destination_id),
    hotelName: String(row.hotel_name),
    neighborhood: String(row.neighborhood),
    starRating: Number(row.star_rating),
    guestRating: Number(row.guest_rating),
    roomType: String(row.room_type),
    boardBasis: String(row.board_basis),
    checkInTime: String(row.check_in_time),
    checkOutTime: String(row.check_out_time),
    pricePerNight: Number(row.price_per_night),
    amenities: safeParseJson<string[]>(String(row.amenities_json), []),
    ...(row.destination_title !== undefined ? { destinationTitle: String(row.destination_title) } : {}),
    ...(row.destination_slug !== undefined ? { destinationSlug: String(row.destination_slug) } : {}),
    ...(row.destination_country !== undefined ? { destinationCountry: String(row.destination_country) } : {}),
    ...(row.destination_location !== undefined ? { destinationLocation: String(row.destination_location) } : {}),
    ...(row.destination_image_url !== undefined ? { destinationImageUrl: String(row.destination_image_url) } : {}),
    ...(row.destination_duration_nights !== undefined
      ? { destinationDurationNights: Number(row.destination_duration_nights) }
      : {}),
  };
}

export function mapBookingRow(row: Record<string, unknown>): Booking {
  return {
    id: Number(row.id),
    bookingReference: String(row.booking_reference),
    userId: Number(row.user_id),
    destinationId: Number(row.destination_id),
    flightId: row.flight_id === null || row.flight_id === undefined ? null : Number(row.flight_id),
    flightSummary: String(row.flight_summary ?? ''),
    flightPrice: Number(row.flight_price ?? 0),
    hotelId: row.hotel_id === null || row.hotel_id === undefined ? null : Number(row.hotel_id),
    hotelSummary: String(row.hotel_summary ?? ''),
    hotelPrice: Number(row.hotel_price ?? 0),
    travelDate: String(row.travel_date),
    travellers: Number(row.travellers),
    unitPrice: Number(row.unit_price),
    taxesAmount: Number(row.taxes_amount),
    totalPrice: Number(row.total_price),
    contactPhone: String(row.contact_phone),
    specialRequests: String(row.special_requests ?? ''),
    status: String(row.status) as BookingStatus,
    createdAt: String(row.created_at),
    ...(row.destination_title !== undefined ? { destinationTitle: String(row.destination_title) } : {}),
    ...(row.destination_slug !== undefined ? { destinationSlug: String(row.destination_slug) } : {}),
    ...(row.destination_location !== undefined ? { destinationLocation: String(row.destination_location) } : {}),
    ...(row.destination_country !== undefined ? { destinationCountry: String(row.destination_country) } : {}),
    ...(row.destination_image_url !== undefined ? { destinationImageUrl: String(row.destination_image_url) } : {}),
    ...(row.destination_duration_days !== undefined ? { destinationDurationDays: Number(row.destination_duration_days) } : {}),
    ...(row.destination_duration_nights !== undefined ? { destinationDurationNights: Number(row.destination_duration_nights) } : {}),
    ...(row.destination_inclusions_json !== undefined
      ? { destinationInclusions: safeParseJson<string[]>(String(row.destination_inclusions_json), []) }
      : {}),
    ...(row.user_name !== undefined ? { userName: String(row.user_name) } : {}),
    ...(row.user_email !== undefined ? { userEmail: String(row.user_email) } : {}),
  };
}

export function mapReviewRow(row: Record<string, unknown>): Review {
  return {
    id: Number(row.id),
    destinationId: row.destination_id === null ? null : Number(row.destination_id),
    authorName: String(row.author_name),
    authorCity: String(row.author_city),
    tripLabel: String(row.trip_label),
    rating: Number(row.rating),
    quote: String(row.quote),
    createdAt: String(row.created_at),
  };
}

function safeParseJson<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}
