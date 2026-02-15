import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

function isValidUrl(str: string): boolean {
  try {
    const url = new URL(str);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export const supabase =
  isValidUrl(supabaseUrl) && supabaseAnonKey && !supabaseAnonKey.startsWith('your_')
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;

/**
 * SQL to run in Supabase SQL Editor:
 *
 * -- Create trips table with user_id
 * CREATE TABLE IF NOT EXISTS trips (
 *   id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
 *   user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
 *   origin_name TEXT NOT NULL,
 *   destination_name TEXT NOT NULL,
 *   origin_lat DOUBLE PRECISION NOT NULL,
 *   origin_lng DOUBLE PRECISION NOT NULL,
 *   destination_lat DOUBLE PRECISION NOT NULL,
 *   destination_lng DOUBLE PRECISION NOT NULL,
 *   selected_route_cost DOUBLE PRECISION NOT NULL,
 *   most_expensive_cost DOUBLE PRECISION NOT NULL,
 *   savings DOUBLE PRECISION NOT NULL,
 *   route_type TEXT NOT NULL,
 *   created_at TIMESTAMPTZ DEFAULT NOW()
 * );
 *
 * -- Enable RLS
 * ALTER TABLE trips ENABLE ROW LEVEL SECURITY;
 *
 * -- Users can only read their own trips
 * CREATE POLICY "Users read own trips"
 *   ON trips FOR SELECT
 *   USING (auth.uid() = user_id);
 *
 * -- Users can only insert their own trips
 * CREATE POLICY "Users insert own trips"
 *   ON trips FOR INSERT
 *   WITH CHECK (auth.uid() = user_id);
 *
 * -- Users can delete their own trips
 * CREATE POLICY "Users delete own trips"
 *   ON trips FOR DELETE
 *   USING (auth.uid() = user_id);
 */
