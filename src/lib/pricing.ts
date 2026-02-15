import { EhailEstimate, EhailProvider } from './types';
import { lookupFare } from '@/data/fareMatrix';

interface PricingConfig {
  provider: EhailProvider;
  displayName: string;
  baseFare: number;
  perKm: number;
  perMinute: number;
  minFare: number;
  surgeEstimate: number;
}

const PRICING_CONFIGS: PricingConfig[] = [
  {
    provider: 'grab',
    displayName: 'Grab',
    baseFare: 4.0,
    perKm: 1.0,
    perMinute: 0.3,
    minFare: 5.0,
    surgeEstimate: 1.0,
  },
  {
    provider: 'indrive',
    displayName: 'InDrive',
    baseFare: 3.0,
    perKm: 0.85,
    perMinute: 0.2,
    minFare: 4.0,
    surgeEstimate: 1.0,
  },
  {
    provider: 'mycar',
    displayName: 'MyCar',
    baseFare: 3.5,
    perKm: 0.90,
    perMinute: 0.25,
    minFare: 4.5,
    surgeEstimate: 1.0,
  },
];

/**
 * Estimate surge multiplier based on time of day.
 * Returns a multiplier between 1.0 and 2.0.
 */
function estimateSurge(): number {
  const hour = new Date().getHours();

  // Peak hours: 7-9 AM, 5-8 PM
  if ((hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 20)) {
    return 1.3;
  }
  // Late night: 11 PM - 5 AM
  if (hour >= 23 || hour <= 5) {
    return 1.5;
  }
  // Normal hours
  return 1.0;
}

/**
 * Calculate estimated fare for a single e-hailing provider.
 */
function calculateFare(
  config: PricingConfig,
  distanceKm: number,
  durationMins: number,
  surgeMultiplier: number
): { min: number; max: number } {
  const baseCost = config.baseFare + config.perKm * distanceKm + config.perMinute * durationMins;
  const surgedCost = baseCost * surgeMultiplier;

  const fare = Math.max(surgedCost, config.minFare);

  // Add variance for realistic pricing range
  const min = Math.round(fare * 0.9 * 100) / 100;
  const max = Math.round(fare * 1.15 * 100) / 100;

  return { min, max };
}

/**
 * Get price estimates from all e-hailing providers.
 */
export function getEhailEstimates(
  originLat: number,
  originLng: number,
  destLat: number,
  destLng: number,
  distanceKm: number,
  durationMins: number
): EhailEstimate[] {
  const surge = estimateSurge();

  return PRICING_CONFIGS.map((config) => {
    const { min, max } = calculateFare(config, distanceKm, durationMins, surge);

    // InDrive is a bidding system - show wider range
    const adjustedMin = config.provider === 'indrive' ? Math.round(min * 0.85 * 100) / 100 : min;
    const adjustedMax = config.provider === 'indrive' ? Math.round(max * 1.05 * 100) / 100 : max;

    return {
      provider: config.provider,
      displayName: config.displayName,
      minPrice: adjustedMin,
      maxPrice: adjustedMax,
      deepLink: generateDeepLink(config.provider, destLat, destLng),
      fallbackUrl: generateFallbackUrl(config.provider),
      surgeMultiplier: surge,
    };
  });
}

/**
 * Get the average price across all providers for route scoring.
 */
export function getAverageEhailPrice(distanceKm: number, durationMins: number): number {
  const surge = estimateSurge();
  let total = 0;

  for (const config of PRICING_CONFIGS) {
    const { min, max } = calculateFare(config, distanceKm, durationMins, surge);
    total += (min + max) / 2;
  }

  return Math.round((total / PRICING_CONFIGS.length) * 100) / 100;
}

function generateDeepLink(provider: EhailProvider, destLat: number, destLng: number): string {
  switch (provider) {
    case 'grab': {
      const encodedDp = encodeURIComponent(`grab://open?screenType=BOOKING`);
      return `https://grab.onelink.me/2695613898?pid=inappsharing&c=6-C2CSHARE&is_retargeting=true&af_dp=${encodedDp}&destination=${destLat},${destLng}`;
    }
    case 'indrive':
      return `indriver://set_destination?lat=${destLat}&lon=${destLng}`;
    case 'mycar':
      return `mycar://ride?dlat=${destLat}&dlng=${destLng}`;
    default:
      return '#';
  }
}

function generateFallbackUrl(provider: EhailProvider): string {
  switch (provider) {
    case 'grab':
      return 'https://www.grab.com/my/';
    case 'indrive':
      return 'https://indrive.com/en/home/';
    case 'mycar':
      return 'https://mycar.com.my/';
    default:
      return '#';
  }
}

/**
 * Get transit fare using actual station-to-station fare matrix.
 * Falls back to distance-based zone pricing if stations are not in the matrix.
 */
export function getTransitFare(
  distanceKm: number,
  mode: 'lrt' | 'mrt' | 'bus',
  fromStationName?: string,
  toStationName?: string
): number {
  if (mode === 'bus') {
    return 1.0;
  }

  // Try station-to-station fare lookup first
  if (fromStationName && toStationName) {
    const fare = lookupFare(fromStationName, toStationName);
    if (fare !== null) {
      return fare;
    }
  }

  // Fallback: LRT/MRT zone-based pricing (RapidKL token fares)
  if (distanceKm <= 3) return 1.20;
  if (distanceKm <= 7) return 1.60;
  if (distanceKm <= 12) return 2.10;
  if (distanceKm <= 18) return 2.50;
  if (distanceKm <= 25) return 3.10;
  if (distanceKm <= 30) return 3.80;
  if (distanceKm <= 38) return 4.80;
  if (distanceKm <= 45) return 5.60;
  return 6.40;
}

export interface PassSuggestion {
  type: 'daily' | 'monthly';
  name: string;
  price: number;
  description: string;
}

/**
 * Get RapidKL pass suggestions based on the transit cost of a single trip.
 * - Daily Pass (RM5): suggested when return trip (2× one-way) exceeds RM10
 * - Monthly Pass (RM50): always suggested for daily commuters
 */
export function getRapidKLPassSuggestions(transitCostRM: number): PassSuggestion[] {
  const suggestions: PassSuggestion[] = [];
  const returnTripCost = transitCostRM * 2;

  if (returnTripCost > 10) {
    suggestions.push({
      type: 'daily',
      name: 'RapidKL Daily Pass',
      price: 5,
      description: `Return trip fare: RM ${returnTripCost.toFixed(2)} (2× RM ${transitCostRM.toFixed(2)}) — save with a Daily Pass at RM 5 for unlimited rides today.`,
    });
  }

  suggestions.push({
    type: 'monthly',
    name: 'My50 Monthly Pass',
    price: 50,
    description: `Commuting this route daily? A return costs RM ${returnTripCost.toFixed(2)}/day — subscribe to My50 at RM 50/month for unlimited rides and save RM ${Math.max(0, returnTripCost * 20 - 50).toFixed(0)}/month.`,
  });

  return suggestions;
}
