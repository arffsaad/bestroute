import { Coordinates, Location, RouteOption, RouteSegment } from './types';
import { findNearestStations, haversineDistance } from '@/data/stations';
import { getEhailEstimates, getAverageEhailPrice, getTransitFare } from './pricing';
import { getDistanceMatrix, getDirections } from './googleMaps';
import { scoreAndRankRoutes } from './scoring';

const WALK_SPEED_KPH = 4.5;

const GOOGLE_API_KEY = process.env.GOOGLE_MAPS_API_KEY || '';
const hasGoogleKey = GOOGLE_API_KEY && !GOOGLE_API_KEY.startsWith('your_');

/**
 * Generate all route options from origin to destination.
 * Uses Google Maps API if available, otherwise falls back to
 * distance-based estimation with local station data.
 */
export async function generateRoutes(
  origin: Location,
  destination: Location,
  sliderPosition: number
): Promise<RouteOption[]> {
  // Skip Google Maps calls if key isn't configured — go straight to fallback
  if (!hasGoogleKey) {
    return generateFallbackRoutes(origin, destination, sliderPosition);
  }

  const routes: RouteOption[] = [];

  try {
    // 1. Direct e-hailing
    const directEhail = await generateDirectEhailRoute(origin, destination);
    if (directEhail) routes.push(directEhail);

    // 2. Pure transit
    const pureTransit = await generatePureTransitRoute(origin, destination);
    if (pureTransit) routes.push(pureTransit);

    // 3. E-hail to transit
    const ehailToTransit = await generateEhailToTransitRoute(origin, destination);
    if (ehailToTransit) routes.push(ehailToTransit);

    // 4. Transit to e-hail
    const transitToEhail = await generateTransitToEhailRoute(origin, destination);
    if (transitToEhail) routes.push(transitToEhail);

    // 5. Mixed (e-hail → transit → e-hail)
    const mixed = await generateMixedRoute(origin, destination);
    if (mixed) routes.push(mixed);
  } catch (error) {
    console.error('Error generating routes:', error);
  }

  // If no API routes worked, use fallback estimates
  if (routes.length === 0) {
    return generateFallbackRoutes(origin, destination, sliderPosition);
  }

  // Calculate savings vs most expensive
  const maxCost = Math.max(...routes.map((r) => r.maxCostRM));
  for (const route of routes) {
    route.savingsVsMax = Math.round((maxCost - route.totalCostRM) * 100) / 100;
    route.maxCostRM = maxCost;
  }

  return scoreAndRankRoutes(routes, sliderPosition);
}

async function generateDirectEhailRoute(
  origin: Location,
  destination: Location
): Promise<RouteOption | null> {
  try {
    const matrix = await getDistanceMatrix(origin.coordinates, destination.coordinates, 'driving');

    const estimates = getEhailEstimates(
      origin.coordinates.lat,
      origin.coordinates.lng,
      destination.coordinates.lat,
      destination.coordinates.lng,
      matrix.distanceKm,
      matrix.durationMins
    );

    const avgPrice = getAverageEhailPrice(matrix.distanceKm, matrix.durationMins);

    const segment: RouteSegment = {
      mode: 'ehail',
      from: origin,
      to: destination,
      distanceKm: matrix.distanceKm,
      durationMins: matrix.durationMins,
      costRM: avgPrice,
      details: `Direct ride (${matrix.distanceKm.toFixed(1)} km)`,
      ehailEstimates: estimates,
    };

    return {
      id: 'direct-ehail',
      type: 'direct_ehail',
      label: 'Direct E-hailing',
      icon: '🚗',
      totalDurationMins: matrix.durationMins,
      totalCostRM: avgPrice,
      maxCostRM: avgPrice,
      segments: [segment],
      savingsVsMax: 0,
      score: 0,
    };
  } catch {
    return null;
  }
}

async function generatePureTransitRoute(
  origin: Location,
  destination: Location
): Promise<RouteOption | null> {
  try {
    const directions = await getDirections(origin.coordinates, destination.coordinates, 'transit');

    let totalCost = 0;
    const segments: RouteSegment[] = [];

    for (const step of directions.steps) {
      if (step.mode === 'transit') {
        const fromName = step.instruction.split(' to ')[0] || 'Station';
        const toName = step.instruction.split(' to ')[1] || 'Station';
        const transitMode = step.transitLine?.includes('MRT') ? 'mrt' as const : 'lrt' as const;
        const fare = getTransitFare(step.distanceKm, transitMode, fromName, toName);
        totalCost += fare;
        segments.push({
          mode: transitMode,
          from: { name: fromName, coordinates: step.startLocation },
          to: { name: toName, coordinates: step.endLocation },
          distanceKm: step.distanceKm,
          durationMins: step.durationMins,
          costRM: fare,
          details: step.instruction,
          transitLine: step.transitLine,
        });
      } else {
        segments.push({
          mode: 'walk',
          from: { name: 'Current location', coordinates: step.startLocation },
          to: { name: step.instruction, coordinates: step.endLocation },
          distanceKm: step.distanceKm,
          durationMins: step.durationMins,
          costRM: 0,
          details: `Walk ${step.distanceKm < 0.1 ? `${Math.round(step.distanceKm * 1000)}m` : `${step.distanceKm.toFixed(1)}km`}`,
        });
      }
    }

    return {
      id: 'pure-transit',
      type: 'pure_transit',
      label: 'Public Transport',
      icon: '🚇',
      totalDurationMins: directions.durationMins,
      totalCostRM: Math.round(totalCost * 100) / 100,
      maxCostRM: totalCost,
      segments,
      savingsVsMax: 0,
      score: 0,
      polyline: directions.polyline,
    };
  } catch {
    return null;
  }
}

async function generateEhailToTransitRoute(
  origin: Location,
  destination: Location
): Promise<RouteOption | null> {
  try {
    // Find nearest station to destination
    const destStations = findNearestStations(
      destination.coordinates.lat,
      destination.coordinates.lng,
      2
    );
    if (destStations.length === 0) return null;

    const nearestStation = destStations[0];

    // Find nearest station to origin (different from dest station)
    const originStations = findNearestStations(
      origin.coordinates.lat,
      origin.coordinates.lng,
      3
    );
    if (originStations.length === 0) return null;

    const originStation = originStations[0];

    // E-hail from origin to origin station
    const ehailMatrix = await getDistanceMatrix(
      origin.coordinates,
      originStation.coordinates,
      'driving'
    );

    const ehailPrice = getAverageEhailPrice(ehailMatrix.distanceKm, ehailMatrix.durationMins);
    const ehailEstimates = getEhailEstimates(
      origin.coordinates.lat,
      origin.coordinates.lng,
      originStation.coordinates.lat,
      originStation.coordinates.lng,
      ehailMatrix.distanceKm,
      ehailMatrix.durationMins
    );

    // Transit from origin station to dest station
    const transitDist = haversineDistance(
      originStation.coordinates.lat,
      originStation.coordinates.lng,
      nearestStation.coordinates.lat,
      nearestStation.coordinates.lng
    );
    const transitFare = getTransitFare(transitDist, originStation.type, originStation.name, nearestStation.name);
    const transitDuration = Math.ceil(transitDist * 3); // ~3 min per km on transit

    // Walk from dest station to destination
    const walkDist = haversineDistance(
      nearestStation.coordinates.lat,
      nearestStation.coordinates.lng,
      destination.coordinates.lat,
      destination.coordinates.lng
    );
    const walkDuration = Math.ceil((walkDist / WALK_SPEED_KPH) * 60);

    const totalCost = ehailPrice + transitFare;
    const totalDuration = ehailMatrix.durationMins + 3 + transitDuration + walkDuration; // +3 for wait

    const segments: RouteSegment[] = [
      {
        mode: 'ehail',
        from: origin,
        to: { name: `${originStation.name} ${originStation.type.toUpperCase()}`, coordinates: originStation.coordinates },
        distanceKm: ehailMatrix.distanceKm,
        durationMins: ehailMatrix.durationMins,
        costRM: ehailPrice,
        details: `Ride to ${originStation.name} station`,
        ehailEstimates: ehailEstimates,
      },
      {
        mode: originStation.type,
        from: { name: `${originStation.name} ${originStation.type.toUpperCase()}`, coordinates: originStation.coordinates },
        to: { name: `${nearestStation.name} ${nearestStation.type.toUpperCase()}`, coordinates: nearestStation.coordinates },
        distanceKm: transitDist,
        durationMins: transitDuration,
        costRM: transitFare,
        details: `${originStation.type.toUpperCase()}: ${originStation.name} → ${nearestStation.name}`,
        transitLine: originStation.line,
      },
      {
        mode: 'walk',
        from: { name: `${nearestStation.name} ${nearestStation.type.toUpperCase()}`, coordinates: nearestStation.coordinates },
        to: destination,
        distanceKm: walkDist,
        durationMins: walkDuration,
        costRM: 0,
        details: `Walk to destination (${walkDist < 0.1 ? `${Math.round(walkDist * 1000)}m` : `${walkDist.toFixed(1)}km`})`,
      },
    ];

    return {
      id: 'ehail-to-transit',
      type: 'ehail_to_transit',
      label: 'E-hail → Public Transport',
      icon: '🚗🚇',
      totalDurationMins: totalDuration,
      totalCostRM: Math.round(totalCost * 100) / 100,
      maxCostRM: totalCost,
      segments,
      savingsVsMax: 0,
      score: 0,
    };
  } catch {
    return null;
  }
}

async function generateTransitToEhailRoute(
  origin: Location,
  destination: Location
): Promise<RouteOption | null> {
  try {
    // Find nearest station to origin
    const originStations = findNearestStations(
      origin.coordinates.lat,
      origin.coordinates.lng,
      2
    );
    if (originStations.length === 0) return null;

    const originStation = originStations[0];

    // Find nearest station to destination
    const destStations = findNearestStations(
      destination.coordinates.lat,
      destination.coordinates.lng,
      3
    );
    if (destStations.length === 0) return null;

    const destStation = destStations[0];

    // Walk from origin to station
    const walkDist = haversineDistance(
      origin.coordinates.lat,
      origin.coordinates.lng,
      originStation.coordinates.lat,
      originStation.coordinates.lng
    );
    const walkDuration = Math.ceil((walkDist / WALK_SPEED_KPH) * 60);

    // Transit from origin station to dest station
    const transitDist = haversineDistance(
      originStation.coordinates.lat,
      originStation.coordinates.lng,
      destStation.coordinates.lat,
      destStation.coordinates.lng
    );
    const transitFare = getTransitFare(transitDist, originStation.type, originStation.name, destStation.name);
    const transitDuration = Math.ceil(transitDist * 3);

    // E-hail from dest station to destination
    const ehailMatrix = await getDistanceMatrix(
      destStation.coordinates,
      destination.coordinates,
      'driving'
    );

    const ehailPrice = getAverageEhailPrice(ehailMatrix.distanceKm, ehailMatrix.durationMins);
    const ehailEstimates = getEhailEstimates(
      destStation.coordinates.lat,
      destStation.coordinates.lng,
      destination.coordinates.lat,
      destination.coordinates.lng,
      ehailMatrix.distanceKm,
      ehailMatrix.durationMins
    );

    const totalCost = transitFare + ehailPrice;
    const totalDuration = walkDuration + 3 + transitDuration + ehailMatrix.durationMins;

    const segments: RouteSegment[] = [
      {
        mode: 'walk',
        from: origin,
        to: { name: `${originStation.name} ${originStation.type.toUpperCase()}`, coordinates: originStation.coordinates },
        distanceKm: walkDist,
        durationMins: walkDuration,
        costRM: 0,
        details: `Walk to ${originStation.name} station (${walkDist < 0.1 ? `${Math.round(walkDist * 1000)}m` : `${walkDist.toFixed(1)}km`})`,
      },
      {
        mode: originStation.type,
        from: { name: `${originStation.name} ${originStation.type.toUpperCase()}`, coordinates: originStation.coordinates },
        to: { name: `${destStation.name} ${destStation.type.toUpperCase()}`, coordinates: destStation.coordinates },
        distanceKm: transitDist,
        durationMins: transitDuration,
        costRM: transitFare,
        details: `${originStation.type.toUpperCase()}: ${originStation.name} → ${destStation.name}`,
        transitLine: originStation.line,
      },
      {
        mode: 'ehail',
        from: { name: `${destStation.name} ${destStation.type.toUpperCase()}`, coordinates: destStation.coordinates },
        to: destination,
        distanceKm: ehailMatrix.distanceKm,
        durationMins: ehailMatrix.durationMins,
        costRM: ehailPrice,
        details: `Ride to destination`,
        ehailEstimates: ehailEstimates,
      },
    ];

    return {
      id: 'transit-to-ehail',
      type: 'transit_to_ehail',
      label: 'Public Transport → E-hail',
      icon: '🚇🚗',
      totalDurationMins: totalDuration,
      totalCostRM: Math.round(totalCost * 100) / 100,
      maxCostRM: totalCost,
      segments,
      savingsVsMax: 0,
      score: 0,
    };
  } catch {
    return null;
  }
}

async function generateMixedRoute(
  origin: Location,
  destination: Location
): Promise<RouteOption | null> {
  try {
    const originStations = findNearestStations(origin.coordinates.lat, origin.coordinates.lng, 3);
    const destStations = findNearestStations(destination.coordinates.lat, destination.coordinates.lng, 3);

    if (originStations.length === 0 || destStations.length === 0) return null;

    const originStation = originStations[0];
    const destStation = destStations[0];

    // If same station, mixed route doesn't make sense
    if (originStation.name === destStation.name) return null;

    // E-hail origin → origin station
    const ehail1Matrix = await getDistanceMatrix(
      origin.coordinates,
      originStation.coordinates,
      'driving'
    );
    const ehail1Price = getAverageEhailPrice(ehail1Matrix.distanceKm, ehail1Matrix.durationMins);
    const ehail1Estimates = getEhailEstimates(
      origin.coordinates.lat, origin.coordinates.lng,
      originStation.coordinates.lat, originStation.coordinates.lng,
      ehail1Matrix.distanceKm, ehail1Matrix.durationMins
    );

    // Transit
    const transitDist = haversineDistance(
      originStation.coordinates.lat, originStation.coordinates.lng,
      destStation.coordinates.lat, destStation.coordinates.lng
    );
    const transitFare = getTransitFare(transitDist, originStation.type, originStation.name, destStation.name);
    const transitDuration = Math.ceil(transitDist * 3);

    // E-hail dest station → destination
    const ehail2Matrix = await getDistanceMatrix(
      destStation.coordinates,
      destination.coordinates,
      'driving'
    );
    const ehail2Price = getAverageEhailPrice(ehail2Matrix.distanceKm, ehail2Matrix.durationMins);
    const ehail2Estimates = getEhailEstimates(
      destStation.coordinates.lat, destStation.coordinates.lng,
      destination.coordinates.lat, destination.coordinates.lng,
      ehail2Matrix.distanceKm, ehail2Matrix.durationMins
    );

    const totalCost = ehail1Price + transitFare + ehail2Price;
    const totalDuration = ehail1Matrix.durationMins + 3 + transitDuration + 3 + ehail2Matrix.durationMins;

    const segments: RouteSegment[] = [
      {
        mode: 'ehail',
        from: origin,
        to: { name: `${originStation.name} ${originStation.type.toUpperCase()}`, coordinates: originStation.coordinates },
        distanceKm: ehail1Matrix.distanceKm,
        durationMins: ehail1Matrix.durationMins,
        costRM: ehail1Price,
        details: `Ride to ${originStation.name} station`,
        ehailEstimates: ehail1Estimates,
      },
      {
        mode: originStation.type,
        from: { name: `${originStation.name} ${originStation.type.toUpperCase()}`, coordinates: originStation.coordinates },
        to: { name: `${destStation.name} ${destStation.type.toUpperCase()}`, coordinates: destStation.coordinates },
        distanceKm: transitDist,
        durationMins: transitDuration,
        costRM: transitFare,
        details: `${originStation.type.toUpperCase()}: ${originStation.name} → ${destStation.name}`,
        transitLine: originStation.line,
      },
      {
        mode: 'ehail',
        from: { name: `${destStation.name} ${destStation.type.toUpperCase()}`, coordinates: destStation.coordinates },
        to: destination,
        distanceKm: ehail2Matrix.distanceKm,
        durationMins: ehail2Matrix.durationMins,
        costRM: ehail2Price,
        details: `Ride to destination`,
        ehailEstimates: ehail2Estimates,
      },
    ];

    return {
      id: 'mixed',
      type: 'mixed',
      label: 'E-hail → Transit → E-hail',
      icon: '🚗🚇🚗',
      totalDurationMins: totalDuration,
      totalCostRM: Math.round(totalCost * 100) / 100,
      maxCostRM: totalCost,
      segments,
      savingsVsMax: 0,
      score: 0,
    };
  } catch {
    return null;
  }
}

/**
 * Generate fallback routes when APIs are unavailable.
 * Uses distance-based estimates from coordinates.
 */
export function generateFallbackRoutes(
  origin: Location,
  destination: Location,
  sliderPosition: number
): RouteOption[] {
  const distance = haversineDistance(
    origin.coordinates.lat, origin.coordinates.lng,
    destination.coordinates.lat, destination.coordinates.lng
  );

  // Estimate driving distance as ~1.4x straight line
  const drivingDistance = distance * 1.4;
  const drivingDuration = Math.ceil(drivingDistance * 3); // ~20 km/h in city

  const ehailEstimates = getEhailEstimates(
    origin.coordinates.lat, origin.coordinates.lng,
    destination.coordinates.lat, destination.coordinates.lng,
    drivingDistance, drivingDuration
  );
  const avgEhailPrice = getAverageEhailPrice(drivingDistance, drivingDuration);

  // Find nearest stations
  const originStations = findNearestStations(origin.coordinates.lat, origin.coordinates.lng, 2);
  const destStations = findNearestStations(destination.coordinates.lat, destination.coordinates.lng, 2);

  const routes: RouteOption[] = [];

  // 1. Direct e-hailing
  routes.push({
    id: 'direct-ehail',
    type: 'direct_ehail',
    label: 'Direct E-hailing',
    icon: '🚗',
    totalDurationMins: drivingDuration,
    totalCostRM: avgEhailPrice,
    maxCostRM: avgEhailPrice,
    segments: [{
      mode: 'ehail',
      from: origin,
      to: destination,
      distanceKm: drivingDistance,
      durationMins: drivingDuration,
      costRM: avgEhailPrice,
      details: `Direct ride (${drivingDistance.toFixed(1)} km)`,
      ehailEstimates: ehailEstimates,
    }],
    savingsVsMax: 0,
    score: 0,
  });

  // 2. Pure transit (if stations exist near both points)
  if (originStations.length > 0 && destStations.length > 0) {
    const oStation = originStations[0];
    const dStation = destStations[0];

    const walkToStation = haversineDistance(
      origin.coordinates.lat, origin.coordinates.lng,
      oStation.coordinates.lat, oStation.coordinates.lng
    );
    const walkFromStation = haversineDistance(
      dStation.coordinates.lat, dStation.coordinates.lng,
      destination.coordinates.lat, destination.coordinates.lng
    );
    const transitDist = haversineDistance(
      oStation.coordinates.lat, oStation.coordinates.lng,
      dStation.coordinates.lat, dStation.coordinates.lng
    );

    const walkTime1 = Math.ceil((walkToStation / WALK_SPEED_KPH) * 60);
    const walkTime2 = Math.ceil((walkFromStation / WALK_SPEED_KPH) * 60);
    const transitTime = Math.ceil(transitDist * 3) + 5; // +5 for waiting
    const transitFare = getTransitFare(transitDist, oStation.type, oStation.name, dStation.name);

    routes.push({
      id: 'pure-transit',
      type: 'pure_transit',
      label: 'Public Transport',
      icon: '🚇',
      totalDurationMins: walkTime1 + transitTime + walkTime2,
      totalCostRM: transitFare,
      maxCostRM: transitFare,
      segments: [
        {
          mode: 'walk',
          from: origin,
          to: { name: `${oStation.name} ${oStation.type.toUpperCase()}`, coordinates: oStation.coordinates },
          distanceKm: walkToStation,
          durationMins: walkTime1,
          costRM: 0,
          details: `Walk to ${oStation.name} station`,
        },
        {
          mode: oStation.type,
          from: { name: `${oStation.name} ${oStation.type.toUpperCase()}`, coordinates: oStation.coordinates },
          to: { name: `${dStation.name} ${dStation.type.toUpperCase()}`, coordinates: dStation.coordinates },
          distanceKm: transitDist,
          durationMins: transitTime,
          costRM: transitFare,
          details: `${oStation.type.toUpperCase()}: ${oStation.name} → ${dStation.name}`,
          transitLine: oStation.line,
        },
        {
          mode: 'walk',
          from: { name: `${dStation.name} ${dStation.type.toUpperCase()}`, coordinates: dStation.coordinates },
          to: destination,
          distanceKm: walkFromStation,
          durationMins: walkTime2,
          costRM: 0,
          details: `Walk to destination`,
        },
      ],
      savingsVsMax: 0,
      score: 0,
    });

    // 3. E-hail → Transit
    const shortEhailDist = walkToStation * 1.4;
    const shortEhailTime = Math.max(3, Math.ceil(shortEhailDist * 3));
    const shortEhailPrice = getAverageEhailPrice(shortEhailDist, shortEhailTime);
    const shortEhailEstimates = getEhailEstimates(
      origin.coordinates.lat, origin.coordinates.lng,
      oStation.coordinates.lat, oStation.coordinates.lng,
      shortEhailDist, shortEhailTime
    );

    routes.push({
      id: 'ehail-to-transit',
      type: 'ehail_to_transit',
      label: 'E-hail → Public Transport',
      icon: '🚗🚇',
      totalDurationMins: shortEhailTime + 3 + transitTime + walkTime2,
      totalCostRM: Math.round((shortEhailPrice + transitFare) * 100) / 100,
      maxCostRM: shortEhailPrice + transitFare,
      segments: [
        {
          mode: 'ehail',
          from: origin,
          to: { name: `${oStation.name} ${oStation.type.toUpperCase()}`, coordinates: oStation.coordinates },
          distanceKm: shortEhailDist,
          durationMins: shortEhailTime,
          costRM: shortEhailPrice,
          details: `Ride to ${oStation.name} station`,
          ehailEstimates: shortEhailEstimates,
        },
        {
          mode: oStation.type,
          from: { name: `${oStation.name} ${oStation.type.toUpperCase()}`, coordinates: oStation.coordinates },
          to: { name: `${dStation.name} ${dStation.type.toUpperCase()}`, coordinates: dStation.coordinates },
          distanceKm: transitDist,
          durationMins: transitTime,
          costRM: transitFare,
          details: `${oStation.type.toUpperCase()}: ${oStation.name} → ${dStation.name}`,
          transitLine: oStation.line,
        },
        {
          mode: 'walk',
          from: { name: `${dStation.name} ${dStation.type.toUpperCase()}`, coordinates: dStation.coordinates },
          to: destination,
          distanceKm: walkFromStation,
          durationMins: walkTime2,
          costRM: 0,
          details: `Walk to destination`,
        },
      ],
      savingsVsMax: 0,
      score: 0,
    });

    // 4. Transit → E-hail
    const endEhailDist = walkFromStation * 1.4;
    const endEhailTime = Math.max(3, Math.ceil(endEhailDist * 3));
    const endEhailPrice = getAverageEhailPrice(endEhailDist, endEhailTime);
    const endEhailEstimates = getEhailEstimates(
      dStation.coordinates.lat, dStation.coordinates.lng,
      destination.coordinates.lat, destination.coordinates.lng,
      endEhailDist, endEhailTime
    );

    routes.push({
      id: 'transit-to-ehail',
      type: 'transit_to_ehail',
      label: 'Public Transport → E-hail',
      icon: '🚇🚗',
      totalDurationMins: walkTime1 + transitTime + 3 + endEhailTime,
      totalCostRM: Math.round((transitFare + endEhailPrice) * 100) / 100,
      maxCostRM: transitFare + endEhailPrice,
      segments: [
        {
          mode: 'walk',
          from: origin,
          to: { name: `${oStation.name} ${oStation.type.toUpperCase()}`, coordinates: oStation.coordinates },
          distanceKm: walkToStation,
          durationMins: walkTime1,
          costRM: 0,
          details: `Walk to ${oStation.name} station`,
        },
        {
          mode: oStation.type,
          from: { name: `${oStation.name} ${oStation.type.toUpperCase()}`, coordinates: oStation.coordinates },
          to: { name: `${dStation.name} ${dStation.type.toUpperCase()}`, coordinates: dStation.coordinates },
          distanceKm: transitDist,
          durationMins: transitTime,
          costRM: transitFare,
          details: `${oStation.type.toUpperCase()}: ${oStation.name} → ${dStation.name}`,
          transitLine: oStation.line,
        },
        {
          mode: 'ehail',
          from: { name: `${dStation.name} ${dStation.type.toUpperCase()}`, coordinates: dStation.coordinates },
          to: destination,
          distanceKm: endEhailDist,
          durationMins: endEhailTime,
          costRM: endEhailPrice,
          details: `Ride to destination`,
          ehailEstimates: endEhailEstimates,
        },
      ],
      savingsVsMax: 0,
      score: 0,
    });
  }

  // Calculate savings vs most expensive
  const maxCost = Math.max(...routes.map((r) => r.totalCostRM));
  for (const route of routes) {
    route.savingsVsMax = Math.round((maxCost - route.totalCostRM) * 100) / 100;
    route.maxCostRM = maxCost;
  }

  return scoreAndRankRoutes(routes, sliderPosition);
}
