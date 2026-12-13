import { Star } from 'lucide-react';
import { formatCurrency } from '../lib/format.ts';
import type { Destination } from '../types/travel.ts';
import { DestinationMedia } from './DestinationMedia.tsx';

interface DestinationCardProps {
  destination: Destination;
  onViewDetails: (slug: string) => void;
  onBookNow: (destination: Destination) => void;
}

export function DestinationCard({ destination, onViewDetails, onBookNow }: DestinationCardProps) {
  return (
    <article className="group bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col transition-transform duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md">
      <button
        type="button"
        onClick={() => onViewDetails(destination.slug)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100 text-left focus-visible:outline-2 focus-visible:outline-sky-600"
      >
        <DestinationMedia
          imageUrl={destination.imageUrl}
          alt={`${destination.title} in ${destination.location}`}
          title={destination.title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </button>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          {/* Unboxed metadata row with typographic separators */}
          <div className="flex items-center flex-wrap gap-x-2 gap-y-1 text-xs font-medium text-slate-500">
            <span>{destination.category}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {destination.durationNights}N / {destination.durationDays}D
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 text-slate-700 tabular-nums">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
              {destination.rating.toFixed(1)}
            </span>
          </div>

          <h3 className="font-display text-lg font-bold text-slate-900 leading-snug">
            <a
              href={`/destinations/${destination.slug}`}
              onClick={(e) => {
                e.preventDefault();
                onViewDetails(destination.slug);
              }}
              className="hover:text-sky-700 transition-colors"
            >
              {destination.title}
            </a>
          </h3>

          <p className="text-xs font-medium text-slate-500">
            {destination.location}, {destination.country}
          </p>

          <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed pt-0.5">
            {destination.shortDescription}
          </p>
        </div>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
          <div>
            <span className="block text-xs text-slate-500">Per person</span>
            <span className="font-display text-lg font-bold text-slate-900 tabular-nums">
              {formatCurrency(destination.pricePerPerson)}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onViewDetails(destination.slug)}
              className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
            >
              Details
            </button>
            <button
              type="button"
              onClick={() => onBookNow(destination)}
              className="px-4 py-2 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg transition-colors whitespace-nowrap"
            >
              Book Now
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
