'use client';

import { TrendingDown } from 'lucide-react';

interface SavingsCalloutProps {
  selectedCost: number;
  maxCost: number;
}

export default function SavingsCallout({ selectedCost, maxCost }: SavingsCalloutProps) {
  const savings = maxCost - selectedCost;

  if (savings <= 0) return null;

  return (
    <div className="bg-accent/10 border border-accent/30 rounded-xl p-4 flex items-center gap-3">
      <div className="bg-accent/20 rounded-full p-2">
        <TrendingDown className="w-5 h-5 text-accent-dark" />
      </div>
      <div>
        <p className="text-sm font-semibold text-accent-dark">
          You save RM {savings.toFixed(2)}
        </p>
        <p className="text-xs text-muted">
          RM {selectedCost.toFixed(2)} vs RM {maxCost.toFixed(2)} most expensive option
        </p>
      </div>
    </div>
  );
}
