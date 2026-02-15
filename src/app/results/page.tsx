'use client';

import { useSearchParams } from 'next/navigation';
import { useState, useEffect, useCallback, Suspense } from 'react';
import { RouteOption } from '@/lib/types';
import { scoreAndRankRoutes } from '@/lib/scoring';
import PreferenceSlider from '@/components/PreferenceSlider';
import RouteList from '@/components/RouteList';
import MapView from '@/components/MapView';
import { ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';

function ResultsContent() {
  const searchParams = useSearchParams();

  const olat = Number(searchParams.get('olat'));
  const olng = Number(searchParams.get('olng'));
  const dlat = Number(searchParams.get('dlat'));
  const dlng = Number(searchParams.get('dlng'));
  const oname = searchParams.get('oname') || 'Origin';
  const dname = searchParams.get('dname') || 'Destination';

  const [rawRoutes, setRawRoutes] = useState<RouteOption[]>([]);
  const [rankedRoutes, setRankedRoutes] = useState<RouteOption[]>([]);
  const [sliderPosition, setSliderPosition] = useState(0.5);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchRoutes = useCallback(async () => {
    if (!olat || !olng || !dlat || !dlng) {
      setError('Invalid coordinates');
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/routes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          origin: { lat: olat, lng: olng },
          destination: { lat: dlat, lng: dlng },
          originName: oname,
          destinationName: dname,
          sliderPosition: 0.5,
        }),
      });

      if (!res.ok) throw new Error('Failed to fetch routes');

      const data = await res.json();
      setRawRoutes(data.routes);
      setRankedRoutes(data.routes);
    } catch {
      setError('Failed to calculate routes. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [olat, olng, dlat, dlng, oname, dname]);

  useEffect(() => {
    fetchRoutes();
  }, [fetchRoutes]);

  // Re-rank routes when slider changes (client-side, instant)
  useEffect(() => {
    if (rawRoutes.length > 0) {
      setRankedRoutes(scoreAndRankRoutes(rawRoutes, sliderPosition));
    }
  }, [sliderPosition, rawRoutes]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <p className="text-muted text-sm">Calculating routes...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <p className="text-danger font-medium">{error}</p>
        <Link href="/" className="text-primary text-sm hover:underline">
          Back to search
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-6 space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          href="/"
          className="p-2 rounded-lg hover:bg-surface-hover transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-lg font-bold">
            {oname} → {dname}
          </h1>
          <p className="text-xs text-muted">
            {rankedRoutes.length} route options found
          </p>
        </div>
      </div>

      {/* Map */}
      <MapView
        origin={{ lat: olat, lng: olng }}
        destination={{ lat: dlat, lng: dlng }}
        originName={oname}
        destinationName={dname}
      />

      {/* Slider */}
      <PreferenceSlider value={sliderPosition} onChange={setSliderPosition} />

      {/* Routes */}
      <RouteList
        routes={rankedRoutes}
        originName={oname}
        destinationName={dname}
        originLat={olat}
        originLng={olng}
        destLat={dlat}
        destLng={dlng}
      />
    </div>
  );
}

export default function ResultsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      }
    >
      <ResultsContent />
    </Suspense>
  );
}
