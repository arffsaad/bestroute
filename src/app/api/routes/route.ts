import { NextRequest, NextResponse } from 'next/server';
import { generateRoutes } from '@/lib/routeEngine';
import { RouteRequest } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const body: RouteRequest = await request.json();

    // Validate input
    if (
      !body.origin?.lat || !body.origin?.lng ||
      !body.destination?.lat || !body.destination?.lng ||
      typeof body.sliderPosition !== 'number'
    ) {
      return NextResponse.json(
        { error: 'Missing required fields: origin, destination, sliderPosition' },
        { status: 400 }
      );
    }

    // Clamp slider position
    const sliderPosition = Math.max(0, Math.min(1, body.sliderPosition));

    const routes = await generateRoutes(
      { name: body.originName || 'Origin', coordinates: body.origin },
      { name: body.destinationName || 'Destination', coordinates: body.destination },
      sliderPosition
    );

    return NextResponse.json({
      routes,
      origin: { name: body.originName, coordinates: body.origin },
      destination: { name: body.destinationName, coordinates: body.destination },
    });
  } catch (error) {
    console.error('Route calculation error:', error);
    return NextResponse.json(
      { error: 'Failed to calculate routes' },
      { status: 500 }
    );
  }
}
