'use client';

import { RouteOption, RouteSegment } from '@/lib/types';
import { getRouteColor } from '@/lib/scoring';
import { getRapidKLPassSuggestions, PassSuggestion } from '@/lib/pricing';
import EhailButton from './EhailButton';
import {
  Clock,
  DollarSign,
  ChevronDown,
  ChevronUp,
  Footprints,
  Train,
  Car,
  Bus,
  Ticket,
  CalendarDays,
} from 'lucide-react';
import { useState } from 'react';

interface RouteCardProps {
  route: RouteOption;
  index: number;
  isSelected: boolean;
  onSelect: () => void;
}

function getSegmentIcon(mode: string) {
  switch (mode) {
    case 'walk':
      return <Footprints className="w-3.5 h-3.5" />;
    case 'lrt':
    case 'mrt':
      return <Train className="w-3.5 h-3.5" />;
    case 'bus':
      return <Bus className="w-3.5 h-3.5" />;
    case 'ehail':
      return <Car className="w-3.5 h-3.5" />;
    default:
      return <Footprints className="w-3.5 h-3.5" />;
  }
}

function getModeBadgeColor(mode: string) {
  switch (mode) {
    case 'walk':
      return 'bg-gray-100 text-gray-700';
    case 'lrt':
      return 'bg-red-100 text-red-700';
    case 'mrt':
      return 'bg-green-100 text-green-700';
    case 'bus':
      return 'bg-blue-100 text-blue-700';
    case 'ehail':
      return 'bg-purple-100 text-purple-700';
    default:
      return 'bg-gray-100 text-gray-700';
  }
}

function SegmentDetail({ segment }: { segment: RouteSegment }) {
  return (
    <div className="flex items-start gap-3 py-2">
      <div className={`p-1.5 rounded-lg ${getModeBadgeColor(segment.mode)}`}>
        {getSegmentIcon(segment.mode)}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium truncate">{segment.details}</p>
          <div className="flex items-center gap-2 text-xs text-muted ml-2 shrink-0">
            <span>{segment.durationMins} min</span>
            {segment.costRM > 0 && (
              <span className="font-semibold text-foreground">
                RM {segment.costRM.toFixed(2)}
              </span>
            )}
          </div>
        </div>
        {segment.transitLine && (
          <p className="text-xs text-muted mt-0.5">{segment.transitLine} Line</p>
        )}
        {segment.ehailEstimates && segment.ehailEstimates.length > 0 && (
          <div className="mt-2 space-y-1.5">
            {segment.ehailEstimates.map((est) => (
              <EhailButton key={est.provider} estimate={est} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function getTransitCost(route: RouteOption): number {
  return route.segments
    .filter((seg) => seg.mode === 'lrt' || seg.mode === 'mrt' || seg.mode === 'bus')
    .reduce((sum, seg) => sum + seg.costRM, 0);
}

function PassSuggestionCard({ suggestion }: { suggestion: PassSuggestion }) {
  const isDaily = suggestion.type === 'daily';
  return (
    <div className={`flex items-start gap-3 p-3 rounded-lg ${isDaily ? 'bg-amber-50 border border-amber-200' : 'bg-blue-50 border border-blue-200'}`}>
      <div className={`p-1.5 rounded-lg shrink-0 ${isDaily ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}`}>
        {isDaily ? <Ticket className="w-4 h-4" /> : <CalendarDays className="w-4 h-4" />}
      </div>
      <div className="min-w-0">
        <p className={`text-sm font-semibold ${isDaily ? 'text-amber-800' : 'text-blue-800'}`}>
          {suggestion.name} — RM {suggestion.price}
        </p>
        <p className="text-xs text-muted mt-0.5">{suggestion.description}</p>
      </div>
    </div>
  );
}

export default function RouteCard({ route, index, isSelected, onSelect }: RouteCardProps) {
  const [expanded, setExpanded] = useState(false);
  const accentColor = getRouteColor(index);

  const bestTag = index === 0 ? 'BEST MATCH' : null;
  const transitCost = getTransitCost(route);
  const passSuggestions = transitCost > 0 ? getRapidKLPassSuggestions(transitCost) : [];

  return (
    <div
      className={`route-card bg-surface rounded-xl border-2 overflow-hidden cursor-pointer ${
        isSelected ? 'border-primary shadow-lg' : 'border-border'
      }`}
      onClick={onSelect}
    >
      {/* Header */}
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: accentColor }}
            />
            <h3 className="font-semibold text-sm">{route.label}</h3>
            <span className="text-lg">{route.icon}</span>
          </div>
          {bestTag && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary/10 text-primary uppercase">
              {bestTag}
            </span>
          )}
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1 text-sm">
            <Clock className="w-3.5 h-3.5 text-muted" />
            <span className="font-medium">{route.totalDurationMins} min</span>
          </div>
          <div className="flex items-center gap-1 text-sm">
            <DollarSign className="w-3.5 h-3.5 text-muted" />
            <span className="font-semibold">RM {route.totalCostRM.toFixed(2)}</span>
          </div>
          {route.savingsVsMax > 0 && (
            <span className="text-xs font-semibold text-accent bg-accent/10 px-2 py-0.5 rounded-full">
              Save RM {route.savingsVsMax.toFixed(0)}
            </span>
          )}
        </div>

        {/* Segment summary bar */}
        <div className="flex items-center gap-1 mt-3">
          {route.segments.map((seg, i) => (
            <div key={i} className="flex items-center gap-1">
              {i > 0 && <span className="text-muted text-xs">→</span>}
              <span className={`inline-flex items-center gap-1 text-[11px] px-1.5 py-0.5 rounded ${getModeBadgeColor(seg.mode)}`}>
                {getSegmentIcon(seg.mode)}
                {seg.mode === 'walk' ? `${seg.durationMins}m` : seg.mode.toUpperCase()}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Expand/Collapse */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          setExpanded(!expanded);
        }}
        className="w-full px-4 py-2 border-t border-border bg-surface-hover/50 flex items-center justify-center gap-1 text-xs text-muted hover:text-foreground transition-colors"
      >
        {expanded ? (
          <>
            Hide details <ChevronUp className="w-3.5 h-3.5" />
          </>
        ) : (
          <>
            View details <ChevronDown className="w-3.5 h-3.5" />
          </>
        )}
      </button>

      {/* Expanded details */}
      {expanded && (
        <div className="px-4 pb-4 border-t border-border">
          <div className="divide-y divide-border/50">
            {route.segments.map((seg, i) => (
              <SegmentDetail key={i} segment={seg} />
            ))}
          </div>

          {passSuggestions.length > 0 && (
            <div className="mt-3 space-y-2">
              {passSuggestions.map((s) => (
                <PassSuggestionCard key={s.type} suggestion={s} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
