import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { KeyRound, Pencil, Plus, Shield, Trash2, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { apiFetch } from '../lib/api.ts';
import { formatCurrency, formatDisplayDate, getStatusStyle } from '../lib/format.ts';
import type { Booking, BookingStatus, Destination, PublicUser } from '../types/travel.ts';

interface AdminPageProps {
  onNavigate: (path: string) => void;
  onDestinationsChanged: () => void;
}

interface AdminOverviewResponse {
  stats: {
    totalBookings: number;
    confirmedRevenue: number;
    totalDestinations: number;
    totalUsers: number;
  };
  bookings: Booking[];
  destinations: Destination[];
  users: PublicUser[];
}

interface BootstrapStatus {
  envPasscodeConfigured: boolean;
  adminClaimed: boolean;
}

const CATEGORIES = ['Beach', 'Mountain', 'Heritage', 'Island', 'City & Culture', 'Wildlife', 'Backwaters', 'International'];
const BOOKING_STATUSES: ReadonlyArray<BookingStatus> = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];
const ARTWORK_OPTIONS = [
  { label: 'Goa Palm Beach', value: '/src/assets/images/dest_goa_beach_1797182601381.jpg' },
  { label: 'Kashmir Himalayan Lake', value: '/src/assets/images/dest_kashmir_lake_1797182602180.jpg' },
  { label: 'Jaipur Sandstone Palace', value: '/src/assets/images/dest_jaipur_palace_1797182602745.jpg' },
  { label: 'Kerala Lush Backwaters', value: '/src/assets/images/dest_kerala_houseboat_1797182600389.jpg' },
  { label: 'Bali Ocean Cliffs', value: '/src/assets/images/dest_bali_cliffs_1797182601261.jpg' },
  { label: 'Alpine Europe Peaks & Lakes', value: '/src/assets/images/photo_alpine_europe_1797183515844.jpg' },
  { label: 'Mediterranean Island Coast', value: '/src/assets/images/photo_mediterranean_island_1797183516160.jpg' },
  { label: 'World Metropolis Skyline', value: '/src/assets/images/photo_world_metropolis_1797183516407.jpg' },
  { label: 'Ancient Sandstone Heritage', value: '/src/assets/images/photo_ancient_heritage_1797183515380.jpg' },
  { label: 'Savanna Wildlife Safari', value: '/src/assets/images/photo_savanna_wildlife_1797183516437.jpg' },
  { label: 'Tropical Lagoon & Limestone Bay', value: '/src/assets/images/photo_tropical_coast_1797183515484.jpg' },
];

export function AdminPage({ onNavigate, onDestinationsChanged }: AdminPageProps) {
  const { user, loading: authLoading, setSessionUser } = useAuth();
  const [bootstrap, setBootstrap] = useState<BootstrapStatus | null>(null);
  const [overview, setOverview] = useState<AdminOverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [activeTab, setActiveTab] = useState<'bookings' | 'destinations' | 'users'>('bookings');
  const [destSearch, setDestSearch] = useState('');

  // First-run admin claim form state
  const [claimName, setClaimName] = useState('');
  const [claimEmail, setClaimEmail] = useState('');
  const [claimPassword, setClaimPassword] = useState('');
  const [claimBusy, setClaimBusy] = useState(false);

  // Passcode verify form state
  const [passcode, setPasscode] = useState('');
  const [passcodeBusy, setPasscodeBusy] = useState(false);

  // Destination modal (add/edit)
  const [destModalOpen, setDestModalOpen] = useState(false);
  const [editingDest, setEditingDest] = useState<Destination | null>(null);
  const [destForm, setDestForm] = useState({
    title: '',
    location: '',
    country: 'India',
    category: 'Beach',
    durationDays: 5,
    durationNights: 4,
    pricePerPerson: 24000,
    bestTime: 'October to March',
    imageUrl: '/src/assets/images/dest_goa_beach_1797182601381.jpg',
    shortDescription: '',
    description: '',
    isPopular: true,
    isFeaturedPackage: true,
  });
  const [destBusy, setDestBusy] = useState(false);

  const loadBootstrapAndOverview = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const boot = await apiFetch<BootstrapStatus>('/api/admin/bootstrap-status');
      setBootstrap(boot);

      if (user?.role === 'admin') {
        const data = await apiFetch<AdminOverviewResponse>('/api/admin/overview');
        setOverview(data);
      } else {
        setOverview(null);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to load admin portal.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!authLoading) {
      void loadBootstrapAndOverview();
    }
  }, [authLoading, loadBootstrapAndOverview]);

  const handleClaimAdmin = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setClaimBusy(true);
    try {
      const data = await apiFetch<{ user: PublicUser; token: string }>('/api/admin/claim', {
        method: 'POST',
        body: JSON.stringify({
          fullName: claimName.trim(),
          email: claimEmail.trim(),
          password: claimPassword,
        }),
      });
      setSessionUser(data.user, data.token);
      setNotice('Administrator account created and signed in.');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to claim admin setup.');
    } finally {
      setClaimBusy(false);
    }
  };

  const handleVerifyPasscode = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setPasscodeBusy(true);
    try {
      const data = await apiFetch<{ user: PublicUser; token: string }>('/api/admin/verify-passcode', {
        method: 'POST',
        body: JSON.stringify({ passcode }),
      });
      setSessionUser(data.user, data.token);
      setPasscode('');
      setNotice('Administrator access verified.');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Invalid administrator passcode.');
    } finally {
      setPasscodeBusy(false);
    }
  };

  const handleStatusChange = async (bookingId: number, status: BookingStatus) => {
    setError('');
    setNotice('');
    try {
      await apiFetch(`/api/admin/bookings/${bookingId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setNotice(`Booking updated to ${status}.`);
      await loadBootstrapAndOverview();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update booking status.');
    }
  };

  const openAddDestination = () => {
    setEditingDest(null);
    setDestForm({
      title: '',
      location: '',
      country: 'India',
      category: 'Beach',
      durationDays: 5,
      durationNights: 4,
      pricePerPerson: 24000,
      bestTime: 'October to March',
      imageUrl: '/src/assets/images/dest_goa_beach_1797182601381.jpg',
      shortDescription: '',
      description: '',
      isPopular: true,
      isFeaturedPackage: true,
    });
    setDestModalOpen(true);
  };

  const openEditDestination = (dest: Destination) => {
    setEditingDest(dest);
    setDestForm({
      title: dest.title,
      location: dest.location,
      country: dest.country,
      category: dest.category,
      durationDays: dest.durationDays,
      durationNights: dest.durationNights,
      pricePerPerson: dest.pricePerPerson,
      bestTime: dest.bestTime,
      imageUrl: dest.imageUrl,
      shortDescription: dest.shortDescription,
      description: dest.description,
      isPopular: dest.isPopular,
      isFeaturedPackage: dest.isFeaturedPackage,
    });
    setDestModalOpen(true);
  };

  const handleSaveDestination = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setDestBusy(true);
    try {
      if (editingDest) {
        await apiFetch(`/api/admin/destinations/${editingDest.id}`, {
          method: 'PUT',
          body: JSON.stringify(destForm),
        });
        setNotice(`Updated destination "${destForm.title}".`);
      } else {
        await apiFetch('/api/admin/destinations', {
          method: 'POST',
          body: JSON.stringify(destForm),
        });
        setNotice(`Created destination "${destForm.title}".`);
      }
      setDestModalOpen(false);
      onDestinationsChanged();
      await loadBootstrapAndOverview();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to save destination.');
    } finally {
      setDestBusy(false);
    }
  };

  const handleDeleteDestination = async (dest: Destination) => {
    setError('');
    setNotice('');
    try {
      await apiFetch(`/api/admin/destinations/${dest.id}`, { method: 'DELETE' });
      setNotice(`Removed destination "${dest.title}".`);
      onDestinationsChanged();
      await loadBootstrapAndOverview();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to delete destination.');
    }
  };

  if (authLoading || loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="h-72 bg-slate-200 rounded-xl animate-pulse" />
      </div>
    );
  }

  // Case 1: First-run admin setup when no env passcode and no admin claimed yet
  if (user?.role !== 'admin' && bootstrap && !bootstrap.envPasscodeConfigured && !bootstrap.adminClaimed) {
    return (
      <div className="max-w-lg mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-sm">
          <div className="w-11 h-11 rounded-full bg-sky-50 border border-sky-200 flex items-center justify-center mb-4">
            <Shield className="w-5 h-5 text-sky-700" aria-hidden="true" />
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Initial Administrator Setup</h1>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            No administrator account has been configured yet. Create the primary TravelMate administrator account to unlock bookings, destinations, and user management.
          </p>

          {error && (
            <div className="mt-4 p-3 bg-rose-50 border border-rose-200 rounded-lg text-sm text-rose-800">
              {error}
            </div>
          )}

          <form onSubmit={handleClaimAdmin} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-claim-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Administrator Name
              </label>
              <input
                id="admin-claim-name"
                type="text"
                required
                value={claimName}
                onChange={(e) => setClaimName(e.target.value)}
                placeholder="Operations Lead"
                className="w-full h-11 px-3.5 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-2 focus:outline-sky-600"
              />
            </div>

            <div>
              <label htmlFor="admin-claim-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Administrator Email
              </label>
              <input
                id="admin-claim-email"
                type="email"
                required
                value={claimEmail}
                onChange={(e) => setClaimEmail(e.target.value)}
                placeholder="admin@travelmate.in"
                className="w-full h-11 px-3.5 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-2 focus:outline-sky-600"
              />
            </div>

            <div>
              <label htmlFor="admin-claim-password" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Administrator Password (min 8 chars)
              </label>
              <input
                id="admin-claim-password"
                type="password"
                required
                minLength={8}
                value={claimPassword}
                onChange={(e) => setClaimPassword(e.target.value)}
                placeholder="Choose a strong password"
                className="w-full h-11 px-3.5 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-2 focus:outline-sky-600"
              />
            </div>

            <button
              type="submit"
              disabled={claimBusy}
              className="w-full h-11 px-5 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 disabled:opacity-60 rounded-lg transition-colors"
            >
              {claimBusy ? 'Creating Admin Account...' : 'Claim Administrator Access'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Case 2: User is signed in as regular user and ADMIN_PASSCODE env var is configured
  if (user && user.role !== 'admin' && bootstrap?.envPasscodeConfigured) {
    return (
      <div className="max-w-md mx-auto px-4 sm:px-6 py-14">
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-sm">
          <div className="w-11 h-11 rounded-full bg-sky-50 border border-sky-200 flex items-center justify-center mb-4">
            <KeyRound className="w-5 h-5 text-sky-700" aria-hidden="true" />
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Administrator Verification</h1>
          <p className="mt-2 text-sm text-slate-600">
            Enter the server administrator passcode to unlock operations access for {user.email}.
          </p>

          {error && (
            <div className="mt-4 p-3 bg-rose-50 border border-rose-200 rounded-lg text-sm text-rose-800">
              {error}
            </div>
          )}

          <form onSubmit={handleVerifyPasscode} className="mt-5 space-y-4">
            <div>
              <label htmlFor="admin-passcode" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Administrator Passcode
              </label>
              <input
                id="admin-passcode"
                type="password"
                required
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                className="w-full h-11 px-3.5 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-2 focus:outline-sky-600"
              />
            </div>

            <button
              type="submit"
              disabled={passcodeBusy}
              className="w-full h-11 px-5 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg transition-colors"
            >
              {passcodeBusy ? 'Verifying...' : 'Unlock Admin Dashboard'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Case 3: Not signed in as admin (either signed out or non-admin without env passcode)
  if (!user || user.role !== 'admin') {
    return (
      <div className="max-w-lg mx-auto px-4 sm:px-6 py-16 text-center">
        <div className="bg-white border border-slate-200 rounded-xl p-8 shadow-sm">
          <div className="w-12 h-12 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center mx-auto mb-4">
            <Shield className="w-5 h-5 text-slate-700" aria-hidden="true" />
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Administrator Access Required</h1>
          <p className="mt-2 text-sm text-slate-600">
            {user
              ? `You are currently signed in as a traveller (${user.email}). Sign in with an administrator account to access operations.`
              : 'Please sign in with your administrator credentials to manage TravelMate bookings and destinations.'}
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/login')}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg transition-colors"
            >
              Go to Sign In
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="px-5 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              Back Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Admin Authenticated Dashboard
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900 tracking-tight">
            Admin Operations Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage customer reservations, destination inventory, and registered travellers.
          </p>
        </div>
        <button
          type="button"
          onClick={openAddDestination}
          className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Add Destination
        </button>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-sm text-rose-800">{error}</div>
      )}
      {notice && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-sm text-emerald-800">{notice}</div>
      )}

      {/* KPI Summary Strip */}
      {overview && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <span className="text-xs font-medium text-slate-500">Total Bookings</span>
            <div className="mt-1 font-display text-2xl font-extrabold text-slate-900 tabular-nums">
              {overview.stats.totalBookings}
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <span className="text-xs font-medium text-slate-500">Confirmed Revenue</span>
            <div className="mt-1 font-display text-2xl font-extrabold text-slate-900 tabular-nums">
              {formatCurrency(overview.stats.confirmedRevenue)}
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <span className="text-xs font-medium text-slate-500">Active Destinations</span>
            <div className="mt-1 font-display text-2xl font-extrabold text-slate-900 tabular-nums">
              {overview.stats.totalDestinations}
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <span className="text-xs font-medium text-slate-500">Registered Users</span>
            <div className="mt-1 font-display text-2xl font-extrabold text-slate-900 tabular-nums">
              {overview.stats.totalUsers}
            </div>
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="inline-flex p-1 bg-slate-200/70 rounded-lg">
        {(
          [
            { id: 'bookings', label: `Bookings (${overview?.bookings.length ?? 0})` },
            { id: 'destinations', label: `Destinations (${overview?.destinations.length ?? 0})` },
            { id: 'users', label: `Registered Users (${overview?.users.length ?? 0})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              activeTab === tab.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1: All Bookings */}
      {activeTab === 'bookings' && overview && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3.5 px-4">Reference</th>
                  <th className="py-3.5 px-4">Traveller</th>
                  <th className="py-3.5 px-4">Destination</th>
                  <th className="py-3.5 px-4">Departure</th>
                  <th className="py-3.5 px-4">Guests</th>
                  <th className="py-3.5 px-4">Total Fare</th>
                  <th className="py-3.5 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {overview.bookings.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-slate-500">
                      No customer bookings recorded yet.
                    </td>
                  </tr>
                ) : (
                  overview.bookings.map((booking) => {
                    const style = getStatusStyle(booking.status);
                    return (
                      <tr key={booking.id} className="hover:bg-slate-50/70">
                        <td className="py-3.5 px-4 font-mono text-xs font-semibold text-slate-900 whitespace-nowrap">
                          {booking.bookingReference}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-slate-900">{booking.userName}</div>
                          <div className="text-xs text-slate-500">{booking.userEmail}</div>
                        </td>
                        <td className="py-3.5 px-4 text-slate-700">{booking.destinationTitle}</td>
                        <td className="py-3.5 px-4 text-slate-700 tabular-nums whitespace-nowrap">
                          {formatDisplayDate(booking.travelDate)}
                        </td>
                        <td className="py-3.5 px-4 text-slate-700 tabular-nums">{booking.travellers}</td>
                        <td className="py-3.5 px-4 font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                          {formatCurrency(booking.totalPrice)}
                        </td>
                        <td className="py-3.5 px-4">
                          <select
                            aria-label={`Update status for ${booking.bookingReference}`}
                            value={booking.status}
                            onChange={(e) => void handleStatusChange(booking.id, e.target.value as BookingStatus)}
                            className={`h-9 px-2.5 text-xs font-semibold rounded-lg border ${style.bg} ${style.text} ${style.border}`}
                          >
                            {BOOKING_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Destinations */}
      {activeTab === 'destinations' && overview && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-4 border-b border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <input
              type="search"
              value={destSearch}
              onChange={(e) => setDestSearch(e.target.value)}
              placeholder="Filter destinations by country, city, or package..."
              aria-label="Filter admin destinations"
              className="w-full sm:max-w-sm h-10 px-3.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-2 focus:outline-sky-600"
            />
            <span className="text-xs text-slate-500 tabular-nums">
              Showing{' '}
              {
                overview.destinations.filter((d) => {
                  const q = destSearch.trim().toLowerCase();
                  if (!q) return true;
                  return (
                    d.title.toLowerCase().includes(q) ||
                    d.country.toLowerCase().includes(q) ||
                    d.location.toLowerCase().includes(q)
                  );
                }).length
              }{' '}
              of {overview.destinations.length} destinations
            </span>
          </div>
          <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 sticky top-0">
                  <th className="py-3.5 px-4">Destination</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Duration</th>
                  <th className="py-3.5 px-4">Price / Person</th>
                  <th className="py-3.5 px-4">Visibility</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {overview.destinations
                  .filter((d) => {
                    const q = destSearch.trim().toLowerCase();
                    if (!q) return true;
                    return (
                      d.title.toLowerCase().includes(q) ||
                      d.country.toLowerCase().includes(q) ||
                      d.location.toLowerCase().includes(q)
                    );
                  })
                  .map((dest) => (
                  <tr key={dest.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900">{dest.title}</div>
                      <div className="text-xs text-slate-500">
                        {dest.location}, {dest.country}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700">{dest.category}</td>
                    <td className="py-3.5 px-4 text-slate-700 tabular-nums whitespace-nowrap">
                      {dest.durationNights}N / {dest.durationDays}D
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                      {formatCurrency(dest.pricePerPerson)}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600">
                      {[dest.isPopular ? 'Popular' : null, dest.isFeaturedPackage ? 'Featured' : null]
                        .filter(Boolean)
                        .join(' · ') || 'Standard'}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditDestination(dest)}
                          className="p-2 text-slate-600 hover:text-sky-700 hover:bg-sky-50 rounded-lg transition-colors"
                          aria-label={`Edit ${dest.title}`}
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteDestination(dest)}
                          className="p-2 text-slate-600 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors"
                          aria-label={`Delete ${dest.title}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Registered Users */}
      {activeTab === 'users' && overview && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3.5 px-4">Full Name</th>
                  <th className="py-3.5 px-4">Email</th>
                  <th className="py-3.5 px-4">Phone</th>
                  <th className="py-3.5 px-4">Role</th>
                  <th className="py-3.5 px-4">Bookings</th>
                  <th className="py-3.5 px-4">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {overview.users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4 font-semibold text-slate-900">{u.fullName}</td>
                    <td className="py-3.5 px-4 text-slate-700">{u.email}</td>
                    <td className="py-3.5 px-4 text-slate-600 tabular-nums">{u.phone || '—'}</td>
                    <td className="py-3.5 px-4 text-xs font-semibold text-slate-700 capitalize">{u.role}</td>
                    <td className="py-3.5 px-4 text-slate-700 tabular-nums">{u.bookingCount ?? 0}</td>
                    <td className="py-3.5 px-4 text-slate-600 tabular-nums whitespace-nowrap">
                      {formatDisplayDate(u.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Destination Modal */}
      {destModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="dest-modal-title"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200">
              <h2 id="dest-modal-title" className="font-display text-xl font-bold text-slate-900">
                {editingDest ? `Edit ${editingDest.title}` : 'Add New Destination'}
              </h2>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setDestModalOpen(false)}
                className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveDestination} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Package Title</label>
                  <input
                    type="text"
                    required
                    value={destForm.title}
                    onChange={(e) => setDestForm((f) => ({ ...f, title: e.target.value }))}
                    placeholder="Coorg Misty Coffee Estates"
                    className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Location</label>
                  <input
                    type="text"
                    required
                    value={destForm.location}
                    onChange={(e) => setDestForm((f) => ({ ...f, location: e.target.value }))}
                    placeholder="Madikeri, Karnataka"
                    className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Country</label>
                  <input
                    type="text"
                    required
                    value={destForm.country}
                    onChange={(e) => setDestForm((f) => ({ ...f, country: e.target.value }))}
                    className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={destForm.category}
                    onChange={(e) => setDestForm((f) => ({ ...f, category: e.target.value }))}
                    className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-300 rounded-lg"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Days</label>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    required
                    value={destForm.durationDays}
                    onChange={(e) => setDestForm((f) => ({ ...f, durationDays: Number(e.target.value) }))}
                    className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-300 rounded-lg tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Nights</label>
                  <input
                    type="number"
                    min={0}
                    max={29}
                    required
                    value={destForm.durationNights}
                    onChange={(e) => setDestForm((f) => ({ ...f, durationNights: Number(e.target.value) }))}
                    className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-300 rounded-lg tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Price Per Person (INR)</label>
                  <input
                    type="number"
                    min={1000}
                    required
                    value={destForm.pricePerPerson}
                    onChange={(e) => setDestForm((f) => ({ ...f, pricePerPerson: Number(e.target.value) }))}
                    className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-300 rounded-lg tabular-nums"
                  />
                </div>
                {!editingDest && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Cover Visual</label>
                    <select
                      value={destForm.imageUrl}
                      onChange={(e) => setDestForm((f) => ({ ...f, imageUrl: e.target.value }))}
                      className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-300 rounded-lg"
                    >
                      {ARTWORK_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Short Summary</label>
                <input
                  type="text"
                  required
                  minLength={10}
                  value={destForm.shortDescription}
                  onChange={(e) => setDestForm((f) => ({ ...f, shortDescription: e.target.value }))}
                  placeholder="Concise 1-line card summary..."
                  className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-300 rounded-lg"
                />
              </div>

              {!editingDest && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Detailed Description</label>
                  <textarea
                    rows={3}
                    required
                    minLength={20}
                    value={destForm.description}
                    onChange={(e) => setDestForm((f) => ({ ...f, description: e.target.value }))}
                    placeholder="Full editorial travel description..."
                    className="w-full p-3 text-sm bg-slate-50 border border-slate-300 rounded-lg"
                  />
                </div>
              )}

              <div className="flex flex-wrap gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={destForm.isPopular}
                    onChange={(e) => setDestForm((f) => ({ ...f, isPopular: e.target.checked }))}
                    className="w-4 h-4 rounded border-slate-300 text-sky-700"
                  />
                  Show in Popular Destinations
                </label>
                <label className="inline-flex items-center gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={destForm.isFeaturedPackage}
                    onChange={(e) => setDestForm((f) => ({ ...f, isFeaturedPackage: e.target.checked }))}
                    className="w-4 h-4 rounded border-slate-300 text-sky-700"
                  />
                  Show in Featured Packages
                </label>
              </div>

              <div className="pt-4 border-t border-slate-200 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setDestModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={destBusy}
                  className="px-5 py-2 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 disabled:opacity-60 rounded-lg"
                >
                  {destBusy ? 'Saving...' : editingDest ? 'Save Changes' : 'Create Destination'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
