import { useCallback, useEffect, useState } from 'react';
import { AuthProvider } from './context/AuthContext.tsx';
import { apiFetch } from './lib/api.ts';
import type { Destination, Flight, Hotel, Review } from './types/travel.ts';
import { Navbar } from './components/Navbar.tsx';
import { Footer } from './components/Footer.tsx';
import { TravelPlannerChat } from './components/TravelPlannerChat.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { DestinationsPage } from './pages/DestinationsPage.tsx';
import { DestinationDetailPage } from './pages/DestinationDetailPage.tsx';
import { FlightsPage } from './pages/FlightsPage.tsx';
import { BookingPage } from './pages/BookingPage.tsx';
import { MyTripsPage } from './pages/MyTripsPage.tsx';
import { AdminPage } from './pages/AdminPage.tsx';
import { AuthPage } from './pages/AuthPage.tsx';

function TravelMateShell() {
  const [currentPath, setCurrentPath] = useState<string>(() => window.location.pathname || '/');
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);

  // Cross-page navigation handoff state
  const [searchState, setSearchState] = useState<{ query: string; category: string }>({
    query: '',
    category: 'All',
  });
  const [bookingPreset, setBookingPreset] = useState<{
    destinationId: number | null;
    flightId?: number | null;
    hotelId?: number | null;
    date?: string;
    travellers?: number;
  }>({ destinationId: null, flightId: null, hotelId: null });

  const loadCatalog = useCallback(async () => {
    try {
      const [destData, reviewData] = await Promise.all([
        apiFetch<{ destinations: Destination[] }>('/api/destinations'),
        apiFetch<{ reviews: Review[] }>('/api/reviews'),
      ]);
      setDestinations(destData.destinations);
      setReviews(reviewData.reviews);
    } catch {
      // Errors handled gracefully inside pages
    } finally {
      setLoadingCatalog(false);
    }
  }, []);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((path: string) => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSearchSubmit = useCallback(
    (params: { query: string; category: string; date: string; travellers: number }) => {
      setSearchState({ query: params.query, category: params.category });
      setBookingPreset((prev) => ({
        ...prev,
        date: params.date,
        travellers: params.travellers,
      }));
      navigate('/destinations');
    },
    [navigate]
  );

  const handleBookDestination = useCallback(
    (
      destination: Destination,
      options?: { date?: string; travellers?: number; flightId?: number | null; hotelId?: number | null }
    ) => {
      setBookingPreset({
        destinationId: destination.id,
        flightId: options?.flightId ?? null,
        hotelId: options?.hotelId ?? null,
        date: options?.date,
        travellers: options?.travellers,
      });
      navigate('/book');
    },
    [navigate]
  );

  const handleBookFlight = useCallback(
    (flight: Flight) => {
      setBookingPreset((prev) => ({
        ...prev,
        destinationId: flight.destinationId,
        flightId: flight.id,
      }));
      navigate('/book');
    },
    [navigate]
  );

  const handleBookHotel = useCallback(
    (hotel: Hotel) => {
      setBookingPreset((prev) => ({
        ...prev,
        destinationId: hotel.destinationId,
        hotelId: hotel.id,
      }));
      navigate('/book');
    },
    [navigate]
  );

  const renderPage = () => {
    if (currentPath === '/' || currentPath === '') {
      return (
        <HomePage
          destinations={destinations}
          reviews={reviews}
          loading={loadingCatalog}
          onNavigate={navigate}
          onSearchSubmit={handleSearchSubmit}
          onBookDestination={handleBookDestination}
        />
      );
    }

    if (currentPath === '/destinations') {
      return (
        <DestinationsPage
          initialSearch={searchState.query}
          initialCategory={searchState.category}
          onNavigate={navigate}
          onBookDestination={(dest) => handleBookDestination(dest)}
        />
      );
    }

    if (currentPath.startsWith('/destinations/')) {
      const slug = decodeURIComponent(currentPath.slice('/destinations/'.length));
      return (
        <DestinationDetailPage
          slug={slug}
          onNavigate={navigate}
          onProceedToBooking={(dest, opts) => handleBookDestination(dest, opts)}
        />
      );
    }

    if (currentPath === '/flights') {
      return (
        <FlightsPage
          onNavigate={navigate}
          onBookFlight={handleBookFlight}
          onBookHotel={handleBookHotel}
        />
      );
    }

    if (currentPath === '/book') {
      return (
        <BookingPage
          destinations={destinations}
          initialDestinationId={bookingPreset.destinationId}
          initialFlightId={bookingPreset.flightId}
          initialHotelId={bookingPreset.hotelId}
          initialDate={bookingPreset.date}
          initialTravellers={bookingPreset.travellers}
          onNavigate={navigate}
        />
      );
    }

    if (currentPath === '/my-trips') {
      return <MyTripsPage onNavigate={navigate} />;
    }

    if (currentPath === '/admin') {
      return <AdminPage onNavigate={navigate} onDestinationsChanged={() => void loadCatalog()} />;
    }

    if (currentPath === '/login' || currentPath === '/register') {
      return (
        <AuthPage
          initialMode={currentPath === '/register' ? 'register' : 'login'}
          onSuccess={() => navigate('/my-trips')}
          onNavigate={navigate}
        />
      );
    }

    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-slate-900">Page not found</h1>
        <p className="mt-2 text-sm text-slate-600">
          The page you requested does not exist on TravelMate.
        </p>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="mt-6 px-5 py-2.5 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg"
        >
          Return Home
        </button>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar currentPath={currentPath} onNavigate={navigate} />
      <main className="flex-1">{renderPage()}</main>
      <Footer onNavigate={navigate} />
      <TravelPlannerChat
        onNavigate={navigate}
        onBookPackageId={(destinationId) => {
          setBookingPreset((prev) => ({ ...prev, destinationId }));
          navigate('/book');
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <TravelMateShell />
    </AuthProvider>
  );
}
