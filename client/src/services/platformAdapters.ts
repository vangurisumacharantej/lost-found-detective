import type {
  IntegrationStatus,
  MatchAttribute,
  MatchCandidate,
  ReportedItem,
} from '../types/domain';
import {
  haversineDistanceKm,
  isValidCoordinates,
} from './locationService';

/**
 * Phase 1 service boundary.
 * Keeps authentication, Firestore/Storage, Gemini AI matching, and Location/Geocoding
 * behind clean adapter contracts so Phase 2 can connect real server-side enforcement.
 */
export const INTEGRATION_STATUS: IntegrationStatus = {
  auth: {
    provider: 'Firebase Auth',
    connected: false,
    modeLabel: 'Local Demo Session',
  },
  storage: {
    provider: 'Firestore & Storage',
    connected: false,
    modeLabel: 'Local Browser Memory',
  },
  aiMatching: {
    provider: 'Gemini Vision & Matching',
    connected: false,
    modeLabel: 'Simulated Candidate Ranking',
  },
  maps: {
    provider: 'Leaflet + OpenStreetMap / Nominatim',
    connected: true,
    modeLabel: 'Interactive Map & On-Demand Lookup',
  },
};

function tokenize(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((word) => word.length > 2)
  );
}

/**
 * Generates deterministic candidate matches in local demo mode
 * whenever a user submits a new lost or found report.
 */
export function generateLocalCandidateMatches(
  newItem: ReportedItem,
  pool: ReportedItem[]
): MatchCandidate[] {
  const oppositeType = newItem.type === 'lost' ? 'found' : 'lost';
  const candidates = pool.filter(
    (item) => item.type === oppositeType && item.id !== newItem.id
  );

  const sourceTokens = tokenize(
    `${newItem.title} ${newItem.description} ${newItem.location}`
  );

  const scored: MatchCandidate[] = candidates
    .map((candidate) => {
      const candidateTokens = tokenize(
        `${candidate.title} ${candidate.description} ${candidate.location}`
      );
      let overlapCount = 0;
      const sharedTerms: string[] = [];
      sourceTokens.forEach((token) => {
        if (candidateTokens.has(token)) {
          overlapCount += 1;
          sharedTerms.push(token);
        }
      });

      const sameCategory = candidate.category === newItem.category;
      const sameLocationWord =
        tokenize(newItem.location).size > 0 &&
        [...tokenize(newItem.location)].some((word) =>
          tokenize(candidate.location).has(word)
        );

      const hasBothCoords =
        isValidCoordinates(newItem.latitude, newItem.longitude) &&
        isValidCoordinates(candidate.latitude, candidate.longitude);
      const distanceKm = hasBothCoords
        ? haversineDistanceKm(
            newItem.latitude as number,
            newItem.longitude as number,
            candidate.latitude as number,
            candidate.longitude as number
          )
        : null;
      const closeByCoords = distanceKm !== null && distanceKm <= 1.2;

      let score = 44;
      if (sameCategory) score += 24;
      if (sameLocationWord || closeByCoords) score += 14;
      score += Math.min(16, overlapCount * 4);
      score = Math.min(95, score);

      const tier: MatchCandidate['tier'] =
        score >= 82 ? 'strong' : score >= 68 ? 'moderate' : 'possible';

      const attributes: MatchAttribute[] = [
        {
          label: 'Category alignment',
          detail: sameCategory
            ? `Both classified under ${newItem.category}`
            : `Different categories (${newItem.category} vs. ${candidate.category})`,
          weight: 'high',
          matched: sameCategory,
        },
        {
          label: 'Descriptive keyword overlap',
          detail:
            sharedTerms.length > 0
              ? `Shared signals: ${sharedTerms.slice(0, 4).join(', ')}`
              : 'Limited shared descriptive keywords in public notes',
          weight: 'high',
          matched: sharedTerms.length > 0,
        },
        {
          label: 'Area proximity',
          detail:
            distanceKm !== null
              ? `Approximately ${distanceKm.toFixed(1)} km apart (${candidate.approximateLocation})`
              : sameLocationWord
              ? `Shared area reference near ${candidate.approximateLocation}`
              : `Reported in separate locations (${candidate.approximateLocation})`,
          weight: 'medium',
          matched: sameLocationWord || closeByCoords,
        },
      ];

      return {
        id: `match-gen-${newItem.id}-${candidate.id}`,
        sourceItemId: newItem.id,
        candidateItemId: candidate.id,
        score,
        tier,
        summary: sameCategory
          ? `Simulated Phase 1 ranking based on matching category (${newItem.category})${
              sharedTerms.length > 0
                ? ` and shared traits (${sharedTerms.slice(0, 3).join(', ')})`
                : ''
            }.`
          : `Low-to-moderate cross-category signal; review visually before requesting verification.`,
        attributes,
        status: 'unreviewed' as const,
        ownershipVerified: false,
        analyzedAt: 'Just now',
      };
    })
    .filter((m) => m.score >= 60)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  return scored;
}
