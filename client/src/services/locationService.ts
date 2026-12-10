import type { RecoveryRequest, ReportedItem } from '../types/domain';

export const DEFAULT_MAP_CENTER: [number, number] = [37.7795, -122.416];

export interface ReverseGeocodeResult {
  ok: boolean;
  locationName: string;
  approximateLocation: string;
  errorMessage?: string;
}

export interface SearchLocationResult {
  ok: boolean;
  lat: number;
  lng: number;
  label: string;
  errorMessage?: string;
}

/**
 * Validates finite latitude/longitude pairs before using or displaying them.
 */
export function isValidCoordinates(
  lat?: number,
  lng?: number
): lat is number {
  return (
    typeof lat === 'number' &&
    typeof lng === 'number' &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

/**
 * Produces a coarse public-safe area label so home numbers, unit numbers,
 * or overly specific desk clues are not exposed on public map views.
 */
export function deriveApproximateLocation(locationName: string): string {
  const cleaned = locationName.trim();
  if (!cleaned) return 'Approximate neighborhood area';

  // Strip unit/room suffixes after em-dash or comma and leading street numbers
  const primarySegment = cleaned.split(/[—–]/)[0].split(',')[0].trim();
  const withoutStreetNumber = primarySegment.replace(/^\d+[A-Za-z-]?\s+/, '');
  if (!withoutStreetNumber) return 'Nearby neighborhood zone';

  return withoutStreetNumber.toLowerCase().includes('area') ||
    withoutStreetNumber.toLowerCase().includes('district')
    ? withoutStreetNumber
    : `${withoutStreetNumber} area`;
}

/**
 * Checks whether the current user is authorized to view exact coordinates
 * (the item's owner/reporter or a party with an approved/scheduled/returned claim).
 * NOTE: In Phase 2, this enforcement must also happen server-side via Firestore Rules / Cloud Functions.
 */
export function canViewExactLocation(
  item: ReportedItem,
  currentUserId: string,
  recoveryRequests: RecoveryRequest[]
): boolean {
  if (item.ownerId === currentUserId) return true;
  if (item.locationVisibility === 'authorized_exact') return true;

  return recoveryRequests.some(
    (req) =>
      (req.lostItemId === item.id || req.foundItemId === item.id) &&
      (req.status === 'approved' ||
        req.status === 'meetup_scheduled' ||
        req.status === 'returned')
  );
}

function hashIdToUnit(id: string, salt: number): number {
  let hash = 2166136261 ^ salt;
  for (let i = 0; i < id.length; i += 1) {
    hash ^= id.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return ((hash >>> 0) % 1000) / 1000;
}

/**
 * Returns display coordinates for map markers.
 * Ordinary users receive a deterministic ~160m privacy offset rather than exact pins.
 */
export function getDisplayCoordinates(
  item: ReportedItem,
  allowExact: boolean
): { lat: number; lng: number; isApproximate: boolean } | null {
  if (!isValidCoordinates(item.latitude, item.longitude)) {
    return null;
  }

  const exactLat = item.latitude;
  const exactLng = item.longitude as number;

  if (allowExact) {
    return { lat: exactLat, lng: exactLng, isApproximate: false };
  }

  const angle = hashIdToUnit(item.id, 17) * Math.PI * 2;
  const radiusDeg = 0.0012 + hashIdToUnit(item.id, 43) * 0.0008; // ~130m–220m
  return {
    lat: Number((exactLat + Math.cos(angle) * radiusDeg).toFixed(5)),
    lng: Number((exactLng + Math.sin(angle) * radiusDeg).toFixed(5)),
    isApproximate: true,
  };
}

export function formatCoordinatesLabel(lat: number, lng: number): string {
  return `${lat.toFixed(4)}°, ${lng.toFixed(4)}°`;
}

export function buildGoogleMapsDirectionsUrl(
  lat?: number,
  lng?: number
): string | null {
  if (!isValidCoordinates(lat, lng)) return null;
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
}

export function haversineDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * On-demand OpenStreetMap Nominatim reverse geocoding.
 * Only called when a user explicitly places or drags a pin, with a graceful fallback
 * if the service is offline, rate-limited, or fails.
 */
export async function reverseGeocodeCoordinates(
  lat: number,
  lng: number
): Promise<ReverseGeocodeResult> {
  if (!isValidCoordinates(lat, lng)) {
    return {
      ok: false,
      locationName: '',
      approximateLocation: 'Unknown location',
      errorMessage: 'Invalid coordinates provided.',
    };
  }

  try {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 5500);

    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
        lat
      )}&lon=${encodeURIComponent(lng)}&zoom=17&addressdetails=1`,
      {
        signal: controller.signal,
        headers: {
          Accept: 'application/json',
        },
      }
    );
    window.clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = (await response.json()) as {
      display_name?: string;
      name?: string;
      address?: Record<string, string | undefined>;
    };

    const addr = data.address ?? {};
    const landmark =
      data.name ||
      addr.amenity ||
      addr.building ||
      addr.university ||
      addr.station ||
      addr.road;
    const neighborhood =
      addr.neighbourhood ||
      addr.suburb ||
      addr.city_district ||
      addr.city ||
      addr.town;

    const concise = [landmark, neighborhood].filter(Boolean).join(', ');
    const locationName =
      concise ||
      data.display_name?.split(',').slice(0, 2).join(',').trim() ||
      `Pinned near ${formatCoordinatesLabel(lat, lng)}`;

    const approximateLocation = neighborhood
      ? `${neighborhood} area`
      : deriveApproximateLocation(locationName);

    return {
      ok: true,
      locationName,
      approximateLocation,
    };
  } catch {
    const fallback = `Pinned near ${formatCoordinatesLabel(lat, lng)}`;
    return {
      ok: false,
      locationName: fallback,
      approximateLocation: 'Pinned map zone',
      errorMessage:
        'Could not reach address lookup right now. You can edit the location name manually below.',
    };
  }
}

const KNOWN_DISTRICT_PRESETS: Array<{
  keywords: string[];
  lat: number;
  lng: number;
  label: string;
}> = [
  {
    keywords: ['union', 'station', 'transit', 'platform'],
    lat: 37.7897,
    lng: -122.4014,
    label: 'Union Station & Transit Hub',
  },
  {
    keywords: ['library', 'central', 'civic'],
    lat: 37.7789,
    lng: -122.4159,
    label: 'Central Library & Civic Plaza',
  },
  {
    keywords: ['science', 'campus', 'atrium', 'engineering', 'university'],
    lat: 37.7755,
    lng: -122.4215,
    label: 'University Science & Engineering District',
  },
  {
    keywords: ['westfield', 'track', 'recreation', 'park'],
    lat: 37.7712,
    lng: -122.4292,
    label: 'Westfield Track & Recreation Zone',
  },
];

export async function searchLocationByName(
  query: string
): Promise<SearchLocationResult> {
  const trimmed = query.trim();
  if (!trimmed) {
    return {
      ok: false,
      lat: DEFAULT_MAP_CENTER[0],
      lng: DEFAULT_MAP_CENTER[1],
      label: '',
      errorMessage: 'Enter a place or neighborhood name.',
    };
  }

  const lower = trimmed.toLowerCase();
  const preset = KNOWN_DISTRICT_PRESETS.find((p) =>
    p.keywords.some((kw) => lower.includes(kw))
  );
  if (preset) {
    return {
      ok: true,
      lat: preset.lat,
      lng: preset.lng,
      label: preset.label,
    };
  }

  try {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 5000);
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(
        trimmed
      )}&limit=1`,
      { signal: controller.signal, headers: { Accept: 'application/json' } }
    );
    window.clearTimeout(timeoutId);

    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const results = (await response.json()) as Array<{
      lat: string;
      lon: string;
      display_name: string;
    }>;

    if (results.length > 0) {
      return {
        ok: true,
        lat: Number(results[0].lat),
        lng: Number(results[0].lon),
        label: results[0].display_name.split(',').slice(0, 2).join(','),
      };
    }

    return {
      ok: false,
      lat: DEFAULT_MAP_CENTER[0],
      lng: DEFAULT_MAP_CENTER[1],
      label: '',
      errorMessage: 'No matching map location found.',
    };
  } catch {
    return {
      ok: false,
      lat: DEFAULT_MAP_CENTER[0],
      lng: DEFAULT_MAP_CENTER[1],
      label: '',
      errorMessage:
        'Live map search is unavailable offline; filtering local report locations instead.',
    };
  }
}
