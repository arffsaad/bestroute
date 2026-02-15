import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { TripSaving } from '@/lib/types';

/**
 * Extract the user from the Authorization header (Bearer token).
 * The client sends the Supabase access token; we verify it server-side.
 */
async function getUser(request: NextRequest) {
  if (!supabase) return null;

  const authHeader = request.headers.get('Authorization');
  if (!authHeader?.startsWith('Bearer ')) return null;

  const token = authHeader.slice(7);
  const { data: { user }, error } = await supabase.auth.getUser(token);

  if (error || !user) return null;
  return user;
}

export async function POST(request: NextRequest) {
  try {
    const body: TripSaving = await request.json();

    // Validate input
    if (
      !body.origin_name ||
      !body.destination_name ||
      typeof body.selected_route_cost !== 'number' ||
      typeof body.most_expensive_cost !== 'number'
    ) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const user = await getUser(request);

    // Sanitize string inputs
    const sanitizedTrip = {
      user_id: user?.id || null,
      origin_name: body.origin_name.slice(0, 200),
      destination_name: body.destination_name.slice(0, 200),
      origin_lat: Number(body.origin_lat),
      origin_lng: Number(body.origin_lng),
      destination_lat: Number(body.destination_lat),
      destination_lng: Number(body.destination_lng),
      selected_route_cost: Math.max(0, Number(body.selected_route_cost)),
      most_expensive_cost: Math.max(0, Number(body.most_expensive_cost)),
      savings: Math.max(0, Number(body.savings)),
      route_type: body.route_type,
    };

    if (!supabase) {
      return NextResponse.json({
        success: true,
        message: 'Trip recorded (local mode - Supabase not configured)',
        trip: sanitizedTrip,
      });
    }

    if (!user) {
      // Allow saving without auth but return acknowledgment
      return NextResponse.json({
        success: true,
        message: 'Trip recorded (sign in to save to your account)',
        trip: sanitizedTrip,
      });
    }

    const { data, error } = await supabase
      .from('trips')
      .insert(sanitizedTrip)
      .select()
      .single();

    if (error) {
      console.error('Supabase insert error:', error);
      return NextResponse.json(
        { error: 'Failed to save trip' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, trip: data });
  } catch (error) {
    console.error('Save trip error:', error);
    return NextResponse.json(
      { error: 'Failed to save trip' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    if (!supabase) {
      return NextResponse.json({
        totalTrips: 0,
        totalSavings: 0,
        avgSavingsPerTrip: 0,
        trips: [],
      });
    }

    const user = await getUser(request);

    if (!user) {
      return NextResponse.json({
        totalTrips: 0,
        totalSavings: 0,
        avgSavingsPerTrip: 0,
        trips: [],
        message: 'Sign in to view your savings',
      });
    }

    const { data, error } = await supabase
      .from('trips')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(100);

    if (error) {
      console.error('Supabase fetch error:', error);
      return NextResponse.json(
        { error: 'Failed to fetch savings' },
        { status: 500 }
      );
    }

    const trips = data || [];
    const totalSavings = trips.reduce((sum, t) => sum + (t.savings || 0), 0);

    return NextResponse.json({
      totalTrips: trips.length,
      totalSavings: Math.round(totalSavings * 100) / 100,
      avgSavingsPerTrip: trips.length > 0
        ? Math.round((totalSavings / trips.length) * 100) / 100
        : 0,
      trips,
    });
  } catch (error) {
    console.error('Fetch savings error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch savings' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    if (!supabase) {
      return NextResponse.json({ error: 'Not configured' }, { status: 500 });
    }

    const user = await getUser(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const tripId = request.nextUrl.searchParams.get('id');
    if (!tripId) {
      return NextResponse.json({ error: 'Missing trip ID' }, { status: 400 });
    }

    // Validate UUID format to prevent injection
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(tripId)) {
      return NextResponse.json({ error: 'Invalid trip ID' }, { status: 400 });
    }

    const { error } = await supabase
      .from('trips')
      .delete()
      .eq('id', tripId)
      .eq('user_id', user.id);

    if (error) {
      console.error('Supabase delete error:', error);
      return NextResponse.json({ error: 'Failed to delete trip' }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete trip error:', error);
    return NextResponse.json({ error: 'Failed to delete trip' }, { status: 500 });
  }
}
