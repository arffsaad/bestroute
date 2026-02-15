import { Coordinates } from './types';

const API_KEY = process.env.GOOGLE_MAPS_API_KEY || '';

interface DistanceMatrixResult {
  distanceKm: number;
  durationMins: number;
}

interface DirectionsResult {
  distanceKm: number;
  durationMins: number;
  polyline: string;
  steps: DirectionStep[];
}

interface DirectionStep {
  mode: string;
  instruction: string;
  distanceKm: number;
  durationMins: number;
  transitLine?: string;
  startLocation: Coordinates;
  endLocation: Coordinates;
}

/**
 * Get driving distance and duration between two points.
 * Uses server-side Google Maps Distance Matrix API.
 */
export async function getDistanceMatrix(
  origin: Coordinates,
  destination: Coordinates,
  mode: 'driving' | 'transit' | 'walking' = 'driving'
): Promise<DistanceMatrixResult> {
  const url = new URL('https://maps.googleapis.com/maps/api/distancematrix/json');
  url.searchParams.set('origins', `${origin.lat},${origin.lng}`);
  url.searchParams.set('destinations', `${destination.lat},${destination.lng}`);
  url.searchParams.set('mode', mode);
  url.searchParams.set('key', API_KEY);

  const response = await fetch(url.toString());

  if (!response.ok) {
    throw new Error(`Google Maps API error: ${response.status}`);
  }

  const data = await response.json();

  if (data.status !== 'OK' || !data.rows?.[0]?.elements?.[0]) {
    throw new Error(`Distance matrix failed: ${data.status}`);
  }

  const element = data.rows[0].elements[0];

  if (element.status !== 'OK') {
    throw new Error(`Route not found: ${element.status}`);
  }

  return {
    distanceKm: element.distance.value / 1000,
    durationMins: Math.ceil(element.duration.value / 60),
  };
}

/**
 * Get directions with step-by-step transit info.
 */
export async function getDirections(
  origin: Coordinates,
  destination: Coordinates,
  mode: 'driving' | 'transit' | 'walking' = 'driving'
): Promise<DirectionsResult> {
  const url = new URL('https://maps.googleapis.com/maps/api/directions/json');
  url.searchParams.set('origin', `${origin.lat},${origin.lng}`);
  url.searchParams.set('destination', `${destination.lat},${destination.lng}`);
  url.searchParams.set('mode', mode);
  url.searchParams.set('key', API_KEY);

  if (mode === 'transit') {
    url.searchParams.set('transit_mode', 'rail|bus');
  }

  const response = await fetch(url.toString());

  if (!response.ok) {
    throw new Error(`Google Maps Directions API error: ${response.status}`);
  }

  const data = await response.json();

  if (data.status !== 'OK' || !data.routes?.[0]) {
    throw new Error(`Directions not found: ${data.status}`);
  }

  const route = data.routes[0];
  const leg = route.legs[0];

  const steps: DirectionStep[] = leg.steps.map((step: Record<string, unknown>) => {
    const travelMode = step.travel_mode as string;
    const transitDetails = step.transit_details as Record<string, unknown> | undefined;
    const distance = step.distance as { value: number };
    const duration = step.duration as { value: number };
    const startLoc = step.start_location as Coordinates;
    const endLoc = step.end_location as Coordinates;
    const htmlInstructions = step.html_instructions as string;

    return {
      mode: travelMode?.toLowerCase() || 'walking',
      instruction: htmlInstructions?.replace(/<[^>]*>/g, '') || '',
      distanceKm: distance ? distance.value / 1000 : 0,
      durationMins: duration ? Math.ceil(duration.value / 60) : 0,
      transitLine: transitDetails
        ? (transitDetails.line as Record<string, unknown>)?.short_name as string || (transitDetails.line as Record<string, unknown>)?.name as string
        : undefined,
      startLocation: { lat: startLoc?.lat || 0, lng: startLoc?.lng || 0 },
      endLocation: { lat: endLoc?.lat || 0, lng: endLoc?.lng || 0 },
    };
  });

  return {
    distanceKm: leg.distance.value / 1000,
    durationMins: Math.ceil(leg.duration.value / 60),
    polyline: route.overview_polyline?.points || '',
    steps,
  };
}

/**
 * Geocode a place name to coordinates (server-side).
 */
export async function geocodePlace(query: string): Promise<{ name: string; coordinates: Coordinates }[]> {
  const url = new URL('https://maps.googleapis.com/maps/api/place/textsearch/json');
  url.searchParams.set('query', `${query} Malaysia`);
  url.searchParams.set('key', API_KEY);
  url.searchParams.set('region', 'my');

  const response = await fetch(url.toString());

  if (!response.ok) {
    throw new Error(`Google Places API error: ${response.status}`);
  }

  const data = await response.json();

  if (!data.results?.length) {
    return [];
  }

  return data.results.slice(0, 5).map((result: Record<string, unknown>) => ({
    name: result.name as string || result.formatted_address as string,
    coordinates: {
      lat: (result.geometry as Record<string, Record<string, number>>).location.lat,
      lng: (result.geometry as Record<string, Record<string, number>>).location.lng,
    },
  }));
}
