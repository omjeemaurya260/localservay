import type { Category, Report } from '../types';

export interface DuplicateDetectionResult {
  isLikelyDuplicate: boolean;
  matchedReport?: Report;
  similarityScore: number;
  reason?: string;
}

function haversineDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function textSimilarity(str1: string, str2: string): number {
  const words1 = new Set(str1.toLowerCase().replace(/[^a-z0-9 ]/g, '').split(/\s+/).filter(Boolean));
  const words2 = new Set(str2.toLowerCase().replace(/[^a-z0-9 ]/g, '').split(/\s+/).filter(Boolean));

  if (words1.size === 0 || words2.size === 0) return 0;

  let intersection = 0;
  for (const w of words1) {
    if (words2.has(w)) intersection++;
  }

  const union = new Set([...words1, ...words2]).size;
  return intersection / union;
}

export function detectDuplicateReport(
  newReport: {
    category: Category;
    title: string;
    description: string;
    latitude: number;
    longitude: number;
  },
  existingReports: Report[],
  maxDistanceKm: number = 0.8,
  maxAgeHours: number = 2.5,
): DuplicateDetectionResult {
  const now = Date.now();

  for (const existing of existingReports) {
    if (existing.status !== 'ACTIVE') continue;

    // Check age
    const ageMs = now - new Date(existing.createdAt).getTime();
    const ageHours = ageMs / (1000 * 60 * 60);
    if (ageHours > maxAgeHours) continue;

    // Check distance
    const dist = haversineDistanceKm(newReport.latitude, newReport.longitude, existing.latitude, existing.longitude);
    if (dist > maxDistanceKm) continue;

    // Check category: exact match or closely related (e.g., ACCIDENT and TRAFFIC, or ROAD_BLOCK and TRAFFIC)
    const isSameCategory = existing.category === newReport.category;
    const isRelatedCategory =
      (['ACCIDENT', 'TRAFFIC', 'ROAD_BLOCK'].includes(existing.category) &&
        ['ACCIDENT', 'TRAFFIC', 'ROAD_BLOCK'].includes(newReport.category)) ||
      (['EVENT', 'FESTIVAL', 'CROWD'].includes(existing.category) &&
        ['EVENT', 'FESTIVAL', 'CROWD'].includes(newReport.category));

    if (!isSameCategory && !isRelatedCategory) continue;

    // Check title & description similarity
    const titleSim = textSimilarity(newReport.title, existing.title);
    const descSim = textSimilarity(newReport.description, existing.description);
    const combinedSim = Math.max(titleSim, (titleSim + descSim) / 2);

    // If same category and very close (< 350m), or moderate text similarity (> 0.25)
    if ((isSameCategory && dist <= 0.35) || combinedSim >= 0.25 || (isRelatedCategory && dist <= 0.25)) {
      const confidence = Math.min(95, Math.round((1 - dist / maxDistanceKm) * 40 + combinedSim * 40 + (isSameCategory ? 20 : 10)));
      return {
        isLikelyDuplicate: true,
        matchedReport: existing,
        similarityScore: confidence,
        reason: `${isSameCategory ? 'Same category' : 'Related situation'} reported ${(dist * 1000).toFixed(0)}m away (${Math.round(ageHours * 60)}m ago)`,
      };
    }
  }

  return {
    isLikelyDuplicate: false,
    similarityScore: 0,
  };
}
