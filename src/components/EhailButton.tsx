'use client';

import { EhailEstimate } from '@/lib/types';
import { openEhailApp, getProviderColor } from '@/lib/deepLinks';
import { ExternalLink } from 'lucide-react';

interface EhailButtonProps {
  estimate: EhailEstimate;
}

export default function EhailButton({ estimate }: EhailButtonProps) {
  const color = getProviderColor(estimate.provider);

  const handleClick = () => {
    openEhailApp(estimate.provider, estimate.deepLink, estimate.fallbackUrl);
  };

  const priceText = estimate.minPrice === estimate.maxPrice
    ? `RM ${estimate.minPrice.toFixed(0)}`
    : `RM ${estimate.minPrice.toFixed(0)}-${estimate.maxPrice.toFixed(0)}`;

  return (
    <button
      onClick={handleClick}
      className="flex items-center justify-between w-full px-3 py-2 rounded-lg border border-border hover:bg-surface-hover transition-colors text-sm"
    >
      <div className="flex items-center gap-2">
        <div
          className="w-2.5 h-2.5 rounded-full"
          style={{ backgroundColor: color }}
        />
        <span className="font-medium">{estimate.displayName}</span>
        <span className="text-muted">~{priceText} (est.)</span>
      </div>
      <div className="flex items-center gap-1 text-primary text-xs font-medium">
        Open <ExternalLink className="w-3 h-3" />
      </div>
    </button>
  );
}
