interface FooterProps {
  onNavigate: (path: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const handleLink = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <a
              href="/"
              onClick={(e) => handleLink(e, '/')}
              className="font-display text-xl font-bold text-white tracking-tight inline-block"
            >
              TravelMate
            </a>
            <p className="mt-3 text-sm text-slate-400 max-w-md leading-relaxed">
              Curated domestic and international holiday packages with transparent pricing, verified boutique stays, and instant booking confirmation.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-3">Explore</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a href="/destinations" onClick={(e) => handleLink(e, '/destinations')} className="hover:text-white transition-colors">
                  All Destinations
                </a>
              </li>
              <li>
                <a href="/flights" onClick={(e) => handleLink(e, '/flights')} className="hover:text-white transition-colors">
                  Flights &amp; Ticket Fares
                </a>
              </li>
              <li>
                <a href="/book" onClick={(e) => handleLink(e, '/book')} className="hover:text-white transition-colors">
                  Book a Trip
                </a>
              </li>
              <li>
                <a href="/my-trips" onClick={(e) => handleLink(e, '/my-trips')} className="hover:text-white transition-colors">
                  My Trips
                </a>
              </li>
              <li>
                <a href="/admin" onClick={(e) => handleLink(e, '/admin')} className="hover:text-white transition-colors">
                  Operations Portal
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-3">Traveller Support</h3>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>Concierge: +91 80 4568 2900</li>
              <li>Email: concierge@travelmate.in</li>
              <li>Hours: Daily, 06:00 – 23:00 IST</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} TravelMate Holidays Pvt. Ltd. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <a href="/destinations" onClick={(e) => handleLink(e, '/destinations')} className="hover:text-white transition-colors">
              Package Terms
            </a>
            <a href="/my-trips" onClick={(e) => handleLink(e, '/my-trips')} className="hover:text-white transition-colors">
              Booking Privacy
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
