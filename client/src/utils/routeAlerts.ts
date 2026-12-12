import type { Report, RouteAlert } from '../types';

export interface RouteCorridor {
  fromName: string;
  fromCoords: [number, number];
  toName: string;
  toCoords: [number, number];
  alerts: RouteAlert[];
  summary: {
    accidentCount: number;
    trafficCount: number;
    roadBlockCount: number;
    floodCount: number;
    disclaimer: string;
  };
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

// Distance from point P to line segment AB
function distanceToSegmentKm(
  pLat: number,
  pLng: number,
  aLat: number,
  aLng: number,
  bLat: number,
  bLng: number,
): number {
  const l2 = (bLat - aLat) ** 2 + (bLng - aLng) ** 2;
  if (l2 === 0) return haversineDistanceKm(pLat, pLng, aLat, aLng);

  let t = ((pLat - aLat) * (bLat - aLat) + (pLng - aLng) * (bLng - aLng)) / l2;
  t = Math.max(0, Math.min(1, t));

  const projLat = aLat + t * (bLat - aLat);
  const projLng = aLng + t * (bLng - aLng);

  return haversineDistanceKm(pLat, pLng, projLat, projLng);
}

export function analyzeRouteCorridor(
  fromName: string,
  fromCoords: [number, number],
  toName: string,
  toCoords: [number, number],
  reports: Report[],
  corridorWidthKm: number = 0.9,
): RouteCorridor {
  const alerts: RouteAlert[] = [];

  for (const report of reports) {
    if (report.status !== 'ACTIVE') continue;

    const distFromRoute = distanceToSegmentKm(
      report.latitude,
      report.longitude,
      fromCoords[0],
      fromCoords[1],
      toCoords[0],
      toCoords[1],
    );

    if (distFromRoute <= corridorWidthKm) {
      const minutesAgo = Math.max(
        1,
        Math.round((Date.now() - new Date(report.createdAt).getTime()) / 60000),
      );

      alerts.push({
        report,
        distanceFromRouteKm: parseFloat(distFromRoute.toFixed(2)),
        timeMinutesAgo: minutesAgo,
        confidenceScore: Math.round(report.confidenceScore),
        corridorLocation: distFromRoute < 0.2 ? 'Directly on corridor' : `${Math.round(distFromRoute * 1000)}m off route`,
      });
    }
  }

  // Sort by severity (critical first) and distance
  alerts.sort((a, b) => {
    const sevOrder = { CRITICAL: 4, HIGH: 3, MEDIUM: 2, LOW: 1 };
    return (sevOrder[b.report.severity] ?? 0) - (sevOrder[a.report.severity] ?? 0);
  });

  const accidentCount = alerts.filter((a) => a.report.category === 'ACCIDENT').length;
  const trafficCount = alerts.filter((a) => a.report.category === 'TRAFFIC').length;
  const roadBlockCount = alerts.filter((a) => a.report.category === 'ROAD_BLOCK').length;
  const floodCount = alerts.filter((a) => a.report.category === 'FLOOD').length;

  return {
    fromName,
    fromCoords,
    toName,
    toCoords,
    alerts,
    summary: {
      accidentCount,
      trafficCount,
      roadBlockCount,
      floodCount,
      disclaimer: 'LocalVision does not claim guaranteed safety or exact travel conditions.',
    },
  };
}
