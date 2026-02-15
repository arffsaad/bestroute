'use client';

import { useEffect, useRef, useState } from 'react';
import { Coordinates } from '@/lib/types';
import { MapPin } from 'lucide-react';

interface MapViewProps {
  origin: Coordinates;
  destination: Coordinates;
  originName: string;
  destinationName: string;
}

export default function MapView({ origin, destination, originName, destinationName }: MapViewProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const [mapError, setMapError] = useState(false);

  useEffect(() => {
    if (!mapContainer.current || mapRef.current) return;

    const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
    if (!token || token === 'your_mapbox_token_here') {
      setMapError(true);
      return;
    }

    let map: mapboxgl.Map | null = null;

    async function initMap() {
      try {
        const mapboxgl = (await import('mapbox-gl')).default;

        mapboxgl.accessToken = token!;

        map = new mapboxgl.Map({
          container: mapContainer.current!,
          style: 'mapbox://styles/mapbox/streets-v12',
          center: [
            (origin.lng + destination.lng) / 2,
            (origin.lat + destination.lat) / 2,
          ],
          zoom: 12,
        });

        mapRef.current = map;

        map.on('load', () => {
          // Origin marker
          const originEl = document.createElement('div');
          originEl.className = 'w-4 h-4 bg-green-500 rounded-full border-2 border-white shadow-lg';
          new mapboxgl.Marker({ element: originEl })
            .setLngLat([origin.lng, origin.lat])
            .setPopup(new mapboxgl.Popup().setText(originName))
            .addTo(map!);

          // Destination marker
          const destEl = document.createElement('div');
          destEl.className = 'w-4 h-4 bg-red-500 rounded-full border-2 border-white shadow-lg';
          new mapboxgl.Marker({ element: destEl })
            .setLngLat([destination.lng, destination.lat])
            .setPopup(new mapboxgl.Popup().setText(destinationName))
            .addTo(map!);

          // Fit bounds
          const bounds = new mapboxgl.LngLatBounds();
          bounds.extend([origin.lng, origin.lat]);
          bounds.extend([destination.lng, destination.lat]);
          map!.fitBounds(bounds, { padding: 60 });

          // Add a simple line between points
          map!.addSource('route-line', {
            type: 'geojson',
            data: {
              type: 'Feature',
              properties: {},
              geometry: {
                type: 'LineString',
                coordinates: [
                  [origin.lng, origin.lat],
                  [destination.lng, destination.lat],
                ],
              },
            },
          });

          map!.addLayer({
            id: 'route-line',
            type: 'line',
            source: 'route-line',
            layout: {
              'line-join': 'round',
              'line-cap': 'round',
            },
            paint: {
              'line-color': '#2563eb',
              'line-width': 3,
              'line-dasharray': [2, 2],
            },
          });
        });
      } catch {
        setMapError(true);
      }
    }

    initMap();

    return () => {
      if (map) {
        map.remove();
        mapRef.current = null;
      }
    };
  }, [origin, destination, originName, destinationName]);

  if (mapError) {
    // Fallback: show a simple visual with coordinates
    return (
      <div className="bg-surface border border-border rounded-xl p-6 flex flex-col items-center justify-center h-48 text-center">
        <MapPin className="w-8 h-8 text-primary mb-2" />
        <p className="text-sm font-medium">{originName} → {destinationName}</p>
        <p className="text-xs text-muted mt-1">
          Map unavailable - configure MAPBOX_TOKEN to enable
        </p>
      </div>
    );
  }

  return (
    <div
      ref={mapContainer}
      className="w-full h-48 md:h-64 rounded-xl border border-border overflow-hidden"
    />
  );
}
