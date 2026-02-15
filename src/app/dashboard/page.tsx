'use client';

import { useState, useEffect, useCallback } from 'react';
import { TripSaving, SavingsSummary } from '@/lib/types';
import DashboardChart from '@/components/DashboardChart';
import {
  TrendingDown,
  MapPin,
  DollarSign,
  Loader2,
  ArrowRight,
  LogIn,
  Calendar,
  Trash2,
} from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/lib/AuthContext';
import AuthModal from '@/components/AuthModal';

export default function DashboardPage() {
  const { user, session, loading: authLoading } = useAuth();
  const [data, setData] = useState<SavingsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAuthModal, setShowAuthModal] = useState(false);

  const fetchSavings = useCallback(async () => {
    if (!session?.access_token) {
      setData({ totalTrips: 0, totalSavings: 0, avgSavingsPerTrip: 0, trips: [] });
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/savings', {
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });
      const json = await res.json();
      setData(json);
    } catch {
      setData({ totalTrips: 0, totalSavings: 0, avgSavingsPerTrip: 0, trips: [] });
    } finally {
      setLoading(false);
    }
  }, [session?.access_token]);

  useEffect(() => {
    if (!authLoading) {
      fetchSavings();
    }
  }, [authLoading, fetchSavings]);

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // Not signed in - prompt to sign in
  if (!user) {
    return (
      <>
        <div className="max-w-md mx-auto px-4 py-16 text-center">
          <div className="bg-primary/10 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <TrendingDown className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-2xl font-bold mb-2">Track Your Savings</h1>
          <p className="text-muted mb-6">
            Sign in to save your trips and track how much you&apos;re saving on your daily commute.
          </p>
          <button
            onClick={() => setShowAuthModal(true)}
            className="inline-flex items-center gap-2 bg-primary hover:bg-primary-dark text-white px-6 py-3 rounded-xl text-sm font-semibold transition-colors"
          >
            <LogIn className="w-4 h-4" />
            Sign In to Get Started
          </button>
          <p className="text-xs text-muted mt-4">
            Your trip data stays private and secure
          </p>
        </div>
        <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
      </>
    );
  }

  const summary = data || { totalTrips: 0, totalSavings: 0, avgSavingsPerTrip: 0, trips: [] };

  return (
    <div className="max-w-lg mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Your Savings</h1>
        <p className="text-sm text-muted mt-0.5">
          Welcome back, {user.email?.split('@')[0]}
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-surface border border-border rounded-xl p-4 text-center">
          <div className="bg-primary/10 w-8 h-8 rounded-lg flex items-center justify-center mx-auto mb-2">
            <MapPin className="w-4 h-4 text-primary" />
          </div>
          <p className="text-2xl font-bold">{summary.totalTrips}</p>
          <p className="text-xs text-muted">Trips</p>
        </div>
        <div className="bg-surface border border-border rounded-xl p-4 text-center">
          <div className="bg-accent/10 w-8 h-8 rounded-lg flex items-center justify-center mx-auto mb-2">
            <TrendingDown className="w-4 h-4 text-accent" />
          </div>
          <p className="text-2xl font-bold text-accent">
            RM {summary.totalSavings.toFixed(0)}
          </p>
          <p className="text-xs text-muted">Total Saved</p>
        </div>
        <div className="bg-surface border border-border rounded-xl p-4 text-center">
          <div className="bg-warning/10 w-8 h-8 rounded-lg flex items-center justify-center mx-auto mb-2">
            <DollarSign className="w-4 h-4 text-warning" />
          </div>
          <p className="text-2xl font-bold">
            RM {summary.avgSavingsPerTrip.toFixed(0)}
          </p>
          <p className="text-xs text-muted">Avg/Trip</p>
        </div>
      </div>

      {/* Projection */}
      {summary.avgSavingsPerTrip > 0 && (
        <div className="bg-accent/10 border border-accent/30 rounded-xl p-4">
          <p className="text-sm font-semibold text-accent-dark">
            Monthly projection (20 work days): RM {(summary.avgSavingsPerTrip * 20).toFixed(0)}
          </p>
          <p className="text-xs text-muted mt-1">
            Annual projection: RM {(summary.avgSavingsPerTrip * 240).toFixed(0)} saved
          </p>
        </div>
      )}

      {/* Chart */}
      <DashboardChart trips={summary.trips} />

      {/* Trip history */}
      <div>
        <h2 className="text-sm font-semibold text-muted uppercase tracking-wide mb-3">
          Recent Trips
        </h2>
        {summary.trips.length === 0 ? (
          <div className="text-center py-8 bg-surface border border-border rounded-xl">
            <Calendar className="w-10 h-10 text-muted mx-auto mb-3" />
            <p className="text-muted text-sm mb-4">No trips recorded yet</p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-dark transition-colors"
            >
              Find a route <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="space-y-2">
            {summary.trips.slice(0, 30).map((trip: TripSaving, i: number) => (
              <TripRow key={trip.id || i} trip={trip} onDelete={fetchSavings} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function TripRow({ trip, onDelete }: { trip: TripSaving; onDelete: () => void }) {
  const { session } = useAuth();
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!trip.id || !session?.access_token) return;
    setDeleting(true);

    try {
      await fetch(`/api/savings?id=${trip.id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });
      onDelete();
    } catch {
      setDeleting(false);
    }
  };

  const dateStr = trip.created_at
    ? new Date(trip.created_at).toLocaleDateString('en-MY', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '';

  return (
    <div className="bg-surface border border-border rounded-lg p-3 flex items-center justify-between group">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium truncate">
          {trip.origin_name} → {trip.destination_name}
        </p>
        <p className="text-xs text-muted">
          RM {trip.selected_route_cost.toFixed(2)} • {trip.route_type.replace(/_/g, ' ')}
          {dateStr && ` • ${dateStr}`}
        </p>
      </div>
      <div className="flex items-center gap-2 ml-2">
        {trip.savings > 0 && (
          <span className="text-xs font-semibold text-accent bg-accent/10 px-2 py-1 rounded-full shrink-0">
            -RM {trip.savings.toFixed(0)}
          </span>
        )}
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="p-1.5 rounded-lg text-muted hover:text-danger hover:bg-danger/10 opacity-0 group-hover:opacity-100 transition-all"
          title="Delete trip"
        >
          {deleting ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Trash2 className="w-3.5 h-3.5" />
          )}
        </button>
      </div>
    </div>
  );
}
