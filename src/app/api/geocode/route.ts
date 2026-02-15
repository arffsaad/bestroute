import { NextRequest, NextResponse } from 'next/server';
import { geocodePlace } from '@/lib/googleMaps';

const GOOGLE_API_KEY = process.env.GOOGLE_MAPS_API_KEY || '';
const hasGoogleKey = GOOGLE_API_KEY && !GOOGLE_API_KEY.startsWith('your_');

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get('q');

  if (!query || query.length < 2) {
    return NextResponse.json({ results: [] });
  }

  // Sanitize input - only allow alphanumeric, spaces, and common punctuation
  const sanitized = query.replace(/[^\w\s,.-]/gi, '').slice(0, 100);

  // If Google Maps key is configured, try it first
  if (hasGoogleKey) {
    try {
      const results = await geocodePlace(sanitized);
      if (results.length > 0) {
        return NextResponse.json({ results });
      }
    } catch {
      // Fall through to fallback
    }
  }

  // Fallback: return well-known Malaysian locations matching the query
  const fallback = getFallbackResults(sanitized.toLowerCase());
  return NextResponse.json({ results: fallback });
}

function getFallbackResults(query: string) {
  const knownPlaces = [
    { name: 'KLCC', coordinates: { lat: 3.1558, lng: 101.7113 } },
    { name: 'Bangsar', coordinates: { lat: 3.1290, lng: 101.6717 } },
    { name: 'Bangsar South', coordinates: { lat: 3.1180, lng: 101.6660 } },
    { name: 'Bukit Bintang', coordinates: { lat: 3.1466, lng: 101.7116 } },
    { name: 'KL Sentral', coordinates: { lat: 3.1343, lng: 101.6865 } },
    { name: 'Mid Valley Megamall', coordinates: { lat: 3.1178, lng: 101.6770 } },
    { name: 'Petaling Jaya', coordinates: { lat: 3.1073, lng: 101.6067 } },
    { name: 'Subang Jaya', coordinates: { lat: 3.0565, lng: 101.5857 } },
    { name: 'Shah Alam', coordinates: { lat: 3.0733, lng: 101.5185 } },
    { name: 'Cheras', coordinates: { lat: 3.1073, lng: 101.7525 } },
    { name: 'Ampang', coordinates: { lat: 3.1500, lng: 101.7667 } },
    { name: 'Kepong', coordinates: { lat: 3.2106, lng: 101.6333 } },
    { name: 'Setapak', coordinates: { lat: 3.1910, lng: 101.7167 } },
    { name: 'Wangsa Maju', coordinates: { lat: 3.2010, lng: 101.6858 } },
    { name: 'Mont Kiara', coordinates: { lat: 3.1710, lng: 101.6510 } },
    { name: 'Damansara', coordinates: { lat: 3.1476, lng: 101.6630 } },
    { name: 'Cyberjaya', coordinates: { lat: 2.9188, lng: 101.6548 } },
    { name: 'LakeFront Homes, Cyberjaya', coordinates: { lat: 2.9215, lng: 101.6505 } },
    { name: 'Putrajaya', coordinates: { lat: 2.9264, lng: 101.6964 } },
    { name: 'Sunway', coordinates: { lat: 3.0700, lng: 101.6074 } },
    { name: 'Pavilion KL', coordinates: { lat: 3.1490, lng: 101.7134 } },
    { name: 'The Mines', coordinates: { lat: 3.0380, lng: 101.7310 } },
    { name: 'IOI City Mall', coordinates: { lat: 2.9701, lng: 101.7145 } },
    { name: 'One Utama', coordinates: { lat: 3.1505, lng: 101.6154 } },
    { name: 'Suria KLCC', coordinates: { lat: 3.1558, lng: 101.7113 } },
    { name: 'TRX', coordinates: { lat: 3.1423, lng: 101.7190 } },
    { name: 'Titiwangsa', coordinates: { lat: 3.1737, lng: 101.6948 } },
    { name: 'Masjid Jamek', coordinates: { lat: 3.1494, lng: 101.6960 } },
    { name: 'Pasar Seni', coordinates: { lat: 3.1425, lng: 101.6952 } },
    { name: 'Kelana Jaya', coordinates: { lat: 3.1127, lng: 101.6365 } },
    { name: 'Dang Wangi', coordinates: { lat: 3.1570, lng: 101.6990 } },
    { name: 'Bukit Jalil', coordinates: { lat: 3.0586, lng: 101.6920 } },
    { name: 'Sri Petaling', coordinates: { lat: 3.0700, lng: 101.6950 } },
    { name: 'Sentul', coordinates: { lat: 3.1815, lng: 101.6975 } },
    { name: 'Gombak', coordinates: { lat: 3.2631, lng: 101.6856 } },
    { name: 'University of Malaya', coordinates: { lat: 3.1209, lng: 101.6538 } },
    { name: 'KLIA', coordinates: { lat: 2.7456, lng: 101.7072 } },
    { name: 'Batu Caves', coordinates: { lat: 3.2372, lng: 101.6841 } },
  ];

  return knownPlaces
    .filter((p) => p.name.toLowerCase().includes(query))
    .slice(0, 5);
}
