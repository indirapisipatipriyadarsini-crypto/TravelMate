import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Globe, Search, SlidersHorizontal, X } from 'lucide-react';
import { apiFetch } from '../lib/api.ts';
import { formatCurrency } from '../lib/format.ts';
import type { Destination } from '../types/travel.ts';
import { DestinationCard } from '../components/DestinationCard.tsx';

interface DestinationsPageProps {
  initialSearch?: string;
  initialCategory?: string;
  onNavigate: (path: string) => void;
  onBookDestination: (destination: Destination) => void;
}

const CATEGORIES = [
  'All',
  'Beach',
  'Mountain',
  'Heritage',
  'Island',
  'City & Culture',
  'Wildlife',
  'Backwaters',
  'International',
];

const PAGE_SIZE = 24;

export function DestinationsPage({
  initialSearch = '',
  initialCategory = 'All',
  onNavigate,
  onBookDestination,
}: DestinationsPageProps) {
  const [search, setSearch] = useState(initialSearch);
  const [scope, setScope] = useState<'all' | 'domestic' | 'international'>('all');
  const [category, setCategory] = useState(initialCategory || 'All');
  const [country, setCountry] = useState('All');
  const [countries, setCountries] = useState<string[]>([]);
  const [sort, setSort] = useState('popular');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setSearch(initialSearch);
    setPage(1);
  }, [initialSearch]);

  useEffect(() => {
    setCategory(initialCategory || 'All');
    setPage(1);
  }, [initialCategory]);

  useEffect(() => {
    apiFetch<{ countries: string[] }>('/api/countries')
      .then((data) => setCountries(data.countries))
      .catch(() => {
        // Countries dropdown degrades gracefully if unavailable
      });
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    if (scope !== 'all') params.set('scope', scope);
    if (category && category !== 'All') params.set('category', category);
    if (country && country !== 'All') params.set('country', country);
    if (sort) params.set('sort', sort);
    if (maxPrice) params.set('maxPrice', maxPrice);

    apiFetch<{ destinations: Destination[] }>(`/api/destinations?${params.toString()}`)
      .then((data) => {
        if (active) {
          setDestinations(data.destinations);
          setPage(1);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Could not load destinations.');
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
  }, [search, scope, category, country, sort, maxPrice]);

  const resetFilters = () => {
    setSearch('');
    setScope('all');
    setCategory('All');
    setCountry('All');
    setSort('popular');
    setMaxPrice('');
    setPage(1);
  };

  const totalPages = Math.max(1, Math.ceil(destinations.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const visibleDestinations = destinations.slice(startIndex, startIndex + PAGE_SIZE);

  const goToPage = (nextPage: number) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="max-w-3xl mb-8">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight text-balance">
          Explore Destinations Across All {countries.length || 195} Countries
        </h1>
        <p className="mt-2 text-base text-slate-600">
          Search any country, region, or holiday style worldwide with transparent per-person package rates.
        </p>
      </div>

      {/* Search & Filter Controls */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 mb-8 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-center">
          <div className="md:col-span-4 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search country, city, or package..."
              aria-label="Search destinations or countries"
              className="w-full h-11 pl-10 pr-3 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:outline-2 focus:outline-sky-600"
            />
          </div>

          <div className="md:col-span-3 relative">
            <Globe className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={scope === 'domestic' ? 'India' : country}
              disabled={scope === 'domestic'}
              onChange={(e) => setCountry(e.target.value)}
              aria-label="Filter by country"
              className="w-full h-11 pl-9 pr-3 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:outline-2 focus:outline-sky-600 disabled:opacity-70"
            >
              <option value="All">All {countries.length || 195} Countries</option>
              {countries.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              aria-label="Maximum budget per person"
              className="w-full h-11 px-3 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:outline-2 focus:outline-sky-600"
            >
              <option value="">Any Budget</option>
              <option value="35000">Up to {formatCurrency(35000)}</option>
              <option value="75000">Up to {formatCurrency(75000)}</option>
              <option value="125000">Up to {formatCurrency(125000)}</option>
              <option value="175000">Up to {formatCurrency(175000)}</option>
            </select>
          </div>

          <div className="md:col-span-2 flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort destinations"
              className="w-full h-11 px-3 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:outline-2 focus:outline-sky-600"
            >
              <option value="popular">Recommended</option>
              <option value="country_asc">Country: A to Z</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>

          <div className="md:col-span-1 flex justify-end">
            {(search || scope !== 'all' || category !== 'All' || country !== 'All' || maxPrice || sort !== 'popular') && (
              <button
                type="button"
                onClick={resetFilters}
                className="h-11 px-3 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg inline-flex items-center gap-1 transition-colors whitespace-nowrap"
              >
                <X className="w-3.5 h-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Scope & Category Segmented Buttons */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {[
              { id: 'all' as const, label: 'All Worldwide' },
              { id: 'domestic' as const, label: 'India Domestic' },
              { id: 'international' as const, label: 'International' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setScope(item.id);
                  if (item.id === 'domestic') setCountry('All');
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  scope === item.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    active ? 'bg-sky-700 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Results Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6 text-sm text-slate-600">
        <span className="tabular-nums">
          {loading
            ? 'Searching destinations...'
            : destinations.length === 0
              ? '0 destinations found'
              : `Showing ${startIndex + 1}–${Math.min(startIndex + PAGE_SIZE, destinations.length)} of ${destinations.length} destinations`}
        </span>
        {!loading && totalPages > 1 && (
          <span className="text-xs font-medium text-slate-500 tabular-nums">
            Page {safePage} of {totalPages}
          </span>
        )}
      </div>

      {error && (
        <div className="mb-6 p-4 bg-rose-50 border border-rose-200 rounded-xl text-sm text-rose-800">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <div key={idx} className="bg-white border border-slate-200 rounded-xl h-96 animate-pulse" />
          ))}
        </div>
      ) : destinations.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <h2 className="font-display text-lg font-bold text-slate-900">No matching destinations found</h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Try clearing your country or budget filter to explore all 195 countries.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 px-5 py-2.5 text-sm font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg transition-colors"
          >
            Show All Countries
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleDestinations.map((destination) => (
              <DestinationCard
                key={destination.id}
                destination={destination}
                onViewDetails={(slug) => onNavigate(`/destinations/${slug}`)}
                onBookNow={onBookDestination}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <nav
              aria-label="Destinations Pagination"
              className="mt-10 flex flex-wrap items-center justify-center gap-2"
            >
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => goToPage(safePage - 1)}
                className="h-10 px-3.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-40 inline-flex items-center gap-1"
              >
                <ChevronLeft className="w-4 h-4" />
                Prev
              </button>

              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => goToPage(pageNum)}
                  className={`h-10 min-w-10 px-3 text-xs font-semibold rounded-lg tabular-nums transition-colors ${
                    pageNum === safePage
                      ? 'bg-sky-700 text-white'
                      : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {pageNum}
                </button>
              ))}

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => goToPage(safePage + 1)}
                className="h-10 px-3.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-40 inline-flex items-center gap-1"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
