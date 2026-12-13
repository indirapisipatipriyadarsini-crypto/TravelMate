import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import express from 'express';
import {
  attachAuthUser,
  clearSessionCookie,
  createSessionToken,
  hashPassword,
  requireAdmin,
  requireAuth,
  setSessionCookie,
  timingSafeEqualStrings,
  verifyPassword,
  type AuthenticatedRequest,
} from './src/server/auth.ts';
import {
  getDb,
  mapAttractionRow,
  mapBookingRow,
  mapDestinationRow,
  mapFlightRow,
  mapHotelRow,
  mapReviewRow,
  mapUserRow,
} from './src/server/db.ts';
import { buildFlightsForDestination } from './src/server/flightSeeds.ts';
import { buildPlacesAndHotelsForDestination } from './src/server/placesAndHotelsSeeds.ts';
import type { BookingStatus } from './src/types/travel.ts';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const ALLOWED_STATUSES: ReadonlyArray<BookingStatus> = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];
const ALLOWED_CATEGORIES = ['Beach', 'Mountain', 'Heritage', 'Backwaters', 'Island', 'City & Culture', 'Wildlife', 'International'];

app.set('trust proxy', 1);
app.use(express.json({ limit: '1mb' }));
app.use(attachAuthUser);

// Ensure SQLite database & seed records are initialized at startup
getDb();

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidImageUrl(url: string): boolean {
  if (url.startsWith('/src/assets/') || url.startsWith('svg:')) {
    return true;
  }
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

// ---------------------------------------------------------------------------
// Public Catalog & Testimonials
// ---------------------------------------------------------------------------

app.get('/api/countries', (_req, res) => {
  try {
    const db = getDb();
    const rows = db
      .prepare('SELECT DISTINCT country FROM destinations ORDER BY country ASC')
      .all() as Array<{ country: string }>;
    res.json({ countries: rows.map((r) => r.country) });
  } catch (error) {
    console.error('Error loading countries:', error);
    res.status(500).json({ error: 'Unable to load countries.' });
  }
});

app.get('/api/destinations', (req, res) => {
  try {
    const db = getDb();
    const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const country = typeof req.query.country === 'string' ? req.query.country.trim() : '';
    const scope = typeof req.query.scope === 'string' ? req.query.scope.trim().toLowerCase() : '';
    const sort = typeof req.query.sort === 'string' ? req.query.sort.trim() : 'popular';
    const maxPriceRaw = typeof req.query.maxPrice === 'string' ? Number(req.query.maxPrice) : NaN;

    const conditions: string[] = [];
    const params: Array<string | number> = [];

    if (search) {
      const like = `%${search}%`;
      conditions.push('(LOWER(title) LIKE ? OR LOWER(location) LIKE ? OR LOWER(country) LIKE ? OR LOWER(short_description) LIKE ?)');
      params.push(like, like, like, like);
    }

    if (category && category !== 'All') {
      conditions.push('category = ?');
      params.push(category);
    }

    if (country && country !== 'All') {
      conditions.push('country = ?');
      params.push(country);
    }

    if (scope === 'domestic') {
      conditions.push("country = 'India'");
    } else if (scope === 'international') {
      conditions.push("country != 'India'");
    }

    if (!Number.isNaN(maxPriceRaw) && maxPriceRaw > 0) {
      conditions.push('price_per_person <= ?');
      params.push(maxPriceRaw);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    let orderClause = 'ORDER BY is_popular DESC, rating DESC, country ASC, id ASC';
    if (sort === 'price_asc') {
      orderClause = 'ORDER BY price_per_person ASC, country ASC';
    } else if (sort === 'price_desc') {
      orderClause = 'ORDER BY price_per_person DESC, country ASC';
    } else if (sort === 'rating') {
      orderClause = 'ORDER BY rating DESC, review_count DESC';
    } else if (sort === 'country_asc') {
      orderClause = 'ORDER BY country ASC, title ASC';
    }

    const rows = db
      .prepare(`SELECT * FROM destinations ${whereClause} ${orderClause}`)
      .all(...params) as Array<Record<string, unknown>>;

    res.json({ destinations: rows.map(mapDestinationRow) });
  } catch (error) {
    console.error('Error loading destinations:', error);
    res.status(500).json({ error: 'Unable to load destinations right now.' });
  }
});

app.get('/api/flights', (req, res) => {
  try {
    const db = getDb();
    const origin = typeof req.query.origin === 'string' ? req.query.origin.trim().toUpperCase() : '';
    const country = typeof req.query.country === 'string' ? req.query.country.trim() : '';
    const scope = typeof req.query.scope === 'string' ? req.query.scope.trim().toLowerCase() : '';
    const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
    const destinationIdRaw = typeof req.query.destinationId === 'string' ? Number(req.query.destinationId) : NaN;
    const stopsRaw = typeof req.query.stops === 'string' ? req.query.stops.trim() : '';
    const maxPriceRaw = typeof req.query.maxPrice === 'string' ? Number(req.query.maxPrice) : NaN;
    const sort = typeof req.query.sort === 'string' ? req.query.sort.trim() : 'price_asc';

    const conditions: string[] = [];
    const params: Array<string | number> = [];

    if (origin && origin !== 'ALL') {
      conditions.push('f.origin_code = ?');
      params.push(origin);
    }

    if (country && country !== 'All') {
      conditions.push('d.country = ?');
      params.push(country);
    }

    if (scope === 'domestic') {
      conditions.push("d.country = 'India'");
    } else if (scope === 'international') {
      conditions.push("d.country != 'India'");
    }

    if (!Number.isNaN(destinationIdRaw) && destinationIdRaw > 0) {
      conditions.push('f.destination_id = ?');
      params.push(destinationIdRaw);
    }

    if (stopsRaw === '0' || stopsRaw === '1') {
      conditions.push('f.stops = ?');
      params.push(Number(stopsRaw));
    }

    if (!Number.isNaN(maxPriceRaw) && maxPriceRaw > 0) {
      conditions.push('f.ticket_price <= ?');
      params.push(maxPriceRaw);
    }

    if (search) {
      const like = `%${search}%`;
      conditions.push(
        '(LOWER(d.country) LIKE ? OR LOWER(d.title) LIKE ? OR LOWER(d.location) LIKE ? OR LOWER(f.airline_name) LIKE ? OR LOWER(f.destination_airport) LIKE ? OR LOWER(f.destination_code) LIKE ? OR LOWER(f.origin_city) LIKE ?)'
      );
      params.push(like, like, like, like, like, like, like);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    let orderClause = 'ORDER BY f.ticket_price ASC, d.country ASC, f.id ASC';
    if (sort === 'price_desc') {
      orderClause = 'ORDER BY f.ticket_price DESC, d.country ASC';
    } else if (sort === 'country_asc') {
      orderClause = 'ORDER BY d.country ASC, f.ticket_price ASC';
    } else if (sort === 'stops_asc') {
      orderClause = 'ORDER BY f.stops ASC, f.ticket_price ASC';
    }

    const rows = db
      .prepare(`
        SELECT f.*,
          d.title AS destination_title,
          d.slug AS destination_slug,
          d.country AS destination_country,
          d.location AS destination_location,
          d.image_url AS destination_image_url,
          (SELECT MIN(h.price_per_night) FROM hotels h WHERE h.destination_id = d.id) AS destination_min_hotel_price
        FROM flights f
        INNER JOIN destinations d ON f.destination_id = d.id
        ${whereClause}
        ${orderClause}
      `)
      .all(...params) as Array<Record<string, unknown>>;

    res.json({ flights: rows.map(mapFlightRow) });
  } catch (error) {
    console.error('Error loading flights:', error);
    res.status(500).json({ error: 'Unable to load available flights.' });
  }
});

app.get('/api/hotels', (req, res) => {
  try {
    const db = getDb();
    const destinationIdRaw = typeof req.query.destinationId === 'string' ? Number(req.query.destinationId) : NaN;
    const scope = typeof req.query.scope === 'string' ? req.query.scope.trim().toLowerCase() : '';
    const country = typeof req.query.country === 'string' ? req.query.country.trim() : '';
    const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
    const starsRaw = typeof req.query.stars === 'string' ? Number(req.query.stars) : NaN;
    const sort = typeof req.query.sort === 'string' ? req.query.sort.trim() : 'price_asc';

    if (req.query.destinationId !== undefined && (!Number.isInteger(destinationIdRaw) || destinationIdRaw <= 0)) {
      res.status(400).json({ error: 'Valid destinationId is required.' });
      return;
    }

    const conditions: string[] = [];
    const params: Array<string | number> = [];

    if (!Number.isNaN(destinationIdRaw) && destinationIdRaw > 0) {
      conditions.push('h.destination_id = ?');
      params.push(destinationIdRaw);
    }

    if (scope === 'domestic') {
      conditions.push("d.country = 'India'");
    } else if (scope === 'international') {
      conditions.push("d.country != 'India'");
    }

    if (country && country !== 'All') {
      conditions.push('d.country = ?');
      params.push(country);
    }

    if (!Number.isNaN(starsRaw) && starsRaw >= 3 && starsRaw <= 5) {
      conditions.push('h.star_rating = ?');
      params.push(starsRaw);
    }

    if (search) {
      const like = `%${search}%`;
      conditions.push(
        '(LOWER(h.hotel_name) LIKE ? OR LOWER(h.neighborhood) LIKE ? OR LOWER(d.title) LIKE ? OR LOWER(d.location) LIKE ? OR LOWER(d.country) LIKE ?)'
      );
      params.push(like, like, like, like, like);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    let orderClause = 'ORDER BY h.price_per_night ASC, h.guest_rating DESC';
    if (sort === 'price_desc') {
      orderClause = 'ORDER BY h.price_per_night DESC, h.guest_rating DESC';
    } else if (sort === 'rating_desc') {
      orderClause = 'ORDER BY h.guest_rating DESC, h.price_per_night ASC';
    } else if (sort === 'stars_desc') {
      orderClause = 'ORDER BY h.star_rating DESC, h.guest_rating DESC';
    }

    const rows = db
      .prepare(`
        SELECT h.*,
          d.title AS destination_title,
          d.slug AS destination_slug,
          d.country AS destination_country,
          d.location AS destination_location,
          d.image_url AS destination_image_url,
          d.duration_nights AS destination_duration_nights
        FROM hotels h
        INNER JOIN destinations d ON h.destination_id = d.id
        ${whereClause}
        ${orderClause}
      `)
      .all(...params) as Array<Record<string, unknown>>;

    res.json({ hotels: rows.map(mapHotelRow) });
  } catch (error) {
    console.error('Error loading hotels:', error);
    res.status(500).json({ error: 'Unable to load recommended hotels.' });
  }
});

app.get('/api/destinations/:slug', (req, res) => {
  try {
    const db = getDb();
    const slug = String(req.params.slug || '').trim();
    const row = db
      .prepare('SELECT * FROM destinations WHERE slug = ?')
      .get(slug) as Record<string, unknown> | undefined;

    if (!row) {
      res.status(404).json({ error: 'Destination not found.' });
      return;
    }

    const destination = mapDestinationRow(row);
    const reviewRows = db
      .prepare('SELECT * FROM reviews WHERE destination_id = ? ORDER BY id DESC LIMIT 10')
      .all(destination.id) as Array<Record<string, unknown>>;
    const flightRows = db
      .prepare('SELECT * FROM flights WHERE destination_id = ? ORDER BY ticket_price ASC, stops ASC')
      .all(destination.id) as Array<Record<string, unknown>>;
    const attractionRows = db
      .prepare('SELECT * FROM attractions WHERE destination_id = ? ORDER BY id ASC')
      .all(destination.id) as Array<Record<string, unknown>>;
    const hotelRows = db
      .prepare('SELECT * FROM hotels WHERE destination_id = ? ORDER BY price_per_night ASC')
      .all(destination.id) as Array<Record<string, unknown>>;

    res.json({
      destination,
      reviews: reviewRows.map(mapReviewRow),
      flights: flightRows.map(mapFlightRow),
      attractions: attractionRows.map(mapAttractionRow),
      hotels: hotelRows.map(mapHotelRow),
    });
  } catch (error) {
    console.error('Error loading destination detail:', error);
    res.status(500).json({ error: 'Unable to load destination details.' });
  }
});

app.get('/api/reviews', (_req, res) => {
  try {
    const db = getDb();
    const rows = db
      .prepare('SELECT * FROM reviews ORDER BY id DESC LIMIT 12')
      .all() as Array<Record<string, unknown>>;
    res.json({ reviews: rows.map(mapReviewRow) });
  } catch (error) {
    console.error('Error loading reviews:', error);
    res.status(500).json({ error: 'Unable to load traveler reviews.' });
  }
});

// ---------------------------------------------------------------------------
// AI Vacation Planner Chat Endpoint (Server-Side Gemini API)
// ---------------------------------------------------------------------------

app.post('/api/ai/plan', async (req, res) => {
  try {
    const apiKey = (process.env.GEMINI_API_KEY ?? '').trim();
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        error: 'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets to enable the AI Vacation Planner.',
      });
      return;
    }

    const rawMessages: unknown[] = Array.isArray(req.body?.messages) ? req.body.messages : [];
    const messages: Array<{ role: 'user' | 'assistant'; text: string }> = rawMessages
      .filter(
        (m): m is { role: 'user' | 'assistant'; text: string } =>
          typeof m === 'object' &&
          m !== null &&
          ((m as { role?: unknown }).role === 'user' || (m as { role?: unknown }).role === 'assistant') &&
          typeof (m as { text?: unknown }).text === 'string' &&
          (m as { text: string }).text.trim().length > 0
      )
      .slice(-16)
      .map((m) => ({
        role: m.role,
        text: m.text.trim().slice(0, 1200),
      }));

    if (messages.length === 0) {
      res.status(400).json({ error: 'Please enter a vacation planning question.' });
      return;
    }

    const db = getDb();
    const allDestRows = db
      .prepare('SELECT id, slug, title, location, country, category, duration_days, duration_nights, price_per_person, best_time, image_url FROM destinations')
      .all() as Array<Record<string, unknown>>;

    const combinedText = messages.map((m) => m.text.toLowerCase()).join(' ');
    const matchedRows = allDestRows
      .filter((row) => {
        const country = String(row.country).toLowerCase();
        const title = String(row.title).toLowerCase();
        const location = String(row.location).toLowerCase();
        return (
          combinedText.includes(country) ||
          location.split(/[,&]/).some((part) => {
            const p = part.trim();
            return p.length >= 4 && combinedText.includes(p);
          }) ||
          title.split(/\s+/).some((w) => w.length >= 5 && combinedText.includes(w))
        );
      })
      .slice(0, 4);

    const catalogContext =
      matchedRows.length > 0
        ? matchedRows
            .map(
              (r) =>
                `- ${r.country} | Package: "${r.title}" (${r.location}, ${r.duration_nights}N/${r.duration_days}D, ₹${Number(r.price_per_person).toLocaleString('en-IN')}/person, best time: ${r.best_time})`
            )
            .join('\n')
        : allDestRows
            .slice(0, 8)
            .map(
              (r) =>
                `- ${r.country} | Package: "${r.title}" (${r.location}, ${r.duration_nights}N/${r.duration_days}D, ₹${Number(r.price_per_person).toLocaleString('en-IN')}/person)`
            )
            .join('\n');

    const conversationTranscript = messages
      .map((m) => `${m.role === 'user' ? 'Traveller' : 'TravelMate AI'}: ${m.text}`)
      .join('\n\n');

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Conversation:\n${conversationTranscript}\n\nRespond to the traveller's latest request with practical, structured vacation planning guidance.`,
      config: {
        systemInstruction: [
          'You are TravelMate Vacation Planner, a concise, knowledgeable commercial travel specialist.',
          'TravelMate offers holiday packages across all 195 sovereign countries in the world, priced in Indian Rupees (INR ₹) with 5% GST.',
          'Help travellers compare countries, choose the best travel season, plan day-by-day itineraries, estimate budgets, and pick stays.',
          'Keep answers crisp, practical, and easy to scan (short paragraphs or numbered day highlights). Never invent fake confirmation codes.',
          'Relevant packages currently in the TravelMate database:\n' + catalogContext,
        ].join('\n'),
      },
    });

    const reply = (response.text ?? '').trim();
    if (!reply) {
      res.status(502).json({ error: 'The AI planner returned an empty response. Please try again.' });
      return;
    }

    // Also match any countries mentioned in the AI's reply if prompt didn't name one
    const replyLower = reply.toLowerCase();
    const extraMatched =
      matchedRows.length > 0
        ? matchedRows
        : allDestRows
            .filter((row) => replyLower.includes(String(row.country).toLowerCase()))
            .slice(0, 3);

    const recommendedPackages = extraMatched.map((row) => ({
      id: Number(row.id),
      slug: String(row.slug),
      title: String(row.title),
      country: String(row.country),
      location: String(row.location),
      durationDays: Number(row.duration_days),
      durationNights: Number(row.duration_nights),
      pricePerPerson: Number(row.price_per_person),
      imageUrl: String(row.image_url),
    }));

    res.json({ reply, recommendedPackages });
  } catch (error: unknown) {
    console.error('AI vacation planner error:', error);
    const rawMsg = error instanceof Error ? error.message : '';
    if (
      rawMsg.includes('API_KEY_INVALID') ||
      rawMsg.includes('PERMISSION_DENIED') ||
      rawMsg.includes('403') ||
      rawMsg.includes('401')
    ) {
      res.status(403).json({
        error: 'Your GEMINI_API_KEY was rejected or lacks permission. Please verify it in Settings > Secrets.',
      });
      return;
    }
    res.status(500).json({ error: 'Unable to reach the AI Vacation Planner right now. Please try again.' });
  }
});

// ---------------------------------------------------------------------------
// Authentication & Session Routes
// ---------------------------------------------------------------------------

app.get('/api/auth/me', (req: AuthenticatedRequest, res) => {
  res.json({ user: req.authUser ?? null });
});

app.post('/api/auth/register', (req, res) => {
  try {
    const fullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (fullName.length < 2 || fullName.length > 100) {
      res.status(400).json({ error: 'Please enter your full name (2–100 characters).' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (phone.length < 7 || phone.length > 25) {
      res.status(400).json({ error: 'Please enter a valid contact phone number.' });
      return;
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Password must be between 8 and 128 characters.' });
      return;
    }

    const db = getDb();
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const passwordHash = hashPassword(password);
    const insertResult = db
      .prepare('INSERT INTO users (full_name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, ?)')
      .run(fullName, email, phone, passwordHash, 'user');

    const createdRow = db
      .prepare('SELECT id, full_name, email, phone, role, created_at FROM users WHERE id = ?')
      .get(Number(insertResult.lastInsertRowid)) as Record<string, unknown>;

    const user = mapUserRow(createdRow);
    const token = createSessionToken(user);
    setSessionCookie(req, res, token);
    res.status(201).json({ user, token });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Unable to complete registration. Please try again.' });
  }
});

app.post('/api/auth/login', (req, res) => {
  try {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!isValidEmail(email) || !password) {
      res.status(400).json({ error: 'Please provide a valid email address and password.' });
      return;
    }

    const db = getDb();
    const row = db
      .prepare('SELECT id, full_name, email, phone, password_hash, role, created_at FROM users WHERE email = ?')
      .get(email) as Record<string, unknown> | undefined;

    if (!row || !verifyPassword(password, String(row.password_hash))) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const user = mapUserRow(row);
    const token = createSessionToken(user);
    setSessionCookie(req, res, token);
    res.json({ user, token });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Unable to sign in right now.' });
  }
});

app.post('/api/auth/logout', (req, res) => {
  clearSessionCookie(req, res);
  res.json({ ok: true });
});

// ---------------------------------------------------------------------------
// Authenticated Traveler Booking Routes (Private per User)
// ---------------------------------------------------------------------------

app.post('/api/bookings', requireAuth, (req: AuthenticatedRequest, res) => {
  try {
    const user = req.authUser!;
    const destinationId = Number(req.body?.destinationId);
    const rawFlightId = req.body?.flightId;
    const flightId =
      rawFlightId === null || rawFlightId === undefined || rawFlightId === ''
        ? null
        : Number(rawFlightId);
    const rawHotelId = req.body?.hotelId;
    const hotelId =
      rawHotelId === null || rawHotelId === undefined || rawHotelId === ''
        ? null
        : Number(rawHotelId);
    const travelDate = typeof req.body?.travelDate === 'string' ? req.body.travelDate.trim() : '';
    const travellers = Number(req.body?.travellers);
    const contactPhone = typeof req.body?.contactPhone === 'string' ? req.body.contactPhone.trim() : '';
    const specialRequests = typeof req.body?.specialRequests === 'string' ? req.body.specialRequests.trim().slice(0, 500) : '';

    if (!Number.isInteger(destinationId) || destinationId <= 0) {
      res.status(400).json({ error: 'Please select a valid destination.' });
      return;
    }
    if (flightId !== null && (!Number.isInteger(flightId) || flightId <= 0)) {
      res.status(400).json({ error: 'Selected flight identifier is invalid.' });
      return;
    }
    if (hotelId !== null && (!Number.isInteger(hotelId) || hotelId <= 0)) {
      res.status(400).json({ error: 'Selected hotel identifier is invalid.' });
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(travelDate) || travelDate < todayIsoDate()) {
      res.status(400).json({ error: 'Please choose a valid upcoming travel date.' });
      return;
    }
    if (!Number.isInteger(travellers) || travellers < 1 || travellers > 20) {
      res.status(400).json({ error: 'Number of travellers must be between 1 and 20.' });
      return;
    }
    if (contactPhone.length < 7 || contactPhone.length > 25) {
      res.status(400).json({ error: 'Please enter a valid contact phone number.' });
      return;
    }

    const db = getDb();
    const destRow = db
      .prepare('SELECT id, price_per_person, duration_nights FROM destinations WHERE id = ?')
      .get(destinationId) as { id: number; price_per_person: number; duration_nights: number } | undefined;

    if (!destRow) {
      res.status(404).json({ error: 'Selected destination was not found.' });
      return;
    }

    let flightSummary = '';
    let flightPrice = 0;
    if (flightId !== null) {
      const flightRow = db
        .prepare(
          'SELECT id, destination_id, airline_name, flight_number, origin_code, destination_code, departure_time, arrival_time, cabin_class, ticket_price FROM flights WHERE id = ?'
        )
        .get(flightId) as
        | {
            id: number;
            destination_id: number;
            airline_name: string;
            flight_number: string;
            origin_code: string;
            destination_code: string;
            departure_time: string;
            arrival_time: string;
            cabin_class: string;
            ticket_price: number;
          }
        | undefined;

      if (!flightRow || Number(flightRow.destination_id) !== destRow.id) {
        res.status(400).json({ error: 'Selected flight does not match the chosen destination.' });
        return;
      }

      flightPrice = Number(flightRow.ticket_price);
      flightSummary = `${flightRow.airline_name} (${flightRow.flight_number}) · ${flightRow.origin_code} → ${flightRow.destination_code} · ${flightRow.departure_time}–${flightRow.arrival_time} · ${flightRow.cabin_class}`;
    }

    let hotelSummary = '';
    let hotelTotal = 0;
    if (hotelId !== null) {
      const hotelRow = db
        .prepare(
          'SELECT id, destination_id, hotel_name, star_rating, room_type, board_basis, check_in_time, price_per_night FROM hotels WHERE id = ?'
        )
        .get(hotelId) as
        | {
            id: number;
            destination_id: number;
            hotel_name: string;
            star_rating: number;
            room_type: string;
            board_basis: string;
            check_in_time: string;
            price_per_night: number;
          }
        | undefined;

      if (!hotelRow || Number(hotelRow.destination_id) !== destRow.id) {
        res.status(400).json({ error: 'Selected hotel does not match the chosen destination.' });
        return;
      }

      const nights = Math.max(1, Number(destRow.duration_nights));
      const rooms = Math.max(1, Math.ceil(travellers / 2));
      const nightlyRate = Number(hotelRow.price_per_night);
      hotelTotal = nightlyRate * nights * rooms;
      hotelSummary = `${hotelRow.hotel_name} (${hotelRow.star_rating}★) · ${hotelRow.room_type} · ${hotelRow.board_basis} · Check-in ${hotelRow.check_in_time} · ₹${nightlyRate.toLocaleString('en-IN')}/night × ${nights}N × ${rooms} ${rooms === 1 ? 'room' : 'rooms'}`;
    }

    const unitPrice = Number(destRow.price_per_person);
    const subtotal = (unitPrice + flightPrice) * travellers + hotelTotal;
    const taxesAmount = Math.round(subtotal * 0.05);
    const totalPrice = subtotal + taxesAmount;
    const randomSuffix = crypto.randomInt(1000, 9999);
    const year = new Date().getFullYear();
    const bookingReference = `TM-${year}-${randomSuffix}`;

    const insertResult = db
      .prepare(`
        INSERT INTO bookings (
          booking_reference, user_id, destination_id, flight_id, flight_summary, flight_price,
          hotel_id, hotel_summary, hotel_price,
          travel_date, travellers, unit_price, taxes_amount, total_price, contact_phone, special_requests, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Confirmed')
      `)
      .run(
        bookingReference,
        user.id,
        destRow.id,
        flightId,
        flightSummary,
        flightPrice,
        hotelId,
        hotelSummary,
        hotelTotal,
        travelDate,
        travellers,
        unitPrice,
        taxesAmount,
        totalPrice,
        contactPhone,
        specialRequests
      );

    const created = db
      .prepare(`
        SELECT b.*,
          d.title AS destination_title,
          d.slug AS destination_slug,
          d.location AS destination_location,
          d.country AS destination_country,
          d.image_url AS destination_image_url,
          d.duration_days AS destination_duration_days,
          d.duration_nights AS destination_duration_nights,
          d.inclusions_json AS destination_inclusions_json
        FROM bookings b
        INNER JOIN destinations d ON b.destination_id = d.id
        WHERE b.id = ?
      `)
      .get(Number(insertResult.lastInsertRowid)) as Record<string, unknown>;

    res.status(201).json({ booking: mapBookingRow(created) });
  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({ error: 'Unable to confirm your booking. Please try again.' });
  }
});

app.get('/api/bookings/my', requireAuth, (req: AuthenticatedRequest, res) => {
  try {
    const db = getDb();
    const rows = db
      .prepare(`
        SELECT b.*,
          d.title AS destination_title,
          d.slug AS destination_slug,
          d.location AS destination_location,
          d.country AS destination_country,
          d.image_url AS destination_image_url,
          d.duration_days AS destination_duration_days,
          d.duration_nights AS destination_duration_nights,
          d.inclusions_json AS destination_inclusions_json
        FROM bookings b
        INNER JOIN destinations d ON b.destination_id = d.id
        WHERE b.user_id = ?
        ORDER BY b.created_at DESC, b.id DESC
      `)
      .all(req.authUser!.id) as Array<Record<string, unknown>>;

    res.json({ bookings: rows.map(mapBookingRow) });
  } catch (error) {
    console.error('Error loading user bookings:', error);
    res.status(500).json({ error: 'Unable to load your trips.' });
  }
});

app.get('/api/bookings/:id', requireAuth, (req: AuthenticatedRequest, res) => {
  try {
    const bookingId = Number(req.params.id);
    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      res.status(400).json({ error: 'Invalid booking identifier.' });
      return;
    }

    const db = getDb();
    const row = db
      .prepare(`
        SELECT b.*,
          d.title AS destination_title,
          d.slug AS destination_slug,
          d.location AS destination_location,
          d.country AS destination_country,
          d.image_url AS destination_image_url,
          d.duration_days AS destination_duration_days,
          d.duration_nights AS destination_duration_nights,
          d.inclusions_json AS destination_inclusions_json
        FROM bookings b
        INNER JOIN destinations d ON b.destination_id = d.id
        WHERE b.id = ?
      `)
      .get(bookingId) as Record<string, unknown> | undefined;

    if (!row) {
      res.status(404).json({ error: 'Booking not found.' });
      return;
    }

    if (Number(row.user_id) !== req.authUser!.id && req.authUser!.role !== 'admin') {
      res.status(403).json({ error: 'You do not have permission to view this booking.' });
      return;
    }

    res.json({ booking: mapBookingRow(row) });
  } catch (error) {
    console.error('Error loading booking detail:', error);
    res.status(500).json({ error: 'Unable to load booking details.' });
  }
});

app.patch('/api/bookings/:id/cancel', requireAuth, (req: AuthenticatedRequest, res) => {
  try {
    const bookingId = Number(req.params.id);
    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      res.status(400).json({ error: 'Invalid booking identifier.' });
      return;
    }

    const db = getDb();
    const row = db.prepare('SELECT id, user_id, status FROM bookings WHERE id = ?').get(bookingId) as
      | { id: number; user_id: number; status: string }
      | undefined;

    if (!row) {
      res.status(404).json({ error: 'Booking not found.' });
      return;
    }
    if (row.user_id !== req.authUser!.id && req.authUser!.role !== 'admin') {
      res.status(403).json({ error: 'You cannot modify another user\'s booking.' });
      return;
    }
    if (row.status === 'Completed' || row.status === 'Cancelled') {
      res.status(400).json({ error: `Cannot cancel a booking that is already ${row.status}.` });
      return;
    }

    db.prepare("UPDATE bookings SET status = 'Cancelled' WHERE id = ?").run(bookingId);
    res.json({ ok: true, status: 'Cancelled' });
  } catch (error) {
    console.error('Cancel booking error:', error);
    res.status(500).json({ error: 'Unable to cancel booking.' });
  }
});

// ---------------------------------------------------------------------------
// Admin Bootstrap & Dashboard Routes
// ---------------------------------------------------------------------------

app.get('/api/admin/bootstrap-status', (_req, res) => {
  try {
    const db = getDb();
    const envPasscode = (process.env.ADMIN_PASSCODE ?? '').trim();
    const adminRow = db.prepare("SELECT id FROM users WHERE role = 'admin' LIMIT 1").get();
    res.json({
      envPasscodeConfigured: envPasscode.length > 0,
      adminClaimed: Boolean(adminRow),
    });
  } catch (error) {
    console.error('Bootstrap status error:', error);
    res.status(500).json({ error: 'Unable to verify admin setup status.' });
  }
});

app.post('/api/admin/claim', (req, res) => {
  try {
    const envPasscode = (process.env.ADMIN_PASSCODE ?? '').trim();
    if (envPasscode.length > 0) {
      res.status(403).json({ error: 'Admin access is managed by server environment configuration.' });
      return;
    }

    const fullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (fullName.length < 2 || fullName.length > 100) {
      res.status(400).json({ error: 'Please enter an administrator full name.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid administrator email address.' });
      return;
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Administrator password must be at least 8 characters.' });
      return;
    }

    const db = getDb();
    db.exec('BEGIN IMMEDIATE');
    try {
      const existingAdmin = db.prepare("SELECT id FROM users WHERE role = 'admin' LIMIT 1").get();
      if (existingAdmin) {
        db.exec('ROLLBACK');
        res.status(409).json({ error: 'An administrator account has already been claimed. Please sign in.' });
        return;
      }

      const existingEmail = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
      if (existingEmail) {
        db.exec('ROLLBACK');
        res.status(409).json({ error: 'That email is already registered as a traveller account. Use a dedicated admin email.' });
        return;
      }

      const passwordHash = hashPassword(password);
      const insertResult = db
        .prepare('INSERT INTO users (full_name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, ?)')
        .run(fullName, email, 'Admin Support', passwordHash, 'admin');

      db.exec('COMMIT');

      const createdRow = db
        .prepare('SELECT id, full_name, email, phone, role, created_at FROM users WHERE id = ?')
        .get(Number(insertResult.lastInsertRowid)) as Record<string, unknown>;

      const user = mapUserRow(createdRow);
      const token = createSessionToken(user);
      setSessionCookie(req, res, token);
      res.status(201).json({ user, token });
    } catch (innerError) {
      db.exec('ROLLBACK');
      throw innerError;
    }
  } catch (error) {
    console.error('Admin claim error:', error);
    res.status(500).json({ error: 'Unable to complete initial administrator setup.' });
  }
});

app.post('/api/admin/verify-passcode', requireAuth, (req: AuthenticatedRequest, res) => {
  try {
    const envPasscode = (process.env.ADMIN_PASSCODE ?? '').trim();
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';

    if (!envPasscode) {
      res.status(400).json({ error: 'Server ADMIN_PASSCODE is not configured.' });
      return;
    }
    if (!passcode || !timingSafeEqualStrings(passcode, envPasscode)) {
      res.status(403).json({ error: 'Invalid administrator passcode.' });
      return;
    }

    const db = getDb();
    db.prepare("UPDATE users SET role = 'admin' WHERE id = ?").run(req.authUser!.id);
    const updatedRow = db
      .prepare('SELECT id, full_name, email, phone, role, created_at FROM users WHERE id = ?')
      .get(req.authUser!.id) as Record<string, unknown>;

    const user = mapUserRow(updatedRow);
    const token = createSessionToken(user);
    setSessionCookie(req, res, token);
    res.json({ user, token });
  } catch (error) {
    console.error('Passcode verification error:', error);
    res.status(500).json({ error: 'Unable to verify administrator passcode.' });
  }
});

app.get('/api/admin/overview', requireAdmin, (_req, res) => {
  try {
    const db = getDb();

    const bookingsRows = db
      .prepare(`
        SELECT b.*,
          d.title AS destination_title,
          d.slug AS destination_slug,
          d.location AS destination_location,
          d.country AS destination_country,
          d.image_url AS destination_image_url,
          d.duration_days AS destination_duration_days,
          d.duration_nights AS destination_duration_nights,
          u.full_name AS user_name,
          u.email AS user_email
        FROM bookings b
        INNER JOIN destinations d ON b.destination_id = d.id
        INNER JOIN users u ON b.user_id = u.id
        ORDER BY b.created_at DESC, b.id DESC
      `)
      .all() as Array<Record<string, unknown>>;

    const destRows = db
      .prepare('SELECT * FROM destinations ORDER BY id DESC')
      .all() as Array<Record<string, unknown>>;

    const userRows = db
      .prepare(`
        SELECT u.id, u.full_name, u.email, u.phone, u.role, u.created_at,
          COUNT(b.id) AS booking_count
        FROM users u
        LEFT JOIN bookings b ON u.id = b.user_id
        GROUP BY u.id
        ORDER BY u.created_at DESC, u.id DESC
      `)
      .all() as Array<Record<string, unknown>>;

    const bookings = bookingsRows.map(mapBookingRow);
    const destinations = destRows.map(mapDestinationRow);
    const users = userRows.map(mapUserRow);

    const confirmedRevenue = bookings
      .filter((b) => b.status === 'Confirmed' || b.status === 'Completed')
      .reduce((acc, b) => acc + b.totalPrice, 0);

    res.json({
      stats: {
        totalBookings: bookings.length,
        confirmedRevenue,
        totalDestinations: destinations.length,
        totalUsers: users.length,
      },
      bookings,
      destinations,
      users,
    });
  } catch (error) {
    console.error('Admin overview error:', error);
    res.status(500).json({ error: 'Unable to load admin dashboard data.' });
  }
});

app.patch('/api/admin/bookings/:id/status', requireAdmin, (req, res) => {
  try {
    const bookingId = Number(req.params.id);
    const status = typeof req.body?.status === 'string' ? req.body.status.trim() : '';

    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      res.status(400).json({ error: 'Invalid booking ID.' });
      return;
    }
    if (!ALLOWED_STATUSES.includes(status as BookingStatus)) {
      res.status(400).json({ error: 'Invalid booking status value.' });
      return;
    }

    const db = getDb();
    const result = db.prepare('UPDATE bookings SET status = ? WHERE id = ?').run(status, bookingId);
    if (result.changes === 0) {
      res.status(404).json({ error: 'Booking not found.' });
      return;
    }

    res.json({ ok: true, status });
  } catch (error) {
    console.error('Update booking status error:', error);
    res.status(500).json({ error: 'Unable to update booking status.' });
  }
});

app.post('/api/admin/destinations', requireAdmin, (req, res) => {
  try {
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const location = typeof req.body?.location === 'string' ? req.body.location.trim() : '';
    const country = typeof req.body?.country === 'string' ? req.body.country.trim() : '';
    const category = typeof req.body?.category === 'string' ? req.body.category.trim() : '';
    const durationDays = Number(req.body?.durationDays);
    const durationNights = Number(req.body?.durationNights);
    const pricePerPerson = Number(req.body?.pricePerPerson);
    const bestTime = typeof req.body?.bestTime === 'string' ? req.body.bestTime.trim() : 'October to March';
    const imageUrl =
      typeof req.body?.imageUrl === 'string' && req.body.imageUrl.trim()
        ? req.body.imageUrl.trim()
        : '/src/assets/images/photo_world_metropolis_1797183516407.jpg';
    const shortDescription = typeof req.body?.shortDescription === 'string' ? req.body.shortDescription.trim() : '';
    const description = typeof req.body?.description === 'string' ? req.body.description.trim() : '';
    const isPopular = req.body?.isPopular ? 1 : 0;
    const isFeaturedPackage = req.body?.isFeaturedPackage ? 1 : 0;
    const highlights = Array.isArray(req.body?.highlights)
      ? req.body.highlights.filter((x: unknown): x is string => typeof x === 'string' && x.trim().length > 0).slice(0, 8)
      : ['Curated boutique stay', 'Guided sightseeing tour', 'Private airport transfers'];
    const inclusions = Array.isArray(req.body?.inclusions)
      ? req.body.inclusions.filter((x: unknown): x is string => typeof x === 'string' && x.trim().length > 0).slice(0, 8)
      : ['4-Star Accommodation', 'Daily Breakfast', 'Private Transfers'];

    if (title.length < 3 || location.length < 2 || country.length < 2) {
      res.status(400).json({ error: 'Title, location, and country are required.' });
      return;
    }
    if (!ALLOWED_CATEGORIES.includes(category)) {
      res.status(400).json({ error: 'Please select a valid destination category.' });
      return;
    }
    if (!Number.isInteger(durationDays) || durationDays < 1 || durationDays > 30) {
      res.status(400).json({ error: 'Duration days must be between 1 and 30.' });
      return;
    }
    if (!Number.isInteger(durationNights) || durationNights < 0 || durationNights > 29) {
      res.status(400).json({ error: 'Duration nights must be between 0 and 29.' });
      return;
    }
    if (!Number.isFinite(pricePerPerson) || pricePerPerson < 1000 || pricePerPerson > 1000000) {
      res.status(400).json({ error: 'Price per person must be between 1,000 and 1,000,000.' });
      return;
    }
    if (!isValidImageUrl(imageUrl)) {
      res.status(400).json({ error: 'Please provide a valid image URL or artwork preset.' });
      return;
    }
    if (shortDescription.length < 10 || description.length < 20) {
      res.status(400).json({ error: 'Please provide both a short summary and detailed description.' });
      return;
    }

    const baseSlug = slugify(title) || `destination-${Date.now()}`;
    const db = getDb();
    const existingSlug = db.prepare('SELECT id FROM destinations WHERE slug = ?').get(baseSlug);
    const finalSlug = existingSlug ? `${baseSlug}-${crypto.randomInt(100, 999)}` : baseSlug;

    const itinerary = Array.from({ length: durationDays }, (_, index) => ({
      day: index + 1,
      title: index === 0 ? `Arrival in ${location}` : index === durationDays - 1 ? 'Departure' : `Explore ${location} Highlights`,
      summary:
        index === 0
          ? `Meet and greet upon arrival followed by private transfer to your accommodation in ${location}.`
          : index === durationDays - 1
            ? 'Relaxed breakfast followed by private transfer to the airport or station.'
            : `Curated sightseeing, local cuisine, and guided cultural experiences across ${location}.`,
    }));

    const insertResult = db
      .prepare(`
        INSERT INTO destinations (
          slug, title, location, country, category, duration_days, duration_nights,
          price_per_person, rating, review_count, is_popular, is_featured_package,
          image_url, short_description, description, best_time,
          highlights_json, inclusions_json, itinerary_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 4.8, 18, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        finalSlug,
        title,
        location,
        country,
        category,
        durationDays,
        durationNights,
        pricePerPerson,
        isPopular,
        isFeaturedPackage,
        imageUrl,
        shortDescription,
        description,
        bestTime,
        JSON.stringify(highlights),
        JSON.stringify(inclusions),
        JSON.stringify(itinerary)
      );

    const newDestId = Number(insertResult.lastInsertRowid);
    const flightSeeds = buildFlightsForDestination({ id: newDestId, slug: finalSlug, country });
    const insertFlight = db.prepare(`
      INSERT INTO flights (
        destination_id, airline_name, airline_code, flight_number,
        origin_city, origin_code, destination_airport, destination_code,
        departure_time, arrival_time, duration_text, stops,
        cabin_class, ticket_price, seats_available
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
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

    const { places, hotels } = buildPlacesAndHotelsForDestination({
      id: newDestId,
      slug: finalSlug,
      title,
      location,
      country,
      category,
      pricePerPerson,
      durationNights,
    });
    const insertAttraction = db.prepare(`
      INSERT INTO attractions (destination_id, name, area, category, visit_duration, entry_fee, description)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    for (const p of places) {
      insertAttraction.run(p.destinationId, p.name, p.area, p.category, p.visitDuration, p.entryFee, p.description);
    }
    const insertHotel = db.prepare(`
      INSERT INTO hotels (
        destination_id, hotel_name, neighborhood, star_rating, guest_rating,
        room_type, board_basis, check_in_time, check_out_time, price_per_night, amenities_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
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

    const created = db
      .prepare('SELECT * FROM destinations WHERE id = ?')
      .get(newDestId) as Record<string, unknown>;

    res.status(201).json({ destination: mapDestinationRow(created) });
  } catch (error) {
    console.error('Create destination error:', error);
    res.status(500).json({ error: 'Unable to create destination.' });
  }
});

app.put('/api/admin/destinations/:id', requireAdmin, (req, res) => {
  try {
    const destId = Number(req.params.id);
    if (!Number.isInteger(destId) || destId <= 0) {
      res.status(400).json({ error: 'Invalid destination ID.' });
      return;
    }

    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const location = typeof req.body?.location === 'string' ? req.body.location.trim() : '';
    const country = typeof req.body?.country === 'string' ? req.body.country.trim() : '';
    const category = typeof req.body?.category === 'string' ? req.body.category.trim() : '';
    const durationDays = Number(req.body?.durationDays);
    const durationNights = Number(req.body?.durationNights);
    const pricePerPerson = Number(req.body?.pricePerPerson);
    const shortDescription = typeof req.body?.shortDescription === 'string' ? req.body.shortDescription.trim() : '';
    const isPopular = req.body?.isPopular ? 1 : 0;
    const isFeaturedPackage = req.body?.isFeaturedPackage ? 1 : 0;

    if (title.length < 3 || location.length < 2 || country.length < 2) {
      res.status(400).json({ error: 'Title, location, and country are required.' });
      return;
    }
    if (!ALLOWED_CATEGORIES.includes(category)) {
      res.status(400).json({ error: 'Invalid category selected.' });
      return;
    }
    if (!Number.isFinite(pricePerPerson) || pricePerPerson < 1000) {
      res.status(400).json({ error: 'Price per person must be at least 1,000.' });
      return;
    }

    const db = getDb();
    const result = db
      .prepare(`
        UPDATE destinations
        SET title = ?, location = ?, country = ?, category = ?,
            duration_days = ?, duration_nights = ?, price_per_person = ?,
            short_description = ?, is_popular = ?, is_featured_package = ?
        WHERE id = ?
      `)
      .run(
        title,
        location,
        country,
        category,
        Number.isInteger(durationDays) && durationDays > 0 ? durationDays : 4,
        Number.isInteger(durationNights) && durationNights >= 0 ? durationNights : 3,
        pricePerPerson,
        shortDescription,
        isPopular,
        isFeaturedPackage,
        destId
      );

    if (result.changes === 0) {
      res.status(404).json({ error: 'Destination not found.' });
      return;
    }

    const updated = db.prepare('SELECT * FROM destinations WHERE id = ?').get(destId) as Record<string, unknown>;
    res.json({ destination: mapDestinationRow(updated) });
  } catch (error) {
    console.error('Update destination error:', error);
    res.status(500).json({ error: 'Unable to update destination.' });
  }
});

app.delete('/api/admin/destinations/:id', requireAdmin, (req, res) => {
  try {
    const destId = Number(req.params.id);
    if (!Number.isInteger(destId) || destId <= 0) {
      res.status(400).json({ error: 'Invalid destination ID.' });
      return;
    }

    const db = getDb();
    const bookingCount = db
      .prepare('SELECT COUNT(*) AS count FROM bookings WHERE destination_id = ?')
      .get(destId) as { count: number };

    if (bookingCount.count > 0) {
      res.status(409).json({
        error: 'This destination has existing customer bookings and cannot be deleted. Update its details instead.',
      });
      return;
    }

    const result = db.prepare('DELETE FROM destinations WHERE id = ?').run(destId);
    if (result.changes === 0) {
      res.status(404).json({ error: 'Destination not found.' });
      return;
    }

    res.json({ ok: true });
  } catch (error) {
    console.error('Delete destination error:', error);
    res.status(500).json({ error: 'Unable to delete destination.' });
  }
});

// ---------------------------------------------------------------------------
// Vite Dev Middleware / Production Static Hosting
// ---------------------------------------------------------------------------

async function startServer(): Promise<void> {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TravelMate server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start TravelMate server:', err);
  process.exit(1);
});
