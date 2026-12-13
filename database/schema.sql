-- TravelMate Relational Database Schema (MySQL 8+ & SQLite Reference)
-- Normalized tables for users, destinations, attractions, hotels, flights, bookings, and verified reviews.

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTO_INCREMENT,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  phone VARCHAR(30) DEFAULT '',
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'user',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS destinations (
  id INTEGER PRIMARY KEY AUTO_INCREMENT,
  slug VARCHAR(140) NOT NULL UNIQUE,
  title VARCHAR(160) NOT NULL,
  location VARCHAR(160) NOT NULL,
  country VARCHAR(100) NOT NULL,
  category VARCHAR(60) NOT NULL,
  duration_days INTEGER NOT NULL,
  duration_nights INTEGER NOT NULL,
  price_per_person DECIMAL(10, 2) NOT NULL,
  rating DECIMAL(3, 2) NOT NULL DEFAULT 4.80,
  review_count INTEGER NOT NULL DEFAULT 0,
  is_popular TINYINT(1) NOT NULL DEFAULT 1,
  is_featured_package TINYINT(1) NOT NULL DEFAULT 1,
  image_url VARCHAR(500) NOT NULL,
  short_description TEXT NOT NULL,
  description TEXT NOT NULL,
  best_time VARCHAR(120) NOT NULL,
  highlights_json TEXT NOT NULL,
  inclusions_json TEXT NOT NULL,
  itinerary_json TEXT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS attractions (
  id INTEGER PRIMARY KEY AUTO_INCREMENT,
  destination_id INTEGER NOT NULL,
  name VARCHAR(160) NOT NULL,
  area VARCHAR(140) NOT NULL,
  category VARCHAR(60) NOT NULL,
  visit_duration VARCHAR(40) NOT NULL,
  entry_fee VARCHAR(60) NOT NULL,
  description TEXT NOT NULL,
  CONSTRAINT fk_attractions_destination FOREIGN KEY (destination_id) REFERENCES destinations(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS hotels (
  id INTEGER PRIMARY KEY AUTO_INCREMENT,
  destination_id INTEGER NOT NULL,
  hotel_name VARCHAR(160) NOT NULL,
  neighborhood VARCHAR(140) NOT NULL,
  star_rating INTEGER NOT NULL,
  guest_rating DECIMAL(3, 2) NOT NULL DEFAULT 4.60,
  room_type VARCHAR(120) NOT NULL,
  board_basis VARCHAR(80) NOT NULL,
  check_in_time VARCHAR(16) NOT NULL DEFAULT '14:00',
  check_out_time VARCHAR(16) NOT NULL DEFAULT '11:00',
  price_per_night DECIMAL(10, 2) NOT NULL,
  amenities_json TEXT NOT NULL,
  CONSTRAINT fk_hotels_destination FOREIGN KEY (destination_id) REFERENCES destinations(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS flights (
  id INTEGER PRIMARY KEY AUTO_INCREMENT,
  destination_id INTEGER NOT NULL,
  airline_name VARCHAR(120) NOT NULL,
  airline_code VARCHAR(12) NOT NULL,
  flight_number VARCHAR(24) NOT NULL,
  origin_city VARCHAR(80) NOT NULL,
  origin_code VARCHAR(8) NOT NULL,
  destination_airport VARCHAR(160) NOT NULL,
  destination_code VARCHAR(8) NOT NULL,
  departure_time VARCHAR(12) NOT NULL,
  arrival_time VARCHAR(12) NOT NULL,
  duration_text VARCHAR(24) NOT NULL,
  stops INTEGER NOT NULL DEFAULT 0,
  cabin_class VARCHAR(40) NOT NULL DEFAULT 'Economy',
  ticket_price DECIMAL(10, 2) NOT NULL,
  seats_available INTEGER NOT NULL DEFAULT 18,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_flights_destination FOREIGN KEY (destination_id) REFERENCES destinations(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS bookings (
  id INTEGER PRIMARY KEY AUTO_INCREMENT,
  booking_reference VARCHAR(32) NOT NULL UNIQUE,
  user_id INTEGER NOT NULL,
  destination_id INTEGER NOT NULL,
  flight_id INTEGER NULL,
  flight_summary VARCHAR(255) NOT NULL DEFAULT '',
  flight_price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  hotel_id INTEGER NULL,
  hotel_summary VARCHAR(255) NOT NULL DEFAULT '',
  hotel_price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  travel_date DATE NOT NULL,
  travellers INTEGER NOT NULL,
  unit_price DECIMAL(10, 2) NOT NULL,
  taxes_amount DECIMAL(10, 2) NOT NULL,
  total_price DECIMAL(10, 2) NOT NULL,
  contact_phone VARCHAR(30) NOT NULL,
  special_requests TEXT DEFAULT '',
  status VARCHAR(20) NOT NULL DEFAULT 'Confirmed',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_bookings_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_bookings_destination FOREIGN KEY (destination_id) REFERENCES destinations(id) ON DELETE RESTRICT,
  CONSTRAINT fk_bookings_flight FOREIGN KEY (flight_id) REFERENCES flights(id) ON DELETE SET NULL,
  CONSTRAINT fk_bookings_hotel FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS reviews (
  id INTEGER PRIMARY KEY AUTO_INCREMENT,
  destination_id INTEGER NULL,
  author_name VARCHAR(120) NOT NULL,
  author_city VARCHAR(100) NOT NULL,
  trip_label VARCHAR(160) NOT NULL,
  rating INTEGER NOT NULL,
  quote TEXT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_reviews_destination FOREIGN KEY (destination_id) REFERENCES destinations(id) ON DELETE SET NULL
);
