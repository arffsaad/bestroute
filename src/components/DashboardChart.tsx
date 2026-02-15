'use client';

import { TripSaving } from '@/lib/types';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';

interface DashboardChartProps {
  trips: TripSaving[];
}

export default function DashboardChart({ trips }: DashboardChartProps) {
  if (trips.length === 0) {
    return (
      <div className="bg-surface border border-border rounded-xl p-8 text-center text-muted">
        <p className="text-lg font-medium">No trips yet</p>
        <p className="text-sm mt-1">Start comparing routes to track your savings</p>
      </div>
    );
  }

  // Group trips by date
  const grouped: Record<string, number> = {};
  for (const trip of trips) {
    const date = trip.created_at
      ? new Date(trip.created_at).toLocaleDateString('en-MY', { month: 'short', day: 'numeric' })
      : 'Today';
    grouped[date] = (grouped[date] || 0) + trip.savings;
  }

  const chartData = Object.entries(grouped).map(([date, savings]) => ({
    date,
    savings: Math.round(savings * 100) / 100,
  }));

  return (
    <div className="bg-surface border border-border rounded-xl p-4">
      <h3 className="text-sm font-semibold mb-4">Daily Savings (RM)</h3>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis dataKey="date" fontSize={11} tick={{ fill: 'var(--muted)' }} />
          <YAxis fontSize={11} tick={{ fill: 'var(--muted)' }} />
          <Tooltip
            contentStyle={{
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              fontSize: '12px',
            }}
            formatter={(value) => [`RM ${Number(value).toFixed(2)}`, 'Savings']}
          />
          <Bar dataKey="savings" fill="#10b981" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
