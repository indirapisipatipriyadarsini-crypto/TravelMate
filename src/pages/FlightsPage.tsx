import { useEffect, useState } from 'react';
import { ArrowRight, Building2, Clock, Plane, Search, SlidersHorizontal, Star } from 'lucide-react';
import { apiFetch } from '../lib/api.ts';
import { formatCurrency } from '../lib/format.ts';
import type { Flight, Hotel } from '../types/travel.ts';
import { DestinationMedia } from '../components/DestinationMedia.tsx';

interface FlightsPageProps {
  onNavigate: (path: string) => void;
  onBookFlight: (flight: Flight) => void;
  onBookHotel: (hotel: Hotel) => void;
}

const ORIGIN_HUBS = [
  { code: 'ALL', label: 'All Departure Hubs' },
  { code: 'DEL', label: 'New Delhi (DEL)' },
  { code: 'BOM', label: 'Mumbai (BOM)' },
  { code: 'BLR', label: 'Bengaluru (BLR)' },
  { code: 'HYD', label: 'Hyderabad (HYD)' },
  { code: 'MAA', label: 'Chennai (MAA)' },
  { code: 'CCU', label: 'Kolkata (CCU)' },
  { code: 'AMD', label: 'Ahmedabad (AMD)' },
];

const SCOPE_OPTIONS: ReadonlyArray<{ id: 'all' | 'domestic' | 'international'; label: string }> = [
  { id: 'all', label: 'All Worldwide' },
  { id: 'domestic', label: 'Inside India (Domestic)' },
  { id: 'international', label: 'International' },
];

const ITEMS_PER_PAGE = 20;

export function FlightsPage({ onNavigate, onBookFlight, onBookHotel }: FlightsPageProps) {
  const [activeTab, setActiveTab] = useState<'flights' | 'hotels'>('flights');
  const [scope, setScope] = useState<'all' | 'domestic' | 'international'>('all');

  // Flights filter state
  const [origin, setOrigin] = useState('ALL');
  const [country, setCountry] = useState('All');
  const [search, setSearch] = useState('');
  const [stops, setStops] = useState('all');
  const [sort, setSort] = useState('price_asc');
  const [countries, setCountries] = useState<string[]>([]);
  const [flights, setFlights] = useState<Flight[]>([]);
  const [loadingFlights, setLoadingFlights] = useState(true);
  const [flightError, setFlightError] = useState('');

  // Hotels directory state
  const [hotelStars, setHotelStars] = useState('all');
  const [hotelSort, setHotelSort] = useState('price_asc');
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [loadingHotels, setLoadingHotels] = useState(false);
  const [hotelError, setHotelError] = useState('');

  const [page, setPage] = useState(1);

  useEffect(() => {
    apiFetch<{ countries: string[] }>('/api/countries')
      .then((data) => setCountries(data.countries))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (scope === 'domestic') {
      setCountry('All');
    }
  }, [scope]);

  useEffect(() => {
    if (activeTab !== 'flights') return;
    let active = true;
    setLoadingFlights(true);
    setFlightError('');
    setPage(1);

    const params = new URLSearchParams();
    if (scope !== 'all') params.set('scope', scope);
    if (origin !== 'ALL') params.set('origin', origin);
    if (country !== 'All') params.set('country', country);
    if (search.trim()) params.set('search', search.trim());
    if (stops === '0' || stops === '1') params.set('stops', stops);
    if (sort) params.set('sort', sort);

    apiFetch<{ flights: Flight[] }>(`/api/flights?${params.toString()}`)
      .then((data) => {
        if (active) {
          setFlights(data.flights);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setFlightError(err instanceof Error ? err.message : 'Unable to load available flights.');
        }
      })
      .finally(() => {
        if (active) {
          setLoadingFlights(false);
        }
      });

    return () => {
      active = false;
    };
  }, [activeTab, scope, origin, country, search, stops, sort]);

  useEffect(() => {
    if (activeTab !== 'hotels') return;
    let active = true;
    setLoadingHotels(true);
    setHotelError('');
    setPage(1);

    const params = new URLSearchParams();
    if (scope !== 'all') params.set('scope', scope);
    if (country !== 'All') params.set('country', country);
    if (search.trim()) params.set('search', search.trim());
    if (hotelStars === '3' || hotelStars === '4' || hotelStars === '5') params.set('stars', hotelStars);
    if (hotelSort) params.set('sort', hotelSort);

    apiFetch<{ hotels: Hotel[] }>(`/api/hotels?${params.toString()}`)
      .then((data) => {
        if (active) {
          setHotels(data.hotels);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setHotelError(err instanceof Error ? err.message : 'Unable to load recommended hotels.');
        }
      })
      .finally(() => {
        if (active) {
          setLoadingHotels(false);
        }
      });

    return () => {
      active = false;
    };
  }, [activeTab, scope, country, search, hotelStars, hotelSort]);

  const activeItemsCount = activeTab === 'flights' ? flights.length : hotels.length;
  const totalPages = Math.max(1, Math.ceil(activeItemsCount / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const visibleFlights = flights.slice((safePage - 1) * ITEMS_PER_PAGE, safePage * ITEMS_PER_PAGE);
  const visibleHotels = hotels.slice((safePage - 1) * ITEMS_PER_PAGE, safePage * ITEMS_PER_PAGE);

  const resetAllFilters = () => {
    setScope('all');
    setOrigin('ALL');
    setCountry('All');
    setSearch('');
    setStops('all');
    setHotelStars('all');
    setPage(1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-7">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight text-balance">
            Domestic &amp; International Flights and Hotels
          </h1>
          <p className="mt-2 text-base text-slate-600">
            Compare Indian domestic flights, global airfares across 195 countries, and verified hotels to check in with transparent nightly rates.
          </p>
        </div>

        {/* Mode Switcher: Flights vs Hotels */}
        <div
          role="tablist"
          aria-label="Flights and Hotels View"
          className="inline-flex p-1 bg-slate-100 border border-slate-200 rounded-xl self-start lg:self-auto shrink-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'flights'}
            onClick={() => {
              setActiveTab('flights');
              setPage(1);
            }}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'flights'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Plane className="w-3.5 h-3.5" aria-hidden="true" />
            Available Flights
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'hotels'}
            onClick={() => {
              setActiveTab('hotels');
              setPage(1);
            }}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'hotels'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
            Hotels to Check In
          </button>
        </div>
      </div>

      {/* Scope Bar: Worldwide vs Domestic India vs International */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {SCOPE_OPTIONS.map((opt) => {
            const active = scope === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setScope(opt.id);
                  setPage(1);
                }}
                className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-sky-700 text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {activeTab === 'flights' && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {ORIGIN_HUBS.map((hub) => {
              const active = origin === hub.code;
              return (
                <button
                  key={hub.code}
                  type="button"
                  onClick={() => setOrigin(hub.code)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {hub.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-3.5 items-center">
        <div className="md:col-span-5 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              activeTab === 'flights'
                ? 'Search Indian city (Goa, Mumbai, Udaipur), country, or airline...'
                : 'Search hotel name, Indian city, neighborhood, or country...'
            }
            aria-label={activeTab === 'flights' ? 'Search flights' : 'Search hotels'}
            className="w-full h-11 pl-10 pr-3.5 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-2 focus:outline-sky-600"
          />
        </div>

        <div className="md:col-span-3">
          <select
            aria-label="Filter by country"
            value={scope === 'domestic' ? 'India' : country}
            disabled={scope === 'domestic'}
            onChange={(e) => setCountry(e.target.value)}
            className="w-full h-11 px-3 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:outline-2 focus:outline-sky-600 disabled:opacity-70"
          >
            <option value="All">All 195 Countries</option>
            {countries.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {activeTab === 'flights' ? (
          <>
            <div className="md:col-span-2">
              <select
                aria-label="Filter by stops"
                value={stops}
                onChange={(e) => setStops(e.target.value)}
                className="w-full h-11 px-3 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:outline-2 focus:outline-sky-600"
              >
                <option value="all">Any Stops</option>
                <option value="0">Non-stop Only</option>
                <option value="1">1 Stop</option>
              </select>
            </div>

            <div className="md:col-span-2 relative">
              <SlidersHorizontal className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                aria-label="Sort flights"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="w-full h-11 pl-9 pr-3 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:outline-2 focus:outline-sky-600"
              >
                <option value="price_asc">Fare: Low to High</option>
                <option value="price_desc">Fare: High to Low</option>
                <option value="stops_asc">Non-stop First</option>
                <option value="country_asc">Country: A to Z</option>
              </select>
            </div>
          </>
        ) : (
          <>
            <div className="md:col-span-2">
              <select
                aria-label="Filter by hotel star rating"
                value={hotelStars}
                onChange={(e) => setHotelStars(e.target.value)}
                className="w-full h-11 px-3 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:outline-2 focus:outline-sky-600"
              >
                <option value="all">All Star Ratings</option>
                <option value="5">5-Star Luxury</option>
                <option value="4">4-Star Boutique</option>
                <option value="3">3-Star Comfort</option>
              </select>
            </div>

            <div className="md:col-span-2 relative">
              <SlidersHorizontal className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                aria-label="Sort hotels"
                value={hotelSort}
                onChange={(e) => setHotelSort(e.target.value)}
                className="w-full h-11 pl-9 pr-3 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:outline-2 focus:outline-sky-600"
              >
                <option value="price_asc">Nightly: Low to High</option>
                <option value="price_desc">Nightly: High to Low</option>
                <option value="rating_desc">Top Guest Rated</option>
                <option value="stars_desc">Highest Stars</option>
              </select>
            </div>
          </>
        )}
      </div>

      <div className="flex items-center justify-between text-xs text-slate-600 tabular-nums">
        <span>
          {activeTab === 'flights'
            ? loadingFlights
              ? 'Loading available flights...'
              : `${flights.length} ${flights.length === 1 ? 'flight' : 'flights'} available${
                  totalPages > 1 ? ` · Page ${safePage} of ${totalPages}` : ''
                }`
            : loadingHotels
              ? 'Loading recommended hotels...'
              : `${hotels.length} ${hotels.length === 1 ? 'hotel' : 'hotels'} available to check in${
                  totalPages > 1 ? ` · Page ${safePage} of ${totalPages}` : ''
                }`}
        </span>
        {(scope !== 'all' || origin !== 'ALL' || country !== 'All' || search || stops !== 'all' || hotelStars !== 'all') && (
          <button
            type="button"
            onClick={resetAllFilters}
            className="font-semibold text-sky-700 hover:text-sky-800"
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* Results Body */}
      {activeTab === 'flights' ? (
        <>
          {flightError && (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-sm text-rose-800">{flightError}</div>
          )}

          {loadingFlights ? (
            <div className="space-y-4">
              {[1, 2, 3, 4].map((idx) => (
                <div key={idx} className="h-28 bg-white border border-slate-200 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : flights.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
              <h2 className="font-display text-lg font-bold text-slate-900">No matching flights found</h2>
              <p className="mt-1 text-sm text-slate-600">
                Try switching departure hubs or resetting your domestic/international filters.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {visibleFlights.map((flight) => (
                <article
                  key={flight.id}
                  className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5 hover:border-slate-300 transition-colors"
                >
                  {/* Left: Destination Photo + Airline Info */}
                  <div className="flex items-center gap-4 lg:w-72 shrink-0">
                    <div className="w-20 h-16 rounded-lg overflow-hidden bg-slate-100 shrink-0">
                      <DestinationMedia
                        imageUrl={flight.destinationImageUrl || ''}
                        alt={flight.destinationLocation || flight.destinationCountry || flight.destinationAirport}
                        title={flight.destinationLocation || flight.destinationCode}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-slate-500 truncate">
                        {flight.destinationLocation || flight.destinationCountry} ·{' '}
                        <span className="font-mono">{flight.airlineCode}</span>
                      </div>
                      <h2 className="font-display text-base font-bold text-slate-900 truncate">
                        {flight.airlineName}
                      </h2>
                      <div className="text-xs text-slate-600 font-mono">
                        {flight.flightNumber} · {flight.cabinClass}
                      </div>
                    </div>
                  </div>

                  {/* Center: Schedule & Airport Route */}
                  <div className="flex-1 grid grid-cols-3 items-center gap-3 border-y lg:border-y-0 py-3 lg:py-0 border-slate-100">
                    <div>
                      <div className="font-display text-lg font-bold text-slate-900 tabular-nums">
                        {flight.departureTime}
                      </div>
                      <div className="text-xs text-slate-600">
                        {flight.originCity} (<span className="font-mono font-semibold">{flight.originCode}</span>)
                      </div>
                    </div>

                    <div className="text-center">
                      <div className="text-xs font-medium text-slate-600 tabular-nums">{flight.durationText}</div>
                      <div className="my-1 flex items-center justify-center gap-1.5 text-slate-300">
                        <span className="h-px flex-1 bg-slate-200" />
                        <Plane className="w-3.5 h-3.5 text-sky-700 shrink-0" aria-hidden="true" />
                        <span className="h-px flex-1 bg-slate-200" />
                      </div>
                      <div className="text-xs text-slate-500">
                        {flight.stops === 0 ? 'Non-stop' : `${flight.stops} Stop`} · {flight.destinationCountry === 'India' ? 'Domestic India' : 'International'}
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="font-display text-lg font-bold text-slate-900 tabular-nums">
                        {flight.arrivalTime}
                      </div>
                      <div className="text-xs text-slate-600 truncate" title={flight.destinationAirport}>
                        <span className="font-mono font-semibold">{flight.destinationCode}</span> · {flight.destinationAirport}
                      </div>
                    </div>
                  </div>

                  {/* Right: Ticket Fare, Arrival Hotels & Booking Action */}
                  <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end justify-between gap-3 lg:w-64 shrink-0">
                    <div className="lg:text-right">
                      <div className="text-xs text-slate-500 tabular-nums">
                        Round-trip / person · {flight.seatsAvailable} seats left
                      </div>
                      <div className="font-display text-xl font-extrabold text-slate-900 tabular-nums">
                        {formatCurrency(flight.ticketPrice)}
                      </div>
                      {flight.destinationMinHotelPrice ? (
                        <div className="text-xs text-sky-700 font-medium tabular-nums">
                          Hotels from {formatCurrency(flight.destinationMinHotelPrice)}/night
                        </div>
                      ) : null}
                    </div>

                    <div className="flex items-center gap-2">
                      {flight.destinationSlug && (
                        <button
                          type="button"
                          onClick={() => onNavigate(`/destinations/${flight.destinationSlug}`)}
                          className="px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                        >
                          Hotels &amp; Sights
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onBookFlight(flight)}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
                      >
                        Book Flight + Trip
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      ) : (
        <>
          {hotelError && (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-sm text-rose-800">{hotelError}</div>
          )}

          {loadingHotels ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {[1, 2, 3, 4].map((idx) => (
                <div key={idx} className="h-44 bg-white border border-slate-200 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : hotels.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
              <h2 className="font-display text-lg font-bold text-slate-900">No matching hotels found</h2>
              <p className="mt-1 text-sm text-slate-600">
                Try clearing your star rating, city search, or country filters.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {visibleHotels.map((hotel) => (
                <article
                  key={hotel.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-slate-300 transition-colors"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-24 h-20 rounded-lg overflow-hidden bg-slate-100 shrink-0">
                      <DestinationMedia
                        imageUrl={hotel.destinationImageUrl || ''}
                        alt={hotel.hotelName}
                        title={hotel.destinationLocation || hotel.hotelName}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                        <span className="font-medium text-sky-800">
                          {hotel.destinationCountry === 'India' ? 'India Domestic' : hotel.destinationCountry}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{hotel.destinationLocation}</span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-0.5 text-amber-600 font-semibold tabular-nums">
                          <Star className="w-3 h-3 fill-amber-400 text-amber-500" aria-hidden="true" />
                          {hotel.starRating}-Star ({hotel.guestRating.toFixed(1)})
                        </span>
                      </div>

                      <h2 className="font-display text-lg font-bold text-slate-900 mt-1">
                        {hotel.hotelName}
                      </h2>
                      <p className="text-xs text-slate-600 mt-0.5">
                        {hotel.neighborhood} · {hotel.roomType} · {hotel.boardBasis}
                      </p>

                      <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                          Check-in {hotel.checkInTime}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>Check-out {hotel.checkOutTime}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="text-xs text-slate-500">
                        {hotel.amenities.slice(0, 3).join(' · ')}
                      </div>
                      <div className="mt-1 flex items-baseline gap-1.5">
                        <span className="font-display text-xl font-extrabold text-slate-900 tabular-nums">
                          {formatCurrency(hotel.pricePerNight)}
                        </span>
                        <span className="text-xs text-slate-500">/ room night</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {hotel.destinationSlug && (
                        <button
                          type="button"
                          onClick={() => onNavigate(`/destinations/${hotel.destinationSlug}`)}
                          className="px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
                        >
                          Sights &amp; Flights
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onBookHotel(hotel)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-lg transition-colors whitespace-nowrap"
                      >
                        Check In &amp; Book
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}

      {totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-200">
          <span className="text-xs text-slate-600 tabular-nums">
            Showing {(safePage - 1) * ITEMS_PER_PAGE + 1}–
            {Math.min(safePage * ITEMS_PER_PAGE, activeItemsCount)} of {activeItemsCount}{' '}
            {activeTab === 'flights' ? 'flights' : 'hotels'}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => {
                setPage((p) => Math.max(1, p - 1));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 disabled:opacity-45"
            >
              Previous
            </button>
            <span className="px-2 text-xs font-semibold text-slate-700 tabular-nums">
              Page {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => {
                setPage((p) => Math.min(totalPages, p + 1));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 disabled:opacity-45"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
