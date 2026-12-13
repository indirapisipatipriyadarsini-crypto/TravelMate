import { useState, type FormEvent } from 'react';
import { Calendar, CheckCircle2, Compass, Headphones, Search, ShieldCheck, Star, Users } from 'lucide-react';
import { formatCurrency, getDefaultTravelDate, getTodayIsoDate } from '../lib/format.ts';
import type { Destination, Review } from '../types/travel.ts';
import { DestinationCard } from '../components/DestinationCard.tsx';
import { DestinationMedia } from '../components/DestinationMedia.tsx';

interface HomePageProps {
  destinations: Destination[];
  reviews: Review[];
  loading: boolean;
  onNavigate: (path: string) => void;
  onSearchSubmit: (params: { query: string; category: string; date: string; travellers: number }) => void;
  onBookDestination: (destination: Destination, options?: { date?: string; travellers?: number }) => void;
}

const CATEGORIES = ['All', 'Beach', 'Mountain', 'Heritage', 'Island', 'City & Culture', 'Wildlife', 'Backwaters', 'International'];

export function HomePage({
  destinations,
  reviews,
  loading,
  onNavigate,
  onSearchSubmit,
  onBookDestination,
}: HomePageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [travelDate, setTravelDate] = useState(getDefaultTravelDate(14));
  const [travellers, setTravellers] = useState(2);

  const popularDestinations = destinations.filter((d) => d.isPopular).slice(0, 6);
  const featuredPackages = destinations.filter((d) => d.isFeaturedPackage).slice(0, 3);
  const countrySuggestions = Array.from(new Set(destinations.map((d) => d.country))).sort((a, b) =>
    a.localeCompare(b)
  );

  const handleHeroSearch = (e: FormEvent) => {
    e.preventDefault();
    onSearchSubmit({
      query: searchQuery.trim(),
      category,
      date: travelDate,
      travellers,
    });
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-slate-900 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="/src/assets/images/hero_travel_coast_1797182600860.jpg"
            alt="Sunlit coastal bay with resort villas and sailboats at golden hour"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/65 to-slate-950/35" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-28">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-sky-200 tracking-wide mb-3">
              Curated Holiday Packages · All {countrySuggestions.length || 195} Countries Worldwide
            </p>
            <h1
              className="font-display font-extrabold text-white tracking-tight leading-[1.1] text-balance"
              style={{ fontSize: 'clamp(2.25rem, 4vw, 3.75rem)' }}
            >
              Plan memorable holidays across 195 countries.
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-200 leading-relaxed max-w-xl">
              Compare handpicked resorts, private transfers, and guided local itineraries across every country in the world with transparent pricing.
            </p>
          </div>

          {/* Commercial Trip Search Bar */}
          <form
            onSubmit={handleHeroSearch}
            className="mt-10 bg-white rounded-xl p-4 sm:p-5 shadow-xl border border-slate-200/80 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end"
          >
            <div className="lg:col-span-4">
              <label htmlFor="hero-search" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Where do you want to go?
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="hero-search"
                  type="text"
                  list="world-country-suggestions"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search any of 195 countries or cities..."
                  className="w-full h-11 pl-10 pr-3 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-2 focus:outline-sky-600"
                />
                <datalist id="world-country-suggestions">
                  {countrySuggestions.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </div>
            </div>

            <div className="lg:col-span-2">
              <label htmlFor="hero-category" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Trip Style
              </label>
              <select
                id="hero-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full h-11 px-3 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:outline-2 focus:outline-sky-600"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === 'All' ? 'All Styles' : cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <label htmlFor="hero-date" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Travel Date
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="hero-date"
                  type="date"
                  min={getTodayIsoDate()}
                  value={travelDate}
                  onChange={(e) => setTravelDate(e.target.value)}
                  className="w-full h-11 pl-9 pr-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 tabular-nums focus:bg-white focus:outline-2 focus:outline-sky-600"
                />
              </div>
            </div>

            <div className="lg:col-span-2">
              <label htmlFor="hero-travellers" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Travellers
              </label>
              <div className="relative">
                <Users className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  id="hero-travellers"
                  value={travellers}
                  onChange={(e) => setTravellers(Number(e.target.value))}
                  className="w-full h-11 pl-9 pr-3 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 tabular-nums focus:bg-white focus:outline-2 focus:outline-sky-600"
                >
                  {[1, 2, 3, 4, 5, 6, 8, 10].map((num) => (
                    <option key={num} value={num}>
                      {num} {num === 1 ? 'Traveller' : 'Travellers'}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="lg:col-span-2 sm:col-span-2">
              <button
                type="submit"
                className="w-full h-11 px-5 text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-lg transition-colors whitespace-nowrap"
              >
                Search Trips
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Popular Destinations */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
              Popular Destinations
            </h2>
            <p className="mt-1.5 text-sm sm:text-base text-slate-600">
              Top-booked getaways with verified stays, local transfers, and curated day plans.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => onNavigate('/flights')}
              className="px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
            >
              Domestic Flights &amp; Hotels
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/destinations')}
              className="px-4 py-2 text-sm font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 rounded-lg transition-colors whitespace-nowrap"
            >
              View All Destinations
            </button>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((item) => (
              <div key={item} className="bg-white border border-slate-200 rounded-xl h-96 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {popularDestinations.map((destination) => (
              <DestinationCard
                key={destination.id}
                destination={destination}
                onViewDetails={(slug) => onNavigate(`/destinations/${slug}`)}
                onBookNow={(dest) => onBookDestination(dest, { date: travelDate, travellers })}
              />
            ))}
          </div>
        )}
      </section>

      {/* Featured Travel Packages */}
      <section className="bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18">
          <div className="max-w-2xl mb-10">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
              Featured Holiday Packages
            </h2>
            <p className="mt-1.5 text-sm sm:text-base text-slate-600">
              Complete multi-day packages bundling boutique accommodation, daily meals, and private sightseeing.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {featuredPackages.map((pkg) => (
              <div
                key={pkg.id}
                className="bg-slate-50 border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-52 bg-slate-200 overflow-hidden">
                    <DestinationMedia
                      imageUrl={pkg.imageUrl}
                      alt={pkg.title}
                      title={pkg.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent" />
                    <div className="absolute bottom-4 left-4 right-4 text-white">
                      <p className="text-xs font-medium text-sky-200">
                        {pkg.durationNights} Nights / {pkg.durationDays} Days · {pkg.country}
                      </p>
                      <h3 className="font-display text-lg font-bold leading-snug mt-0.5">{pkg.title}</h3>
                    </div>
                  </div>

                  <div className="p-5">
                    <p className="text-sm text-slate-600 leading-relaxed mb-4">{pkg.shortDescription}</p>
                    <p className="text-xs font-semibold text-slate-700 mb-2">Package Inclusions</p>
                    <ul className="space-y-2">
                      {pkg.inclusions.slice(0, 4).map((inc) => (
                        <li key={inc} className="flex items-start gap-2 text-sm text-slate-700">
                          <CheckCircle2 className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{inc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="px-5 py-4 bg-white border-t border-slate-200 flex items-center justify-between gap-4">
                  <div>
                    <span className="block text-xs text-slate-500">All-inclusive base</span>
                    <span className="font-display text-lg font-bold text-slate-900 tabular-nums">
                      {formatCurrency(pkg.pricePerPerson)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onBookDestination(pkg, { date: travelDate, travellers })}
                    className="px-4 py-2 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg transition-colors whitespace-nowrap"
                  >
                    Book Package
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose TravelMate */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18">
        <div className="max-w-2xl mb-10">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
            Why Travellers Choose TravelMate
          </h2>
          <p className="mt-1.5 text-sm sm:text-base text-slate-600">
            Built for clarity from search to checkout, with zero surprise fees at confirmation.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <ShieldCheck className="w-6 h-6 text-sky-700 mb-4" aria-hidden="true" />
            <h3 className="font-display text-base font-bold text-slate-900">100% Upfront Pricing</h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Every package displays exact per-traveller rates and itemized 5% GST before you confirm.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <Compass className="w-6 h-6 text-sky-700 mb-4" aria-hidden="true" />
            <h3 className="font-display text-base font-bold text-slate-900">Verified Local Partners</h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              4.8+ average guest rating across audited boutique resorts, houseboats, and licensed drivers.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <Calendar className="w-6 h-6 text-sky-700 mb-4" aria-hidden="true" />
            <h3 className="font-display text-base font-bold text-slate-900">Instant Trip Confirmation</h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Receive your booking reference immediately and track itinerary status inside My Trips.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <Headphones className="w-6 h-6 text-sky-700 mb-4" aria-hidden="true" />
            <h3 className="font-display text-base font-bold text-slate-900">17-Hour Daily Concierge</h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Dedicated regional trip coordinators reachable from 06:00 to 23:00 IST throughout your journey.
            </p>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-balance">
                Verified Traveller Stories
              </h2>
              <p className="mt-1.5 text-sm sm:text-base text-slate-300">
                Real experiences from families, couples, and solo explorers who booked with TravelMate.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/book')}
              className="self-start sm:self-auto px-5 py-2.5 text-sm font-semibold text-slate-900 bg-white hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap"
            >
              Start Your Booking
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.slice(0, 3).map((review) => (
              <blockquote
                key={review.id}
                className="bg-slate-800/80 border border-slate-700 rounded-xl p-6 flex flex-col justify-between gap-5"
              >
                <div>
                  <div className="flex items-center gap-1 text-amber-400 mb-3" aria-label={`${review.rating} out of 5 stars`}>
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-amber-400" aria-hidden="true" />
                    ))}
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed">“{review.quote}”</p>
                </div>

                <footer className="pt-4 border-t border-slate-700/80">
                  <div className="font-display text-sm font-bold text-white">{review.authorName}</div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    {review.authorCity} · {review.tripLabel}
                  </div>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
