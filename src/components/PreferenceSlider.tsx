'use client';

import { getSliderLabel } from '@/lib/scoring';
import { DollarSign, Zap } from 'lucide-react';

interface PreferenceSliderProps {
  value: number;
  onChange: (value: number) => void;
}

export default function PreferenceSlider({ value, onChange }: PreferenceSliderProps) {
  const label = getSliderLabel(value);

  return (
    <div className="bg-surface rounded-xl border border-border p-4">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-medium text-muted uppercase tracking-wide">
          Route Preference
        </span>
        <span className="text-sm font-semibold text-primary">
          {label}
        </span>
      </div>
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1 text-accent">
          <DollarSign className="w-4 h-4" />
          <span className="text-xs font-medium">Cheapest</span>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          value={Math.round(value * 100)}
          onChange={(e) => onChange(Number(e.target.value) / 100)}
          className="flex-1"
        />
        <div className="flex items-center gap-1 text-danger">
          <Zap className="w-4 h-4" />
          <span className="text-xs font-medium">Fastest</span>
        </div>
      </div>
    </div>
  );
}
