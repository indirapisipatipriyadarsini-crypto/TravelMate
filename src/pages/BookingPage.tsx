import { useEffect, useState, type FormEvent } from 'react';
import { Building2, Calendar, CheckCircle2, Lock, Phone, Plane, Search, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { apiFetch } from '../lib/api.ts';
import { formatCurrency, formatDisplayDate, getDefaultTravelDate, getTodayIsoDate } from '../lib/format.ts';
import type { Booking, Destination, Flight, Hotel } from '../types/travel.ts';
import { DestinationMedia } from '../components/DestinationMedia.tsx';

interface BookingPageProps {
  destinations: Destination[];
  initialDestinationId?: number | null;
  initialFlightId?: number | null;
  initialHotelId?: number | null;
  initialDate?: string;
  initialTravellers?: number;
  onNavigate: (path: string) => void;
}

export function BookingPage({
  destinations,
  initialDestinationId,
  initialFlightId,
  initialHotelId,
  initialDate,
  initialTravellers,
  onNavigate,
}: BookingPageProps) {
  const { user, login, register } = useAuth();

  const [selectedDestId, setSelectedDestId] = useState<number>(
    initialDestinationId || destinations[0]?.id || 0
  );
  const [availableFlights, setAvailableFlights] = useState<Flight[]>([]);
  const [availableHotels, setAvailableHotels] = useState<Hotel[]>([]);
  const [selectedFlightId, setSelectedFlightId] = useState<number | null>(initialFlightId ?? null);
  const [selectedHotelId, setSelectedHotelId] = useState<number | null>(initialHotelId ?? null);
  const [travelDate, setTravelDate] = useState(initialDate || getDefaultTravelDate(14));
  const [travellers, setTravellers] = useState(initialTravellers || 2);
  const [contactPhone, setContactPhone] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);
  const [destFilter, setDestFilter] = useState('');

  // Inline auth state for guest visitors ready to confirm
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPhone, setAuthPhone] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    if (initialDestinationId) {
      setSelectedDestId(initialDestinationId);
    } else if (!selectedDestId && destinations.length > 0) {
      setSelectedDestId(destinations[0].id);
    }
  }, [initialDestinationId, destinations, selectedDestId]);

  useEffect(() => {
    if (initialFlightId !== undefined) {
      setSelectedFlightId(initialFlightId);
    }
  }, [initialFlightId]);

  useEffect(() => {
    if (initialHotelId !== undefined) {
      setSelectedHotelId(initialHotelId);
    }
  }, [initialHotelId]);

  useEffect(() => {
    if (!selectedDestId) {
      setAvailableFlights([]);
      setAvailableHotels([]);
      return;
    }
    let active = true;
    Promise.all([
      apiFetch<{ flights: Flight[] }>(`/api/flights?destinationId=${selectedDestId}`),
      apiFetch<{ hotels: Hotel[] }>(`/api/hotels?destinationId=${selectedDestId}`),
    ])
      .then(([flightData, hotelData]) => {
        if (!active) return;
        setAvailableFlights(flightData.flights);
        setAvailableHotels(hotelData.hotels);
        setSelectedFlightId((prev) =>
          prev && flightData.flights.some((f) => f.id === prev) ? prev : null
        );
        setSelectedHotelId((prev) =>
          prev && hotelData.hotels.some((h) => h.id === prev) ? prev : null
        );
      })
      .catch(() => {
        if (active) {
          setAvailableFlights([]);
          setAvailableHotels([]);
        }
      });
    return () => {
      active = false;
    };
  }, [selectedDestId]);

  useEffect(() => {
    if (user?.phone && !contactPhone) {
      setContactPhone(user.phone);
    }
  }, [user, contactPhone]);

  const selectedDestination = destinations.find((d) => d.id === selectedDestId) || destinations[0];
  const selectedFlight = availableFlights.find((f) => f.id === selectedFlightId) || null;
  const selectedHotel = availableHotels.find((h) => h.id === selectedHotelId) || null;

  const stayNights = selectedDestination ? Math.max(1, selectedDestination.durationNights) : 1;
  const roomCount = Math.max(1, Math.ceil(travellers / 2));
  const baseFare = selectedDestination ? selectedDestination.pricePerPerson * travellers : 0;
  const flightFare = selectedFlight ? selectedFlight.ticketPrice * travellers : 0;
  const hotelFare = selectedHotel ? selectedHotel.pricePerNight * stayNights * roomCount : 0;
  const taxes = Math.round((baseFare + flightFare + hotelFare) * 0.05);
  const totalPayable = baseFare + flightFare + hotelFare + taxes;

  const handleConfirmBooking = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!user) {
      setError('Please sign in or create an account below to complete your private booking.');
      return;
    }
    if (!selectedDestination) {
      setError('Please select a destination.');
      return;
    }
    if (!travelDate || travelDate < getTodayIsoDate()) {
      setError('Please choose an upcoming travel date.');
      return;
    }
    if (travellers < 1 || travellers > 20) {
      setError('Number of travellers must be between 1 and 20.');
      return;
    }
    if (contactPhone.trim().length < 7) {
      setError('Please enter a valid 10-digit contact phone number.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await apiFetch<{ booking: Booking }>('/api/bookings', {
        method: 'POST',
        body: JSON.stringify({
          destinationId: selectedDestination.id,
          flightId: selectedFlight ? selectedFlight.id : null,
          hotelId: selectedHotel ? selectedHotel.id : null,
          travelDate,
          travellers,
          contactPhone: contactPhone.trim(),
          specialRequests: specialRequests.trim(),
        }),
      });
      setConfirmedBooking(data.booking);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to confirm booking.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleInlineAuth = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      if (authMode === 'login') {
        await login(authEmail, authPassword);
      } else {
        await register({
          fullName: authName,
          email: authEmail,
          phone: authPhone,
          password: authPassword,
        });
        if (!contactPhone && authPhone) {
          setContactPhone(authPhone);
        }
      }
      setError('');
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  if (confirmedBooking) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-10 shadow-sm">
          <div className="flex items-start gap-4 pb-6 border-b border-slate-200">
            <div className="w-11 h-11 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6 text-emerald-700" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wide">
                Booking Confirmed
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
                Your trip is reserved
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Reference ID:{' '}
                <span className="font-mono font-semibold text-slate-900">
                  {confirmedBooking.bookingReference}
                </span>
              </p>
            </div>
          </div>

          <div className="py-6 grid grid-cols-1 sm:grid-cols-2 gap-6 border-b border-slate-200 text-sm">
            <div>
              <span className="block text-xs text-slate-500">Destination</span>
              <span className="font-display font-bold text-slate-900 mt-0.5 block">
                {confirmedBooking.destinationTitle}
              </span>
              <span className="text-slate-600">{confirmedBooking.destinationLocation}</span>
            </div>

            <div>
              <span className="block text-xs text-slate-500">Departure Date &amp; Travellers</span>
              <span className="font-semibold text-slate-900 mt-0.5 block tabular-nums">
                {formatDisplayDate(confirmedBooking.travelDate)} · {confirmedBooking.travellers}{' '}
                {confirmedBooking.travellers === 1 ? 'Traveller' : 'Travellers'}
              </span>
              <span className="text-slate-600">Status: {confirmedBooking.status}</span>
            </div>

            <div>
              <span className="block text-xs text-slate-500">Contact Phone</span>
              <span className="font-medium text-slate-900 mt-0.5 block tabular-nums">
                {confirmedBooking.contactPhone}
              </span>
            </div>

            <div>
              <span className="block text-xs text-slate-500">Total Package Fare (incl. GST)</span>
              <span className="font-display text-lg font-extrabold text-slate-900 mt-0.5 block tabular-nums">
                {formatCurrency(confirmedBooking.totalPrice)}
              </span>
            </div>

            {confirmedBooking.flightSummary && (
              <div className="sm:col-span-2 pt-3 border-t border-slate-100">
                <span className="block text-xs text-slate-500">Bundled Round-Trip Flight Tickets</span>
                <span className="font-semibold text-slate-900 mt-0.5 block">
                  {confirmedBooking.flightSummary} · {formatCurrency(confirmedBooking.flightPrice)} / person
                </span>
              </div>
            )}

            {confirmedBooking.hotelSummary && (
              <div className="sm:col-span-2 pt-3 border-t border-slate-100">
                <span className="block text-xs text-slate-500">Hotel Check-In Reservation</span>
                <span className="font-semibold text-slate-900 mt-0.5 block">
                  {confirmedBooking.hotelSummary} · Stay Total: {formatCurrency(confirmedBooking.hotelPrice)}
                </span>
              </div>
            )}
          </div>

          <div className="pt-6 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/my-trips')}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg transition-colors"
            >
              View in My Trips
            </button>
            <button
              type="button"
              onClick={() => {
                setConfirmedBooking(null);
                onNavigate('/destinations');
              }}
              className="px-5 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              Explore More Destinations
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="max-w-2xl mb-8">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight text-balance">
          Complete Your Trip Booking
        </h1>
        <p className="mt-2 text-base text-slate-600">
          Select your destination, travel date, and party size for instant confirmation.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Booking Form & Auth Gate */}
        <div className="lg:col-span-7 space-y-6">
          {!user && (
            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <div className="flex items-center gap-2.5 mb-2">
                <Lock className="w-4 h-4 text-sky-700" aria-hidden="true" />
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {authMode === 'login' ? 'Sign in to confirm your booking' : 'Create a TravelMate account'}
                </h2>
              </div>
              <p className="text-sm text-slate-600 mb-5">
                Your trip details and booking confirmation are kept private to your account.
              </p>

              <div className="inline-flex p-1 bg-slate-100 rounded-lg mb-5">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setAuthError('');
                  }}
                  className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                    authMode === 'login' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('register');
                    setAuthError('');
                  }}
                  className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                    authMode === 'register' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Create Account
                </button>
              </div>

              {authError && (
                <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-800">
                  {authError}
                </div>
              )}

              <form onSubmit={handleInlineAuth} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {authMode === 'register' && (
                  <>
                    <div>
                      <label htmlFor="book-auth-name" className="block text-xs font-semibold text-slate-700 mb-1">
                        Full Name
                      </label>
                      <input
                        id="book-auth-name"
                        type="text"
                        required
                        value={authName}
                        onChange={(e) => setAuthName(e.target.value)}
                        placeholder="Priya Sharma"
                        className="w-full h-11 px-3 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-2 focus:outline-sky-600"
                      />
                    </div>
                    <div>
                      <label htmlFor="book-auth-phone" className="block text-xs font-semibold text-slate-700 mb-1">
                        Mobile Number
                      </label>
                      <input
                        id="book-auth-phone"
                        type="tel"
                        required
                        value={authPhone}
                        onChange={(e) => setAuthPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full h-11 px-3 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-2 focus:outline-sky-600"
                      />
                    </div>
                  </>
                )}

                <div>
                  <label htmlFor="book-auth-email" className="block text-xs font-semibold text-slate-700 mb-1">
                    Email Address
                  </label>
                  <input
                    id="book-auth-email"
                    type="email"
                    required
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full h-11 px-3 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-2 focus:outline-sky-600"
                  />
                </div>

                <div>
                  <label htmlFor="book-auth-password" className="block text-xs font-semibold text-slate-700 mb-1">
                    Password
                  </label>
                  <input
                    id="book-auth-password"
                    type="password"
                    required
                    minLength={8}
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                    className="w-full h-11 px-3 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-2 focus:outline-sky-600"
                  />
                </div>

                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    disabled={authBusy}
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 disabled:opacity-60 rounded-lg transition-colors"
                  >
                    {authBusy
                      ? 'Please wait...'
                      : authMode === 'login'
                        ? 'Sign In & Continue'
                        : 'Register & Continue'}
                  </button>
                </div>
              </form>
            </div>
          )}

          <form onSubmit={handleConfirmBooking} className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <h2 className="font-display text-lg font-bold text-slate-900">Traveller &amp; Package Details</h2>

            {error && (
              <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-lg text-sm text-rose-800">
                {error}
              </div>
            )}

            <div className="space-y-2.5">
              <label htmlFor="booking-destination" className="block text-xs font-semibold text-slate-700">
                Select Country / Destination Package ({destinations.length} available)
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={destFilter}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    setDestFilter(nextVal);
                    const q = nextVal.trim().toLowerCase();
                    if (q) {
                      const firstMatch = destinations.find(
                        (d) =>
                          d.country.toLowerCase().includes(q) ||
                          d.title.toLowerCase().includes(q) ||
                          d.location.toLowerCase().includes(q)
                      );
                      if (firstMatch) {
                        setSelectedDestId(firstMatch.id);
                      }
                    }
                  }}
                  placeholder="Quick filter by country or city (e.g., Japan, Switzerland, Brazil)..."
                  aria-label="Filter destination packages by country or city"
                  className="w-full h-10 pl-9 pr-3 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:outline-2 focus:outline-sky-600"
                />
              </div>
              <select
                id="booking-destination"
                value={selectedDestId}
                onChange={(e) => setSelectedDestId(Number(e.target.value))}
                className="w-full h-11 px-3 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:outline-2 focus:outline-sky-600"
              >
                {destinations
                  .filter((d) => {
                    const q = destFilter.trim().toLowerCase();
                    if (!q) return true;
                    return (
                      d.country.toLowerCase().includes(q) ||
                      d.title.toLowerCase().includes(q) ||
                      d.location.toLowerCase().includes(q)
                    );
                  })
                  .sort((a, b) => a.country.localeCompare(b.country) || a.title.localeCompare(b.title))
                  .map((dest) => (
                    <option key={dest.id} value={dest.id}>
                      {dest.country} — {dest.title} ({dest.durationNights}N/{dest.durationDays}D ·{' '}
                      {formatCurrency(dest.pricePerPerson)}/person)
                    </option>
                  ))}
              </select>
            </div>

            {availableFlights.length > 0 && (
              <div>
                <label htmlFor="booking-flight" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Round-Trip Flight Tickets (Optional)
                </label>
                <div className="relative">
                  <Plane className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    id="booking-flight"
                    value={selectedFlightId ?? ''}
                    onChange={(e) => setSelectedFlightId(e.target.value ? Number(e.target.value) : null)}
                    className="w-full h-11 pl-9 pr-3 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:outline-2 focus:outline-sky-600"
                  >
                    <option value="">No Flight (Land Package Only)</option>
                    {availableFlights.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.originCode} → {f.destinationCode} · {f.airlineName} ({f.flightNumber}) · {f.departureTime}–
                        {f.arrivalTime} · {f.stops === 0 ? 'Non-stop' : `${f.stops} Stop`} ·{' '}
                        {formatCurrency(f.ticketPrice)}/person
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {availableHotels.length > 0 && (
              <div>
                <label htmlFor="booking-hotel" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Hotel Check-In Selection (Optional · {stayNights}N / {roomCount} {roomCount === 1 ? 'room' : 'rooms'})
                </label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    id="booking-hotel"
                    value={selectedHotelId ?? ''}
                    onChange={(e) => setSelectedHotelId(e.target.value ? Number(e.target.value) : null)}
                    className="w-full h-11 pl-9 pr-3 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:outline-2 focus:outline-sky-600"
                  >
                    <option value="">Standard Package Hotel Included (No Extra Charge)</option>
                    {availableHotels.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.hotelName} ({h.starRating}★) · {h.roomType} · {h.boardBasis} · Check-in {h.checkInTime} ·{' '}
                        {formatCurrency(h.pricePerNight)}/night
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="booking-date" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Departure Date
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="booking-date"
                    type="date"
                    required
                    min={getTodayIsoDate()}
                    value={travelDate}
                    onChange={(e) => setTravelDate(e.target.value)}
                    className="w-full h-11 pl-9 pr-3 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 tabular-nums focus:bg-white focus:outline-2 focus:outline-sky-600"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="booking-travellers" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Number of Travellers
                </label>
                <div className="relative">
                  <Users className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="booking-travellers"
                    type="number"
                    required
                    min={1}
                    max={20}
                    value={travellers}
                    onChange={(e) => setTravellers(Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
                    className="w-full h-11 pl-9 pr-3 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 tabular-nums focus:bg-white focus:outline-2 focus:outline-sky-600"
                  />
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="booking-phone" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Primary Contact Phone
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="booking-phone"
                  type="tel"
                  required
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full h-11 pl-9 pr-3 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 tabular-nums focus:bg-white focus:outline-2 focus:outline-sky-600"
                />
              </div>
            </div>

            <div>
              <label htmlFor="booking-notes" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Special Requests (Optional)
              </label>
              <textarea
                id="booking-notes"
                rows={3}
                maxLength={500}
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                placeholder="Dietary preferences, early check-in, twin beds, airport pickup timing..."
                className="w-full p-3 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:outline-2 focus:outline-sky-600"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || !selectedDestination}
              className="w-full h-12 px-6 text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700 disabled:opacity-60 rounded-lg transition-colors"
            >
              {submitting ? 'Confirming Booking...' : `Confirm Booking · ${formatCurrency(totalPayable)}`}
            </button>
          </form>
        </div>

        {/* Right: Fare Summary */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 bg-white border border-slate-200 rounded-xl overflow-hidden">
          {selectedDestination && (
            <>
              <div className="aspect-[16/9] bg-slate-200">
                <DestinationMedia
                  imageUrl={selectedDestination.imageUrl}
                  alt={selectedDestination.title}
                  title={selectedDestination.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-6 space-y-5">
                <div>
                  <div className="text-xs font-medium text-slate-500">
                    {selectedDestination.category} · {selectedDestination.durationNights}N /{' '}
                    {selectedDestination.durationDays}D
                  </div>
                  <h3 className="font-display text-xl font-bold text-slate-900 mt-1">
                    {selectedDestination.title}
                  </h3>
                  <p className="text-sm text-slate-600">{selectedDestination.location}</p>
                </div>

                <div className="py-4 border-y border-slate-200 space-y-2.5 text-sm">
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Departure Date</span>
                    <span className="font-semibold text-slate-900 tabular-nums">
                      {formatDisplayDate(travelDate)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span>
                      Base Fare ({formatCurrency(selectedDestination.pricePerPerson)} × {travellers})
                    </span>
                    <span className="font-semibold text-slate-900 tabular-nums">{formatCurrency(baseFare)}</span>
                  </div>
                  {selectedFlight && (
                    <div className="flex items-center justify-between text-slate-600 gap-2">
                      <span className="truncate">
                        Flight {selectedFlight.originCode}→{selectedFlight.destinationCode} ({formatCurrency(selectedFlight.ticketPrice)} × {travellers})
                      </span>
                      <span className="font-semibold text-slate-900 tabular-nums shrink-0">
                        {formatCurrency(flightFare)}
                      </span>
                    </div>
                  )}
                  {selectedHotel && (
                    <div className="flex items-center justify-between text-slate-600 gap-2">
                      <span className="truncate" title={selectedHotel.hotelName}>
                        Check-in: {selectedHotel.hotelName} ({stayNights}N × {roomCount}R)
                      </span>
                      <span className="font-semibold text-slate-900 tabular-nums shrink-0">
                        {formatCurrency(hotelFare)}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Taxes &amp; GST (5%)</span>
                    <span className="font-semibold text-slate-900 tabular-nums">{formatCurrency(taxes)}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="font-display text-base font-bold text-slate-900">Total Payable</span>
                  <span className="font-display text-2xl font-extrabold text-slate-900 tabular-nums">
                    {formatCurrency(totalPayable)}
                  </span>
                </div>
              </div>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
