export interface Coordinates {
  lat: number;
  lng: number;
}

export interface Location {
  name: string;
  coordinates: Coordinates;
}

export type EhailProvider = 'grab' | 'indrive' | 'mycar';

export interface EhailEstimate {
  provider: EhailProvider;
  displayName: string;
  minPrice: number;
  maxPrice: number;
  deepLink: string;
  fallbackUrl: string;
  surgeMultiplier: number;
}

export type SegmentMode = 'walk' | 'lrt' | 'mrt' | 'bus' | 'ehail';

export interface RouteSegment {
  mode: SegmentMode;
  from: Location;
  to: Location;
  distanceKm: number;
  durationMins: number;
  costRM: number;
  details?: string;
  ehailEstimates?: EhailEstimate[];
  transitLine?: string;
}

export type RouteType = 'direct_ehail' | 'pure_transit' | 'ehail_to_transit' | 'transit_to_ehail' | 'mixed';

export interface RouteOption {
  id: string;
  type: RouteType;
  label: string;
  icon: string;
  totalDurationMins: number;
  totalCostRM: number;
  maxCostRM: number;
  segments: RouteSegment[];
  savingsVsMax: number;
  score: number;
  polyline?: string;
}

export interface TripSaving {
  id?: string;
  origin_name: string;
  destination_name: string;
  origin_lat: number;
  origin_lng: number;
  destination_lat: number;
  destination_lng: number;
  selected_route_cost: number;
  most_expensive_cost: number;
  savings: number;
  route_type: RouteType;
  created_at?: string;
}

export interface RouteRequest {
  origin: Coordinates;
  destination: Coordinates;
  originName: string;
  destinationName: string;
  sliderPosition: number; // 0 (cheapest) to 1 (fastest)
}

export interface RouteResponse {
  routes: RouteOption[];
  origin: Location;
  destination: Location;
}

export interface TransitStation {
  name: string;
  line: string;
  type: 'lrt' | 'mrt' | 'bus';
  coordinates: Coordinates;
}

export interface SavingsSummary {
  totalTrips: number;
  totalSavings: number;
  avgSavingsPerTrip: number;
  trips: TripSaving[];
}
