'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { MapPin, ArrowRightLeft, Navigation, Loader2 } from 'lucide-react';
import { Coordinates } from '@/lib/types';

interface PlaceResult {
  name: string;
  coordinates: Coordinates;
}

export default function SearchBox() {
  const router = useRouter();
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [originCoords, setOriginCoords] = useState<Coordinates | null>(null);
  const [destCoords, setDestCoords] = useState<Coordinates | null>(null);
  const [originSuggestions, setOriginSuggestions] = useState<PlaceResult[]>([]);
  const [destSuggestions, setDestSuggestions] = useState<PlaceResult[]>([]);
  const [showOriginDropdown, setShowOriginDropdown] = useState(false);
  const [showDestDropdown, setShowDestDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const originRef = useRef<HTMLDivElement>(null);
  const destRef = useRef<HTMLDivElement>(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (originRef.current && !originRef.current.contains(event.target as Node)) {
        setShowOriginDropdown(false);
      }
      if (destRef.current && !destRef.current.contains(event.target as Node)) {
        setShowDestDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchSuggestions = useCallback(async (query: string): Promise<PlaceResult[]> => {
    if (query.length < 2) return [];
    try {
      const res = await fetch(`/api/geocode?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      return data.results || [];
    } catch {
      return [];
    }
  }, []);

  const handleOriginChange = (value: string) => {
    setOrigin(value);
    setOriginCoords(null);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      const results = await fetchSuggestions(value);
      setOriginSuggestions(results);
      setShowOriginDropdown(results.length > 0);
    }, 300);
  };

  const handleDestChange = (value: string) => {
    setDestination(value);
    setDestCoords(null);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      const results = await fetchSuggestions(value);
      setDestSuggestions(results);
      setShowDestDropdown(results.length > 0);
    }, 300);
  };

  const selectOrigin = (place: PlaceResult) => {
    setOrigin(place.name);
    setOriginCoords(place.coordinates);
    setShowOriginDropdown(false);
  };

  const selectDest = (place: PlaceResult) => {
    setDestination(place.name);
    setDestCoords(place.coordinates);
    setShowDestDropdown(false);
  };

  const swapLocations = () => {
    setOrigin(destination);
    setDestination(origin);
    setOriginCoords(destCoords);
    setDestCoords(originCoords);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!originCoords || !destCoords) return;

    setLoading(true);

    const params = new URLSearchParams({
      olat: originCoords.lat.toString(),
      olng: originCoords.lng.toString(),
      dlat: destCoords.lat.toString(),
      dlng: destCoords.lng.toString(),
      oname: origin,
      dname: destination,
    });

    router.push(`/results?${params.toString()}`);
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-lg mx-auto">
      <div className="bg-surface rounded-2xl shadow-lg border border-border p-6 space-y-4">
        {/* Origin */}
        <div ref={originRef} className="relative">
          <label className="text-xs font-medium text-muted uppercase tracking-wide mb-1 block">
            From
          </label>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-accent" />
            <input
              type="text"
              value={origin}
              onChange={(e) => handleOriginChange(e.target.value)}
              onFocus={() => originSuggestions.length > 0 && setShowOriginDropdown(true)}
              placeholder="Where are you now?"
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-background border border-border text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              autoComplete="off"
            />
          </div>
          {showOriginDropdown && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-surface border border-border rounded-xl shadow-lg z-20 overflow-hidden">
              {originSuggestions.map((place, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => selectOrigin(place)}
                  className="w-full text-left px-4 py-2.5 hover:bg-surface-hover flex items-center gap-2 text-sm"
                >
                  <Navigation className="w-3.5 h-3.5 text-muted" />
                  {place.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Swap button */}
        <div className="flex justify-center">
          <button
            type="button"
            onClick={swapLocations}
            className="p-2 rounded-full bg-surface-hover hover:bg-border transition-colors"
            aria-label="Swap origin and destination"
          >
            <ArrowRightLeft className="w-4 h-4 text-muted rotate-90" />
          </button>
        </div>

        {/* Destination */}
        <div ref={destRef} className="relative">
          <label className="text-xs font-medium text-muted uppercase tracking-wide mb-1 block">
            To
          </label>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-danger" />
            <input
              type="text"
              value={destination}
              onChange={(e) => handleDestChange(e.target.value)}
              onFocus={() => destSuggestions.length > 0 && setShowDestDropdown(true)}
              placeholder="Where are you going?"
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-background border border-border text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              autoComplete="off"
            />
          </div>
          {showDestDropdown && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-surface border border-border rounded-xl shadow-lg z-20 overflow-hidden">
              {destSuggestions.map((place, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => selectDest(place)}
                  className="w-full text-left px-4 py-2.5 hover:bg-surface-hover flex items-center gap-2 text-sm"
                >
                  <Navigation className="w-3.5 h-3.5 text-muted" />
                  {place.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={!originCoords || !destCoords || loading}
          className="w-full py-3.5 bg-primary hover:bg-primary-dark text-white font-semibold rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Finding routes...
            </>
          ) : (
            'Find Best Routes'
          )}
        </button>
      </div>
    </form>
  );
}
