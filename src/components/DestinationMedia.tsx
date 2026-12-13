import { useState } from 'react';
import { Compass } from 'lucide-react';

interface DestinationMediaProps {
  imageUrl: string;
  alt: string;
  title: string;
  className?: string;
}

const FALLBACK_BY_LEGACY_SVG: Record<string, string> = {
  'svg:ladakh': '/src/assets/images/dest_kashmir_lake_1797182602180.jpg',
  'svg:mountain': '/src/assets/images/photo_alpine_europe_1797183515844.jpg',
  'svg:andaman': '/src/assets/images/photo_tropical_coast_1797183515484.jpg',
  'svg:island': '/src/assets/images/photo_mediterranean_island_1797183516160.jpg',
  'svg:dubai': '/src/assets/images/photo_world_metropolis_1797183516407.jpg',
  'svg:beach': '/src/assets/images/photo_tropical_coast_1797183515484.jpg',
  'svg:heritage': '/src/assets/images/photo_ancient_heritage_1797183515380.jpg',
  'svg:city': '/src/assets/images/photo_world_metropolis_1797183516407.jpg',
  'svg:wildlife': '/src/assets/images/photo_savanna_wildlife_1797183516437.jpg',
};

export function DestinationMedia({
  imageUrl,
  alt,
  title,
  className = 'w-full h-full object-cover',
}: DestinationMediaProps) {
  const [failed, setFailed] = useState(false);

  const resolvedSrc = imageUrl.startsWith('svg:')
    ? FALLBACK_BY_LEGACY_SVG[imageUrl] || '/src/assets/images/photo_world_metropolis_1797183516407.jpg'
    : imageUrl;

  if (failed || !resolvedSrc) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-sky-900 via-slate-800 to-sky-700 flex flex-col items-center justify-center p-6 text-white text-center">
        <Compass className="w-8 h-8 text-sky-200 mb-2" aria-hidden="true" />
        <span className="font-display font-semibold text-sm tracking-tight">{title}</span>
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
