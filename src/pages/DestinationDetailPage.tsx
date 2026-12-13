import { useEffect, useState } from 'react';
import { ArrowLeft, Building2, Calendar, CheckCircle2, Clock, Compass, MapPin, Plane, Star, Sun, Users } from 'lucide-react';
import { apiFetch } from '../lib/api.ts';
import { formatCurrency, getDefaultTravelDate, getTodayIsoDate } from '../lib/format.ts';
import type { Attraction, Destination, Flight, Hotel, Review } from '../types/travel.ts';
import { DestinationMedia } from '../components/DestinationMedia.tsx';

interface DestinationDetailPageProps {
  slug: string;
  onNavigate: (path: string) => void;
  onProceedToBooking: (
    destination: Destination,
    options: { date: string; travellers: number; flightId?: number | null; hotelId?: number | null }
  ) => void;
}

export function DestinationDetailPage({
  slug,
  onNavigate,
  onProceedToBooking,
}: DestinationDetailPageProps) {
  const [destination, setDestination] = useState<Destination | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [flights, setFlights] = useState<Flight[]>([]);
  const [attractions, setAttractions] = useState<Attraction[]>([]);
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [selectedFlightId, setSelectedFlightId] = useState<number | null>(null);
  const [selectedHotelId, setSelectedHotelId] = useState<number | null>(null);
  const [originFilter, setOriginFilter] = useState<string>('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [travelDate, setTravelDate] = useState(getDefaultTravelDate(14));
  const [travellers, setTravellers] = useState(2);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    apiFetch<{
      destination: Destination;
      reviews: Review[];
      flights?: Flight[];
      attractions?: Attraction[];
      hotels?: Hotel[];
    }>(`/api/destinations/${encodeURIComponent(slug)}`)
      .then((data) => {
        if (active) {
          setDestination(data.destination);
          setReviews(data.reviews);
          const loadedFlights = data.flights ?? [];
          setFlights(loadedFlights);
          setSelectedFlightId(loadedFlights[0]?.id ?? null);
          setAttractions(data.attractions ?? []);
          const loadedHotels = data.hotels ?? [];
          setHotels(loadedHotels);
          setSelectedHotelId(loadedHotels[0]?.id ?? null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Could not load destination.');
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="h-96 bg-slate-200 rounded-xl animate-pulse" />
      </div>
    );
  }

  if (error || !destination) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900">Destination not found</h1>
        <p className="mt-2 text-sm text-slate-600">{error || 'The requested destination does not exist.'}</p>
        <button
          type="button"
          onClick={() => onNavigate('/destinations')}
          className="mt-6 px-5 py-2.5 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg transition-colors"
        >
          Browse All Destinations
        </button>
      </div>
    );
  }

  const selectedFlight = flights.find((f) => f.id === selectedFlightId) || null;
  const selectedHotel = hotels.find((h) => h.id === selectedHotelId) || null;
  const visibleFlights =
    originFilter === 'ALL' ? flights : flights.filter((f) => f.originCode === originFilter);
  const availableOrigins = Array.from(new Set(flights.map((f) => f.originCode)));

  const stayNights = Math.max(1, destination.durationNights);
  const roomCount = Math.max(1, Math.ceil(travellers / 2));
  const packageTotal = destination.pricePerPerson * travellers;
  const flightTotal = selectedFlight ? selectedFlight.ticketPrice * travellers : 0;
  const hotelTotal = selectedHotel ? selectedHotel.pricePerNight * stayNights * roomCount : 0;
  const subtotal = packageTotal + flightTotal + hotelTotal;
  const taxes = Math.round(subtotal * 0.05);
  const grandTotal = subtotal + taxes;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <button
        type="button"
        onClick={() => onNavigate('/destinations')}
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Destinations
      </button>

      {/* Main Split: Details Left + Sticky Booking Calculator Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-8">
          {/* Photography Header */}
          <div className="relative aspect-[16/10] bg-slate-200 rounded-xl overflow-hidden border border-slate-200">
            <DestinationMedia
              imageUrl={destination.imageUrl}
              alt={destination.title}
              title={destination.title}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Title & Key Travel Info */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-slate-500">
              <span>{destination.category}</span>
              <span aria-hidden="true">·</span>
              <span>
                {destination.location}, {destination.country}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-slate-800 tabular-nums">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                {destination.rating.toFixed(1)} ({destination.reviewCount} reviews)
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight text-balance">
              {destination.title}
            </h1>

            <p className="text-base text-slate-700 leading-relaxed">{destination.description}</p>

            {/* Structured Travel Facts Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                  <Clock className="w-4 h-4 text-sky-700" aria-hidden="true" />
                  Duration
                </div>
                <div className="mt-1 font-display text-sm font-bold text-slate-900 tabular-nums">
                  {destination.durationNights} Nights / {destination.durationDays} Days
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                  <Sun className="w-4 h-4 text-sky-700" aria-hidden="true" />
                  Best Time to Visit
                </div>
                <div className="mt-1 font-display text-sm font-bold text-slate-900">
                  {destination.bestTime}
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                  <MapPin className="w-4 h-4 text-sky-700" aria-hidden="true" />
                  Region
                </div>
                <div className="mt-1 font-display text-sm font-bold text-slate-900">
                  {destination.location}
                </div>
              </div>
            </div>
          </div>

          {/* Highlights & Inclusions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <h2 className="font-display text-lg font-bold text-slate-900 mb-4">Trip Highlights</h2>
              <ul className="space-y-3">
                {destination.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <h2 className="font-display text-lg font-bold text-slate-900 mb-4">What Is Included</h2>
              <ul className="space-y-3">
                {destination.inclusions.map((inc) => (
                  <li key={inc} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{inc}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Available Flights & Ticket Prices */}
          {flights.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Available Flights &amp; Ticket Prices
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Select a round-trip flight to bundle with your holiday package, or book land-only.
                  </p>
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto">
                  <button
                    type="button"
                    onClick={() => setOriginFilter('ALL')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                      originFilter === 'ALL'
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    All Hubs
                  </button>
                  {availableOrigins.map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setOriginFilter(code)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md font-mono transition-colors whitespace-nowrap ${
                        originFilter === code
                          ? 'bg-sky-700 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {code}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                {visibleFlights.map((flight) => {
                  const isSelected = selectedFlightId === flight.id;
                  return (
                    <div
                      key={flight.id}
                      className={`border rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                        isSelected ? 'border-sky-600 bg-sky-50/40' : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                          <span className="font-display font-bold text-slate-900 text-sm">
                            {flight.airlineName}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono">{flight.flightNumber}</span>
                          <span aria-hidden="true">·</span>
                          <span>{flight.cabinClass}</span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-900 tabular-nums">
                          <span>
                            {flight.originCode} {flight.departureTime}
                          </span>
                          <Plane className="w-3.5 h-3.5 text-sky-700" aria-hidden="true" />
                          <span>
                            {flight.destinationCode} {flight.arrivalTime}
                          </span>
                          <span className="text-xs font-normal text-slate-500">
                            ({flight.durationText} · {flight.stops === 0 ? 'Non-stop' : `${flight.stops} Stop`})
                          </span>
                        </div>

                        <div className="text-xs text-slate-500 truncate">
                          {flight.originCity} to {flight.destinationAirport} · {flight.seatsAvailable} seats left
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:flex-col sm:items-end gap-2 shrink-0">
                        <div className="sm:text-right">
                          <div className="text-xs text-slate-500">Round-trip / person</div>
                          <div className="font-display text-lg font-extrabold text-slate-900 tabular-nums">
                            {formatCurrency(flight.ticketPrice)}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setSelectedFlightId((prev) => (prev === flight.id ? null : flight.id))
                          }
                          className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                            isSelected
                              ? 'bg-sky-700 text-white hover:bg-sky-800'
                              : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                          }`}
                        >
                          {isSelected ? 'Selected' : 'Select Flight'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Recommended Places to Visit */}
          {attractions.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Recommended Places to Visit
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Top landmarks, scenic districts, and local experiences curated for {destination.location}.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {attractions.map((place) => (
                  <div
                    key={place.id}
                    className="border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-2"
                  >
                    <div>
                      <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 text-xs font-medium text-slate-500">
                        <span>{place.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{place.area}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{place.visitDuration}</span>
                      </div>
                      <h3 className="font-display text-base font-bold text-slate-900 mt-1 flex items-start gap-1.5">
                        <Compass className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{place.name}</span>
                      </h3>
                      <p className="mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {place.description}
                      </p>
                    </div>
                    <div className="pt-2 border-t border-slate-100 text-xs font-semibold text-slate-700 tabular-nums">
                      Entry: {place.entryFee}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recommended Hotels to Check In */}
          {hotels.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Recommended Hotels to Check In
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Choose a verified stay with check-in timings and nightly room rates for your {stayNights}-night trip.
                </p>
              </div>

              <div className="space-y-3">
                {hotels.map((hotel) => {
                  const isSelected = selectedHotelId === hotel.id;
                  const stayCost = hotel.pricePerNight * stayNights * roomCount;
                  return (
                    <div
                      key={hotel.id}
                      className={`border rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                        isSelected ? 'border-sky-600 bg-sky-50/40' : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-600">
                          <span className="font-semibold text-amber-700 tabular-nums">{hotel.starRating}-Star</span>
                          <span aria-hidden="true">·</span>
                          <span>{hotel.neighborhood}</span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 font-semibold text-slate-800 tabular-nums">
                            <Star className="w-3 h-3 fill-amber-400 text-amber-400" aria-hidden="true" />
                            {hotel.guestRating.toFixed(1)}
                          </span>
                        </div>

                        <h3 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
                          <Building2 className="w-4 h-4 text-sky-700 shrink-0" aria-hidden="true" />
                          <span>{hotel.hotelName}</span>
                        </h3>

                        <div className="text-xs text-slate-700">
                          <span className="font-medium">{hotel.roomType}</span>
                          <span aria-hidden="true"> · </span>
                          <span>{hotel.boardBasis}</span>
                          <span aria-hidden="true"> · </span>
                          <span className="tabular-nums">
                            Check-in {hotel.checkInTime} / Check-out {hotel.checkOutTime}
                          </span>
                        </div>

                        <div className="text-xs text-slate-500">
                          {hotel.amenities.join(' · ')}
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:flex-col sm:items-end gap-2 shrink-0">
                        <div className="sm:text-right">
                          <div className="text-xs text-slate-500 tabular-nums">
                            {formatCurrency(hotel.pricePerNight)} / night
                          </div>
                          <div className="font-display text-lg font-extrabold text-slate-900 tabular-nums">
                            {formatCurrency(stayCost)}
                          </div>
                          <div className="text-xs text-slate-500 tabular-nums">
                            {stayNights}N × {roomCount} {roomCount === 1 ? 'room' : 'rooms'}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setSelectedHotelId((prev) => (prev === hotel.id ? null : hotel.id))
                          }
                          className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                            isSelected
                              ? 'bg-sky-700 text-white hover:bg-sky-800'
                              : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                          }`}
                        >
                          {isSelected ? 'Selected Check-In' : 'Select Hotel'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Day-by-Day Itinerary */}
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="font-display text-xl font-bold text-slate-900 mb-5">Day-by-Day Itinerary</h2>
            <div className="divide-y divide-slate-200">
              {destination.itinerary.map((step) => (
                <div key={step.day} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-5">
                  <div className="font-mono text-xs font-semibold text-sky-700 shrink-0 sm:w-16 pt-0.5 tabular-nums">
                    Day {String(step.day).padStart(2, '0')}
                  </div>
                  <div>
                    <h3 className="font-display text-base font-bold text-slate-900">{step.title}</h3>
                    <p className="mt-1 text-sm text-slate-600 leading-relaxed">{step.summary}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Destination Reviews */}
          {reviews.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <h2 className="font-display text-lg font-bold text-slate-900 mb-4">Guest Reviews</h2>
              <div className="space-y-4">
                {reviews.map((review) => (
                  <div key={review.id} className="pb-4 border-b border-slate-100 last:border-b-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-display text-sm font-bold text-slate-900">
                        {review.authorName} · <span className="font-normal text-slate-500">{review.authorCity}</span>
                      </div>
                      <div className="flex items-center gap-1 text-amber-500 text-xs font-semibold tabular-nums">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                        {review.rating}.0
                      </div>
                    </div>
                    <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">“{review.quote}”</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sticky Booking & Calculator Module */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <div className="pb-4 border-b border-slate-200">
            <span className="text-xs font-medium text-slate-500">Starting package fare</span>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="font-display text-2xl font-extrabold text-slate-900 tabular-nums">
                {formatCurrency(destination.pricePerPerson)}
              </span>
              <span className="text-xs text-slate-500">per person</span>
            </div>
          </div>

          <div className="py-5 space-y-4">
            <div>
              <label htmlFor="detail-date" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Preferred Departure Date
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="detail-date"
                  type="date"
                  min={getTodayIsoDate()}
                  value={travelDate}
                  onChange={(e) => setTravelDate(e.target.value)}
                  className="w-full h-11 pl-9 pr-3 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 tabular-nums focus:bg-white focus:outline-2 focus:outline-sky-600"
                />
              </div>
            </div>

            <div>
              <label htmlFor="detail-travellers" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Number of Travellers
              </label>
              <div className="relative">
                <Users className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  id="detail-travellers"
                  value={travellers}
                  onChange={(e) => setTravellers(Number(e.target.value))}
                  className="w-full h-11 pl-9 pr-3 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 tabular-nums focus:bg-white focus:outline-2 focus:outline-sky-600"
                >
                  {Array.from({ length: 12 }, (_, idx) => idx + 1).map((num) => (
                    <option key={num} value={num}>
                      {num} {num === 1 ? 'Traveller' : 'Travellers'}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="pt-2 space-y-2 text-sm border-t border-slate-100">
              <div className="flex items-center justify-between text-slate-600">
                <span>
                  Package ({formatCurrency(destination.pricePerPerson)} × {travellers})
                </span>
                <span className="tabular-nums font-medium text-slate-900">{formatCurrency(packageTotal)}</span>
              </div>
              {selectedFlight && (
                <div className="flex items-center justify-between text-slate-600 gap-2">
                  <span className="truncate">
                    Flight {selectedFlight.originCode}→{selectedFlight.destinationCode} ({formatCurrency(selectedFlight.ticketPrice)} × {travellers})
                  </span>
                  <span className="tabular-nums font-medium text-slate-900 shrink-0">{formatCurrency(flightTotal)}</span>
                </div>
              )}
              {selectedHotel && (
                <div className="flex items-center justify-between text-slate-600 gap-2">
                  <span className="truncate" title={selectedHotel.hotelName}>
                    Check-in: {selectedHotel.hotelName} ({stayNights}N × {roomCount}R)
                  </span>
                  <span className="tabular-nums font-medium text-slate-900 shrink-0">{formatCurrency(hotelTotal)}</span>
                </div>
              )}
              <div className="flex items-center justify-between text-slate-600">
                <span>Taxes &amp; GST (5%)</span>
                <span className="tabular-nums font-medium text-slate-900">{formatCurrency(taxes)}</span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-200 text-base font-bold text-slate-900">
                <span>Estimated Total</span>
                <span className="font-display tabular-nums">{formatCurrency(grandTotal)}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              onProceedToBooking(destination, {
                date: travelDate,
                travellers,
                flightId: selectedFlightId,
                hotelId: selectedHotelId,
              })
            }
            className="w-full h-11 px-5 text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-lg transition-colors"
          >
            Continue to Booking
          </button>

          <p className="mt-3 text-xs text-slate-500 text-center">
            Instant booking confirmation · Pay or manage trips privately in My Trips
          </p>
        </aside>
      </div>
    </div>
  );
}
