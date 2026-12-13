import { useCallback, useEffect, useState } from 'react';
import { Building2, Calendar, CheckCircle2, Clock, Lock, MapPin, Plane, Users, X, XCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { apiFetch } from '../lib/api.ts';
import { formatCurrency, formatDisplayDate, getStatusStyle } from '../lib/format.ts';
import type { Booking, BookingStatus } from '../types/travel.ts';
import { DestinationMedia } from '../components/DestinationMedia.tsx';

interface MyTripsPageProps {
  onNavigate: (path: string) => void;
}

const STATUS_TABS: ReadonlyArray<'All' | BookingStatus> = ['All', 'Confirmed', 'Pending', 'Completed', 'Cancelled'];

export function MyTripsPage({ onNavigate }: MyTripsPageProps) {
  const { user, loading: authLoading } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | BookingStatus>('All');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [confirmCancelId, setConfirmCancelId] = useState<number | null>(null);
  const [actionBusy, setActionBusy] = useState(false);

  const loadBookings = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const data = await apiFetch<{ bookings: Booking[] }>('/api/bookings/my');
      setBookings(data.bookings);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to load your bookings.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!authLoading) {
      void loadBookings();
    }
  }, [authLoading, loadBookings]);

  const handleViewDetails = async (bookingId: number) => {
    try {
      const data = await apiFetch<{ booking: Booking }>(`/api/bookings/${bookingId}`);
      setSelectedBooking(data.booking);
      setConfirmCancelId(null);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to load booking details.');
    }
  };

  const handleCancelBooking = async (bookingId: number) => {
    setActionBusy(true);
    try {
      await apiFetch(`/api/bookings/${bookingId}/cancel`, { method: 'PATCH' });
      setConfirmCancelId(null);
      setSelectedBooking((prev) => (prev && prev.id === bookingId ? { ...prev, status: 'Cancelled' } : prev));
      await loadBookings();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to cancel booking.');
    } finally {
      setActionBusy(false);
    }
  };

  if (authLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="h-64 bg-slate-200 rounded-xl animate-pulse" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-16 text-center">
        <div className="bg-white border border-slate-200 rounded-xl p-8 shadow-sm">
          <div className="w-12 h-12 rounded-full bg-sky-50 border border-sky-200 flex items-center justify-center mx-auto mb-4">
            <Lock className="w-5 h-5 text-sky-700" aria-hidden="true" />
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Sign in to view My Trips</h1>
          <p className="mt-2 text-sm text-slate-600">
            Your trip reservations and booking references are private to your TravelMate account.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/login')}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg transition-colors"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/register')}
              className="px-5 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              Create Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  const filteredBookings =
    statusFilter === 'All' ? bookings : bookings.filter((b) => b.status === statusFilter);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
            My Trips
          </h1>
          <p className="mt-1.5 text-base text-slate-600">
            Manage upcoming holiday reservations and review past booking details for {user.fullName}.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('/book')}
          className="self-start sm:self-auto px-5 py-2.5 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg transition-colors whitespace-nowrap"
        >
          Book New Trip
        </button>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-6">
        {STATUS_TABS.map((tab) => {
          const active = statusFilter === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                active ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>

      {error && (
        <div className="mb-6 p-4 bg-rose-50 border border-rose-200 rounded-xl text-sm text-rose-800">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((idx) => (
            <div key={idx} className="h-36 bg-white border border-slate-200 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <h2 className="font-display text-lg font-bold text-slate-900">
            {bookings.length === 0 ? 'You have no booked trips yet' : `No ${statusFilter.toLowerCase()} trips`}
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Explore curated holiday packages and reserve your next itinerary in minutes.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/destinations')}
            className="mt-5 px-5 py-2.5 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg transition-colors"
          >
            Browse Destinations
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((booking) => {
            const style = getStatusStyle(booking.status);
            return (
              <div
                key={booking.id}
                className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-5"
              >
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 flex-1">
                  <div className="w-full sm:w-36 aspect-[4/3] rounded-lg overflow-hidden bg-slate-100 shrink-0">
                    <DestinationMedia
                      imageUrl={booking.destinationImageUrl || ''}
                      alt={booking.destinationTitle || 'Destination'}
                      title={booking.destinationTitle || 'Trip'}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-semibold text-slate-700">{booking.bookingReference}</span>
                      <span aria-hidden="true">·</span>
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-xs font-semibold ${style.bg} ${style.text} ${style.border}`}>
                        <StatusIcon status={booking.status} />
                        {style.label}
                      </span>
                    </div>

                    <h2 className="font-display text-lg font-bold text-slate-900">
                      {booking.destinationTitle}
                    </h2>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                        {booking.destinationLocation}
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                        {formatDisplayDate(booking.travelDate)}
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Users className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                        {booking.travellers} {booking.travellers === 1 ? 'Traveller' : 'Travellers'}
                      </span>
                    </div>

                    {booking.flightSummary && (
                      <div className="flex items-center gap-1.5 text-xs text-sky-800 font-medium">
                        <Plane className="w-3.5 h-3.5 text-sky-700 shrink-0" aria-hidden="true" />
                        <span className="truncate">{booking.flightSummary}</span>
                      </div>
                    )}

                    {booking.hotelSummary && (
                      <div className="flex items-center gap-1.5 text-xs text-slate-700 font-medium">
                        <Building2 className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
                        <span className="truncate">{booking.hotelSummary}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between md:flex-col md:items-end gap-3 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100 shrink-0">
                  <div className="md:text-right">
                    <span className="block text-xs text-slate-500">Total Fare</span>
                    <span className="font-display text-lg font-bold text-slate-900 tabular-nums">
                      {formatCurrency(booking.totalPrice)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => void handleViewDetails(booking.id)}
                    className="px-4 py-2 text-xs font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 rounded-lg transition-colors whitespace-nowrap"
                  >
                    View Details
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Booking Detail Modal */}
      {selectedBooking && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-detail-title"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <p className="font-mono text-xs font-semibold text-sky-700">
                  {selectedBooking.bookingReference}
                </p>
                <h2 id="booking-detail-title" className="font-display text-xl font-bold text-slate-900 mt-0.5">
                  {selectedBooking.destinationTitle}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {selectedBooking.destinationLocation}, {selectedBooking.destinationCountry}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close booking details"
                onClick={() => setSelectedBooking(null)}
                className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-5 space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="block text-xs text-slate-500">Status</span>
                  <span className="font-semibold text-slate-900 mt-0.5 inline-flex items-center gap-1.5">
                    <StatusIcon status={selectedBooking.status} />
                    {selectedBooking.status}
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-slate-500">Departure Date</span>
                  <span className="font-semibold text-slate-900 mt-0.5 block tabular-nums">
                    {formatDisplayDate(selectedBooking.travelDate)}
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-slate-500">Travellers</span>
                  <span className="font-semibold text-slate-900 mt-0.5 block tabular-nums">
                    {selectedBooking.travellers} {selectedBooking.travellers === 1 ? 'Person' : 'People'}
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-slate-500">Contact Phone</span>
                  <span className="font-semibold text-slate-900 mt-0.5 block tabular-nums">
                    {selectedBooking.contactPhone}
                  </span>
                </div>
              </div>

              {selectedBooking.flightSummary && (
                <div className="pt-3 border-t border-slate-100">
                  <span className="block text-xs text-slate-500 mb-1">Bundled Flight Tickets</span>
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-800 bg-sky-50 border border-sky-200 rounded-lg p-3">
                    <Plane className="w-4 h-4 text-sky-700 shrink-0" aria-hidden="true" />
                    <span>{selectedBooking.flightSummary}</span>
                  </div>
                </div>
              )}

              {selectedBooking.hotelSummary && (
                <div className="pt-3 border-t border-slate-100">
                  <span className="block text-xs text-slate-500 mb-1">Hotel Check-In Reservation</span>
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-800 bg-slate-50 border border-slate-200 rounded-lg p-3">
                    <Building2 className="w-4 h-4 text-sky-700 shrink-0" aria-hidden="true" />
                    <span>{selectedBooking.hotelSummary}</span>
                  </div>
                </div>
              )}

              {selectedBooking.specialRequests && (
                <div className="pt-3 border-t border-slate-100">
                  <span className="block text-xs text-slate-500 mb-1">Special Requests</span>
                  <p className="text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs">
                    {selectedBooking.specialRequests}
                  </p>
                </div>
              )}

              {selectedBooking.destinationInclusions && selectedBooking.destinationInclusions.length > 0 && (
                <div className="pt-3 border-t border-slate-100">
                  <span className="block text-xs text-slate-500 mb-2">Package Inclusions</span>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-slate-700">
                    {selectedBooking.destinationInclusions.map((inc) => (
                      <li key={inc} className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                        <span>{inc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="pt-4 border-t border-slate-200 space-y-2">
                <div className="flex justify-between text-slate-600">
                  <span>
                    Package Fare ({formatCurrency(selectedBooking.unitPrice)} × {selectedBooking.travellers})
                  </span>
                  <span className="tabular-nums">
                    {formatCurrency(selectedBooking.unitPrice * selectedBooking.travellers)}
                  </span>
                </div>
                {selectedBooking.flightPrice > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>
                      Flight Tickets ({formatCurrency(selectedBooking.flightPrice)} × {selectedBooking.travellers})
                    </span>
                    <span className="tabular-nums">
                      {formatCurrency(selectedBooking.flightPrice * selectedBooking.travellers)}
                    </span>
                  </div>
                )}
                {selectedBooking.hotelPrice > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>Hotel Check-In Stay</span>
                    <span className="tabular-nums">{formatCurrency(selectedBooking.hotelPrice)}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-600">
                  <span>Taxes &amp; GST</span>
                  <span className="tabular-nums">{formatCurrency(selectedBooking.taxesAmount)}</span>
                </div>
                <div className="flex justify-between font-bold text-slate-900 text-base pt-2 border-t border-slate-100">
                  <span>Total Amount</span>
                  <span className="font-display tabular-nums">{formatCurrency(selectedBooking.totalPrice)}</span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
              {selectedBooking.status !== 'Cancelled' && selectedBooking.status !== 'Completed' ? (
                confirmCancelId === selectedBooking.id ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={actionBusy}
                      onClick={() => void handleCancelBooking(selectedBooking.id)}
                      className="px-3.5 py-2 text-xs font-semibold text-white bg-rose-700 hover:bg-rose-800 rounded-lg transition-colors"
                    >
                      {actionBusy ? 'Cancelling...' : 'Confirm Cancel'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmCancelId(null)}
                      className="px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900"
                    >
                      Keep Trip
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmCancelId(selectedBooking.id)}
                    className="px-4 py-2 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors"
                  >
                    Cancel Booking
                  </button>
                )
              ) : (
                <span className="text-xs text-slate-500">Booked on {formatDisplayDate(selectedBooking.createdAt)}</span>
              )}

              <div className="flex items-center gap-2 ml-auto">
                {selectedBooking.destinationSlug && (
                  <button
                    type="button"
                    onClick={() => {
                      const slug = selectedBooking.destinationSlug!;
                      setSelectedBooking(null);
                      onNavigate(`/destinations/${slug}`);
                    }}
                    className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                  >
                    View Destination
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedBooking(null)}
                  className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatusIcon({ status }: { status: BookingStatus }) {
  switch (status) {
    case 'Confirmed':
      return <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />;
    case 'Pending':
      return <Clock className="w-3.5 h-3.5 text-amber-700" aria-hidden="true" />;
    case 'Completed':
      return <CheckCircle2 className="w-3.5 h-3.5 text-sky-700" aria-hidden="true" />;
    case 'Cancelled':
      return <XCircle className="w-3.5 h-3.5 text-rose-700" aria-hidden="true" />;
  }
}
