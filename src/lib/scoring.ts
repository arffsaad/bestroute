import { RouteOption } from './types';

/**
 * Score and rank route options based on slider position.
 *
 * @param routes - Array of route options to score
 * @param sliderPosition - 0 (cheapest) to 1 (fastest)
 * @returns Routes sorted by score (lower = better match)
 */
export function scoreAndRankRoutes(routes: RouteOption[], sliderPosition: number): RouteOption[] {
  if (routes.length === 0) return [];

  // Normalize values to 0-1 range for fair comparison
  const maxCost = Math.max(...routes.map((r) => r.totalCostRM));
  const minCost = Math.min(...routes.map((r) => r.totalCostRM));
  const maxTime = Math.max(...routes.map((r) => r.totalDurationMins));
  const minTime = Math.min(...routes.map((r) => r.totalDurationMins));

  const costRange = maxCost - minCost || 1;
  const timeRange = maxTime - minTime || 1;

  const scored = routes.map((route) => {
    // Normalize to 0-1 (0 = best, 1 = worst)
    const normalizedCost = (route.totalCostRM - minCost) / costRange;
    const normalizedTime = (route.totalDurationMins - minTime) / timeRange;

    // Weight based on slider position
    // sliderPosition = 0 → all weight on cost (cheapest)
    // sliderPosition = 1 → all weight on time (fastest)
    const costWeight = 1 - sliderPosition;
    const timeWeight = sliderPosition;

    const score = costWeight * normalizedCost + timeWeight * normalizedTime;

    return {
      ...route,
      score: Math.round(score * 1000) / 1000,
    };
  });

  return scored.sort((a, b) => a.score - b.score);
}

/**
 * Get a label for the slider position.
 */
export function getSliderLabel(position: number): string {
  if (position <= 0.25) return 'Cheapest';
  if (position <= 0.45) return 'Budget-Friendly';
  if (position <= 0.55) return 'Balanced';
  if (position <= 0.75) return 'Time-Saving';
  return 'Fastest';
}

/**
 * Get a color for the route based on its position in the ranked list.
 */
export function getRouteColor(index: number): string {
  const colors = ['#10B981', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6'];
  return colors[index % colors.length];
}
