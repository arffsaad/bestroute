'use client';

import { RouteOption, TripSaving } from '@/lib/types';
import RouteCard from './RouteCard';
import SavingsCallout from './SavingsCallout';
import { useState } from 'react';
import { Check, Loader2, LogIn } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';

interface RouteListProps {
  routes: RouteOption[];
  originName: string;
  destinationName: string;
  originLat: number;
  originLng: number;
  destLat: number;
  destLng: number;
}

export default function RouteList({
  routes,
  originName,
  destinationName,
  originLat,
  originLng,
  destLat,
  destLng,
}: RouteListProps) {
  const { user, session } = useAuth();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  if (routes.length === 0) {
    return (
      <div className="text-center py-12 text-muted">
        <p className="text-lg font-medium">No routes found</p>
        <p className="text-sm mt-1">Try a different origin or destination</p>
      </div>
    );
  }

  const maxCost = Math.max(...routes.map((r) => r.totalCostRM));
  const selectedRoute = selectedIndex !== null ? routes[selectedIndex] : null;

  const handleSelectRoute = async (index: number) => {
    setSelectedIndex(index);
    setSaved(false);

    const route = routes[index];

    // Save trip to backend
    setSaving(true);
    try {
      const tripData: TripSaving = {
        origin_name: originName,
        destination_name: destinationName,
        origin_lat: originLat,
        origin_lng: originLng,
        destination_lat: destLat,
        destination_lng: destLng,
        selected_route_cost: route.totalCostRM,
        most_expensive_cost: maxCost,
        savings: maxCost - route.totalCostRM,
        route_type: route.type,
      };

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };

      // Include auth token if user is signed in
      if (session?.access_token) {
        headers['Authorization'] = `Bearer ${session.access_token}`;
      }

      await fetch('/api/savings', {
        method: 'POST',
        headers,
        body: JSON.stringify(tripData),
      });

      setSaved(true);
    } catch {
      // Silent failure - savings tracking is non-critical
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-3">
      {selectedRoute && (
        <SavingsCallout selectedCost={selectedRoute.totalCostRM} maxCost={maxCost} />
      )}

      {routes.map((route, i) => (
        <RouteCard
          key={route.id}
          route={route}
          index={i}
          isSelected={selectedIndex === i}
          onSelect={() => handleSelectRoute(i)}
        />
      ))}

      {selectedRoute && (
        <div className="flex items-center justify-center gap-2 py-2 text-sm text-muted">
          {saving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Saving trip...
            </>
          ) : saved ? (
            <>
              <Check className="w-4 h-4 text-accent" />
              {user
                ? 'Trip saved to your dashboard'
                : (
                  <span className="flex items-center gap-1">
                    <LogIn className="w-3.5 h-3.5" />
                    Sign in to save trips to your dashboard
                  </span>
                )
              }
            </>
          ) : null}
        </div>
      )}
    </div>
  );
}
