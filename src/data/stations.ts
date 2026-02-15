import { TransitStation } from '@/lib/types';

export const TRANSIT_STATIONS: TransitStation[] = [
  // ===== Kelana Jaya Line (KJL) - LRT =====
  { name: 'Gombak', line: 'Kelana Jaya', type: 'lrt', coordinates: { lat: 3.2631, lng: 101.6856 } },
  { name: 'Taman Melati', line: 'Kelana Jaya', type: 'lrt', coordinates: { lat: 3.2248, lng: 101.6851 } },
  { name: 'Wangsa Maju', line: 'Kelana Jaya', type: 'lrt', coordinates: { lat: 3.2010, lng: 101.6858 } },
  { name: 'Sri Rampai', line: 'Kelana Jaya', type: 'lrt', coordinates: { lat: 3.1940, lng: 101.6870 } },
  { name: 'Setiawangsa', line: 'Kelana Jaya', type: 'lrt', coordinates: { lat: 3.1820, lng: 101.7270 } },
  { name: 'Jelatek', line: 'Kelana Jaya', type: 'lrt', coordinates: { lat: 3.1720, lng: 101.7290 } },
  { name: "Dato' Keramat", line: 'Kelana Jaya', type: 'lrt', coordinates: { lat: 3.1680, lng: 101.7280 } },
  { name: 'Damai', line: 'Kelana Jaya', type: 'lrt', coordinates: { lat: 3.1635, lng: 101.7255 } },
  { name: 'Ampang Park', line: 'Kelana Jaya', type: 'lrt', coordinates: { lat: 3.1574, lng: 101.7199 } },
  { name: 'KLCC', line: 'Kelana Jaya', type: 'lrt', coordinates: { lat: 3.1558, lng: 101.7113 } },
  { name: 'Kampung Baru', line: 'Kelana Jaya', type: 'lrt', coordinates: { lat: 3.1623, lng: 101.7014 } },
  { name: 'Dang Wangi', line: 'Kelana Jaya', type: 'lrt', coordinates: { lat: 3.1570, lng: 101.6990 } },
  { name: 'Masjid Jamek', line: 'Kelana Jaya', type: 'lrt', coordinates: { lat: 3.1494, lng: 101.6960 } },
  { name: 'Pasar Seni', line: 'Kelana Jaya', type: 'lrt', coordinates: { lat: 3.1425, lng: 101.6952 } },
  { name: 'KL Sentral', line: 'Kelana Jaya', type: 'lrt', coordinates: { lat: 3.1343, lng: 101.6865 } },
  { name: 'Bangsar', line: 'Kelana Jaya', type: 'lrt', coordinates: { lat: 3.1279, lng: 101.6797 } },
  { name: 'Abdullah Hukum', line: 'Kelana Jaya', type: 'lrt', coordinates: { lat: 3.1191, lng: 101.6732 } },
  { name: 'Kerinchi', line: 'Kelana Jaya', type: 'lrt', coordinates: { lat: 3.1109, lng: 101.6654 } },
  { name: 'Universiti', line: 'Kelana Jaya', type: 'lrt', coordinates: { lat: 3.1132, lng: 101.6611 } },
  { name: 'Taman Jaya', line: 'Kelana Jaya', type: 'lrt', coordinates: { lat: 3.1040, lng: 101.6520 } },
  { name: 'Asia Jaya', line: 'Kelana Jaya', type: 'lrt', coordinates: { lat: 3.1060, lng: 101.6450 } },
  { name: 'Taman Paramount', line: 'Kelana Jaya', type: 'lrt', coordinates: { lat: 3.1060, lng: 101.6380 } },
  { name: 'Taman Bahagia', line: 'Kelana Jaya', type: 'lrt', coordinates: { lat: 3.1070, lng: 101.6310 } },
  { name: 'Kelana Jaya', line: 'Kelana Jaya', type: 'lrt', coordinates: { lat: 3.1127, lng: 101.6365 } },
  { name: 'Lembah Subang', line: 'Kelana Jaya', type: 'lrt', coordinates: { lat: 3.1120, lng: 101.6210 } },
  { name: 'Ara Damansara', line: 'Kelana Jaya', type: 'lrt', coordinates: { lat: 3.1100, lng: 101.6130 } },
  { name: 'Glenmarie', line: 'Kelana Jaya', type: 'lrt', coordinates: { lat: 3.1080, lng: 101.6030 } },
  { name: 'Subang Jaya', line: 'Kelana Jaya', type: 'lrt', coordinates: { lat: 3.0840, lng: 101.5870 } },
  { name: 'SS 15', line: 'Kelana Jaya', type: 'lrt', coordinates: { lat: 3.0780, lng: 101.5870 } },
  { name: 'SS 18', line: 'Kelana Jaya', type: 'lrt', coordinates: { lat: 3.0720, lng: 101.5870 } },
  { name: 'USJ 7', line: 'Kelana Jaya', type: 'lrt', coordinates: { lat: 3.0590, lng: 101.5910 } },
  { name: 'Taipan', line: 'Kelana Jaya', type: 'lrt', coordinates: { lat: 3.0530, lng: 101.5890 } },
  { name: 'Wawasan', line: 'Kelana Jaya', type: 'lrt', coordinates: { lat: 3.0460, lng: 101.5870 } },
  { name: 'USJ 21', line: 'Kelana Jaya', type: 'lrt', coordinates: { lat: 3.0380, lng: 101.5870 } },
  { name: 'Alam Megah', line: 'Kelana Jaya', type: 'lrt', coordinates: { lat: 3.0290, lng: 101.5860 } },
  { name: 'Subang Alam', line: 'Kelana Jaya', type: 'lrt', coordinates: { lat: 3.0210, lng: 101.5830 } },
  { name: 'Putra Heights', line: 'Kelana Jaya', type: 'lrt', coordinates: { lat: 3.0100, lng: 101.5770 } },

  // ===== Sungai Buloh-Kajang Line (SBK) - MRT =====
  { name: 'Sungai Buloh', line: 'Kajang', type: 'mrt', coordinates: { lat: 3.2050, lng: 101.6010 } },
  { name: 'Kampung Selamat', line: 'Kajang', type: 'mrt', coordinates: { lat: 3.1960, lng: 101.6020 } },
  { name: 'Kwasa Damansara', line: 'Kajang', type: 'mrt', coordinates: { lat: 3.1880, lng: 101.5980 } },
  { name: 'Kwasa Sentral', line: 'Kajang', type: 'mrt', coordinates: { lat: 3.1810, lng: 101.5970 } },
  { name: 'Kota Damansara', line: 'Kajang', type: 'mrt', coordinates: { lat: 3.1700, lng: 101.5960 } },
  { name: 'Surian', line: 'Kajang', type: 'mrt', coordinates: { lat: 3.1514, lng: 101.6093 } },
  { name: 'Mutiara Damansara', line: 'Kajang', type: 'mrt', coordinates: { lat: 3.1530, lng: 101.6150 } },
  { name: 'Bandar Utama', line: 'Kajang', type: 'mrt', coordinates: { lat: 3.1480, lng: 101.6280 } },
  { name: 'TTDI', line: 'Kajang', type: 'mrt', coordinates: { lat: 3.1430, lng: 101.6340 } },
  { name: 'Phileo Damansara', line: 'Kajang', type: 'mrt', coordinates: { lat: 3.1476, lng: 101.6630 } },
  { name: 'Pusat Bandar Damansara', line: 'Kajang', type: 'mrt', coordinates: { lat: 3.1520, lng: 101.6730 } },
  { name: 'Semantan', line: 'Kajang', type: 'mrt', coordinates: { lat: 3.1529, lng: 101.6830 } },
  { name: 'Muzium Negara', line: 'Kajang', type: 'mrt', coordinates: { lat: 3.1387, lng: 101.6879 } },
  { name: 'Merdeka', line: 'Kajang', type: 'mrt', coordinates: { lat: 3.1480, lng: 101.6960 } },
  { name: 'Bukit Bintang', line: 'Kajang', type: 'mrt', coordinates: { lat: 3.1466, lng: 101.7116 } },
  { name: 'TRX', line: 'Kajang', type: 'mrt', coordinates: { lat: 3.1423, lng: 101.7190 } },
  { name: 'Cochrane', line: 'Kajang', type: 'mrt', coordinates: { lat: 3.1330, lng: 101.7265 } },
  { name: 'Maluri', line: 'Kajang', type: 'mrt', coordinates: { lat: 3.1294, lng: 101.7310 } },
  { name: 'Taman Pertama', line: 'Kajang', type: 'mrt', coordinates: { lat: 3.1250, lng: 101.7370 } },
  { name: 'Taman Midah', line: 'Kajang', type: 'mrt', coordinates: { lat: 3.1200, lng: 101.7430 } },
  { name: 'Taman Mutiara', line: 'Kajang', type: 'mrt', coordinates: { lat: 3.1070, lng: 101.7480 } },
  { name: 'Taman Connaught', line: 'Kajang', type: 'mrt', coordinates: { lat: 3.0970, lng: 101.7490 } },
  { name: 'Taman Suntex', line: 'Kajang', type: 'mrt', coordinates: { lat: 3.0820, lng: 101.7510 } },
  { name: 'Sri Raya', line: 'Kajang', type: 'mrt', coordinates: { lat: 3.0700, lng: 101.7520 } },
  { name: 'Bandar Tun Hussein Onn', line: 'Kajang', type: 'mrt', coordinates: { lat: 3.0530, lng: 101.7570 } },
  { name: 'Batu 11 Cheras', line: 'Kajang', type: 'mrt', coordinates: { lat: 3.0400, lng: 101.7620 } },
  { name: 'Bukit Dukung', line: 'Kajang', type: 'mrt', coordinates: { lat: 3.0280, lng: 101.7670 } },
  { name: 'Sungai Jernih', line: 'Kajang', type: 'mrt', coordinates: { lat: 3.0170, lng: 101.7780 } },
  { name: 'Stadium Kajang', line: 'Kajang', type: 'mrt', coordinates: { lat: 3.0110, lng: 101.7870 } },
  { name: 'Kajang', line: 'Kajang', type: 'mrt', coordinates: { lat: 3.0020, lng: 101.7910 } },

  // ===== Ampang/Sri Petaling Line (LRT) =====
  { name: 'Sentul Timur', line: 'Ampang', type: 'lrt', coordinates: { lat: 3.1815, lng: 101.6975 } },
  { name: 'Titiwangsa', line: 'Ampang', type: 'lrt', coordinates: { lat: 3.1737, lng: 101.6948 } },
  { name: 'PWTC', line: 'Ampang', type: 'lrt', coordinates: { lat: 3.1649, lng: 101.6942 } },
  { name: 'Sultan Ismail', line: 'Ampang', type: 'lrt', coordinates: { lat: 3.1616, lng: 101.6961 } },
  { name: 'Hang Tuah', line: 'Ampang', type: 'lrt', coordinates: { lat: 3.1399, lng: 101.7076 } },
  { name: 'Chan Sow Lin', line: 'Ampang', type: 'lrt', coordinates: { lat: 3.1322, lng: 101.7141 } },
  { name: 'Bukit Jalil', line: 'Sri Petaling', type: 'lrt', coordinates: { lat: 3.0586, lng: 101.6920 } },

  // ===== MRT Putrajaya Line =====
  { name: 'Kampung Batu', line: 'Putrajaya', type: 'mrt', coordinates: { lat: 3.1906, lng: 101.6861 } },
  { name: 'Conlay', line: 'Putrajaya', type: 'mrt', coordinates: { lat: 3.1479, lng: 101.7164 } },
  { name: 'Persiaran KLCC', line: 'Putrajaya', type: 'mrt', coordinates: { lat: 3.1568, lng: 101.7144 } },
  { name: 'Raja Uda', line: 'Putrajaya', type: 'mrt', coordinates: { lat: 3.1621, lng: 101.6949 } },
  { name: 'Sri Damansara Sentral', line: 'Putrajaya', type: 'mrt', coordinates: { lat: 3.1730, lng: 101.6390 } },
  { name: 'Cyberjaya Utara', line: 'Putrajaya', type: 'mrt', coordinates: { lat: 2.9350, lng: 101.6490 } },
  { name: 'Cyberjaya City Centre', line: 'Putrajaya', type: 'mrt', coordinates: { lat: 2.9188, lng: 101.6548 } },
  { name: 'Putrajaya Sentral', line: 'Putrajaya', type: 'mrt', coordinates: { lat: 2.9264, lng: 101.6964 } },
];

/**
 * Find nearest stations within a given radius (in km)
 */
export function findNearestStations(
  lat: number,
  lng: number,
  radiusKm: number = 2,
  limit: number = 3
): TransitStation[] {
  const stationsWithDist = TRANSIT_STATIONS.map((station) => ({
    station,
    distance: haversineDistance(lat, lng, station.coordinates.lat, station.coordinates.lng),
  }));

  return stationsWithDist
    .filter((s) => s.distance <= radiusKm)
    .sort((a, b) => a.distance - b.distance)
    .slice(0, limit)
    .map((s) => s.station);
}

/**
 * Calculate distance between two coordinates using Haversine formula
 */
export function haversineDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

// ===== Transfer/Interchange Connections =====

interface TransferConnection {
  station1: { name: string; line: string };
  station2: { name: string; line: string };
  transferTimeMins: number;
}

const TRANSFER_CONNECTIONS: TransferConnection[] = [
  // KJL ↔ SBK (KL Sentral ↔ Muzium Negara - connected underground)
  { station1: { name: 'KL Sentral', line: 'Kelana Jaya' }, station2: { name: 'Muzium Negara', line: 'Kajang' }, transferTimeMins: 5 },
  // KJL ↔ Ampang (Masjid Jamek - same station complex)
  { station1: { name: 'Masjid Jamek', line: 'Kelana Jaya' }, station2: { name: 'Sultan Ismail', line: 'Ampang' }, transferTimeMins: 4 },
  // KJL ↔ Putrajaya (KLCC ↔ Persiaran KLCC)
  { station1: { name: 'KLCC', line: 'Kelana Jaya' }, station2: { name: 'Persiaran KLCC', line: 'Putrajaya' }, transferTimeMins: 5 },
  // KJL ↔ Putrajaya (Dang Wangi ↔ Raja Uda)
  { station1: { name: 'Dang Wangi', line: 'Kelana Jaya' }, station2: { name: 'Raja Uda', line: 'Putrajaya' }, transferTimeMins: 5 },
  // SBK ↔ Putrajaya (Bukit Bintang ↔ Conlay)
  { station1: { name: 'Bukit Bintang', line: 'Kajang' }, station2: { name: 'Conlay', line: 'Putrajaya' }, transferTimeMins: 5 },
  // Ampang ↔ Putrajaya (Titiwangsa ↔ Kampung Batu)
  { station1: { name: 'Titiwangsa', line: 'Ampang' }, station2: { name: 'Kampung Batu', line: 'Putrajaya' }, transferTimeMins: 5 },
  // SBK ↔ Ampang (Maluri)
  { station1: { name: 'Maluri', line: 'Kajang' }, station2: { name: 'Chan Sow Lin', line: 'Ampang' }, transferTimeMins: 6 },
];

export interface TransitPathSegment {
  from: TransitStation;
  to: TransitStation;
  isTransfer: boolean;
  transferTimeMins?: number;
}

/**
 * Find a transit path between two stations, handling cross-line transfers.
 * Returns an array of segments: transit legs + transfer walks.
 */
export function findTransitPath(
  fromStation: TransitStation,
  toStation: TransitStation
): TransitPathSegment[] {
  // Same line → direct
  if (fromStation.line === toStation.line) {
    return [{ from: fromStation, to: toStation, isTransfer: false }];
  }

  // Different lines → find best single-transfer route
  const directTransfers = TRANSFER_CONNECTIONS.filter(t =>
    (t.station1.line === fromStation.line && t.station2.line === toStation.line) ||
    (t.station2.line === fromStation.line && t.station1.line === toStation.line)
  );

  if (directTransfers.length > 0) {
    const best = pickBestTransfer(directTransfers, fromStation, toStation);
    if (best) return best;
  }

  // No direct transfer → try 2-hop (via intermediate line)
  const allLines = [...new Set(TRANSIT_STATIONS.map(s => s.line))];
  let bestPath: TransitPathSegment[] | null = null;
  let bestDist = Infinity;

  for (const midLine of allLines) {
    if (midLine === fromStation.line || midLine === toStation.line) continue;

    const hop1 = TRANSFER_CONNECTIONS.filter(t =>
      (t.station1.line === fromStation.line && t.station2.line === midLine) ||
      (t.station2.line === fromStation.line && t.station1.line === midLine)
    );
    const hop2 = TRANSFER_CONNECTIONS.filter(t =>
      (t.station1.line === midLine && t.station2.line === toStation.line) ||
      (t.station2.line === midLine && t.station1.line === toStation.line)
    );

    if (hop1.length === 0 || hop2.length === 0) continue;

    for (const t1 of hop1) {
      for (const t2 of hop2) {
        const t1Forward = t1.station1.line === fromStation.line;
        const t1FromRef = t1Forward ? t1.station1 : t1.station2;
        const t1ToRef = t1Forward ? t1.station2 : t1.station1;
        const t2Forward = t2.station1.line === midLine;
        const t2FromRef = t2Forward ? t2.station1 : t2.station2;
        const t2ToRef = t2Forward ? t2.station2 : t2.station1;

        const t1From = findStation(t1FromRef.name, t1FromRef.line);
        const t1To = findStation(t1ToRef.name, t1ToRef.line);
        const t2From = findStation(t2FromRef.name, t2FromRef.line);
        const t2To = findStation(t2ToRef.name, t2ToRef.line);

        if (!t1From || !t1To || !t2From || !t2To) continue;

        const totalDist =
          haversineDistance(fromStation.coordinates.lat, fromStation.coordinates.lng, t1From.coordinates.lat, t1From.coordinates.lng) +
          haversineDistance(t1To.coordinates.lat, t1To.coordinates.lng, t2From.coordinates.lat, t2From.coordinates.lng) +
          haversineDistance(t2To.coordinates.lat, t2To.coordinates.lng, toStation.coordinates.lat, toStation.coordinates.lng);

        if (totalDist < bestDist) {
          bestDist = totalDist;
          const segments: TransitPathSegment[] = [];

          if (fromStation.name !== t1From.name || fromStation.line !== t1From.line) {
            segments.push({ from: fromStation, to: t1From, isTransfer: false });
          }
          segments.push({ from: t1From, to: t1To, isTransfer: true, transferTimeMins: t1.transferTimeMins });

          if (t1To.name !== t2From.name || t1To.line !== t2From.line) {
            segments.push({ from: t1To, to: t2From, isTransfer: false });
          }
          segments.push({ from: t2From, to: t2To, isTransfer: true, transferTimeMins: t2.transferTimeMins });

          if (toStation.name !== t2To.name || toStation.line !== t2To.line) {
            segments.push({ from: t2To, to: toStation, isTransfer: false });
          }

          bestPath = segments;
        }
      }
    }
  }

  if (bestPath) return bestPath;

  // Last resort: treat as direct (will use zone-based pricing fallback)
  return [{ from: fromStation, to: toStation, isTransfer: false }];
}

function findStation(name: string, line: string): TransitStation | undefined {
  return TRANSIT_STATIONS.find(s => s.name === name && s.line === line);
}

function pickBestTransfer(
  transfers: TransferConnection[],
  fromStation: TransitStation,
  toStation: TransitStation
): TransitPathSegment[] | null {
  let bestSegments: TransitPathSegment[] | null = null;
  let bestDist = Infinity;

  for (const transfer of transfers) {
    const isForward = transfer.station1.line === fromStation.line;
    const fromRef = isForward ? transfer.station1 : transfer.station2;
    const toRef = isForward ? transfer.station2 : transfer.station1;

    const tFrom = findStation(fromRef.name, fromRef.line);
    const tTo = findStation(toRef.name, toRef.line);
    if (!tFrom || !tTo) continue;

    const totalDist =
      haversineDistance(fromStation.coordinates.lat, fromStation.coordinates.lng, tFrom.coordinates.lat, tFrom.coordinates.lng) +
      haversineDistance(tTo.coordinates.lat, tTo.coordinates.lng, toStation.coordinates.lat, toStation.coordinates.lng);

    if (totalDist < bestDist) {
      bestDist = totalDist;
      const segments: TransitPathSegment[] = [];

      if (fromStation.name !== tFrom.name || fromStation.line !== tFrom.line) {
        segments.push({ from: fromStation, to: tFrom, isTransfer: false });
      }
      segments.push({ from: tFrom, to: tTo, isTransfer: true, transferTimeMins: transfer.transferTimeMins });

      if (toStation.name !== tTo.name || toStation.line !== tTo.line) {
        segments.push({ from: tTo, to: toStation, isTransfer: false });
      }

      bestSegments = segments;
    }
  }

  return bestSegments;
}
