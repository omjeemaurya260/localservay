import type { Report } from '../types';

export interface IncidentCluster {
  id: string;
  primaryCategory: string;
  title: string;
  summary: string;
  reports: Report[];
  center: { lat: number; lng: number };
  radiusMeters: number;
  earliestReportTime: string;
  latestReportTime: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status: 'ACTIVE' | 'RESOLVING' | 'RESOLVED';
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

export class IncidentClusteringService {
  /**
   * Clusters real-world incidents together based on spatiotemporal correlation
   * and semantic category relations (distinct from leaflet visual marker clustering)
   */
  static clusterIncidents(reports: Report[], maxRadiusKm: number = 0.65): IncidentCluster[] {
    const activeReports = reports.filter((r) => r.status === 'ACTIVE');
    const clusters: IncidentCluster[] = [];
    const visited = new Set<string>();

    for (let i = 0; i < activeReports.length; i++) {
      const base = activeReports[i];
      if (visited.has(base.id)) continue;

      const group: Report[] = [base];
      visited.add(base.id);

      for (let j = i + 1; j < activeReports.length; j++) {
        const candidate = activeReports[j];
        if (visited.has(candidate.id)) continue;

        const distance = haversineDistanceKm(base.latitude, base.longitude, candidate.latitude, candidate.longitude);
        if (distance <= maxRadiusKm) {
          // Check time overlap: reports within 2.5 hours of each other
          const timeDiffHours = Math.abs(new Date(base.createdAt).getTime() - new Date(candidate.createdAt).getTime()) / 3600000;
          if (timeDiffHours <= 2.5) {
            // Check category relationship: same category or traffic/accident/block correlation or crowd/event
            const isCorrelated =
              base.category === candidate.category ||
              (['ACCIDENT', 'TRAFFIC', 'ROAD_BLOCK'].includes(base.category) &&
                ['ACCIDENT', 'TRAFFIC', 'ROAD_BLOCK'].includes(candidate.category)) ||
              (['EVENT', 'FESTIVAL', 'CROWD'].includes(base.category) &&
                ['EVENT', 'FESTIVAL', 'CROWD'].includes(candidate.category)) ||
              (['FLOOD', 'INFRASTRUCTURE', 'WEATHER'].includes(base.category) &&
                ['FLOOD', 'INFRASTRUCTURE', 'WEATHER'].includes(candidate.category));

            if (isCorrelated) {
              group.push(candidate);
              visited.add(candidate.id);
            }
          }
        }
      }

      // Determine highest severity
      const hasCritical = group.some((r) => r.severity === 'CRITICAL');
      const hasHigh = group.some((r) => r.severity === 'HIGH');
      const hasMedium = group.some((r) => r.severity === 'MEDIUM');
      const severity = hasCritical ? 'CRITICAL' : hasHigh ? 'HIGH' : hasMedium ? 'MEDIUM' : 'LOW';

      // Calculate centroid
      const avgLat = group.reduce((sum, r) => sum + r.latitude, 0) / group.length;
      const avgLng = group.reduce((sum, r) => sum + r.longitude, 0) / group.length;

      // Calculate max radius in meters
      const maxDistM = Math.max(
        150,
        ...group.map((r) => haversineDistanceKm(avgLat, avgLng, r.latitude, r.longitude) * 1000),
      );

      // Generate synthesized summary for the cluster
      const summary = IncidentClusteringService.generateClusterSummary(group);

      clusters.push({
        id: `cluster-${base.id}`,
        primaryCategory: group[0].category,
        title: summary.title,
        summary: summary.description,
        reports: group,
        center: { lat: avgLat, lng: avgLng },
        radiusMeters: Math.round(maxDistM),
        earliestReportTime: group.reduce((min, r) => (r.createdAt < min ? r.createdAt : min), group[0].createdAt),
        latestReportTime: group.reduce((max, r) => (r.createdAt > max ? r.createdAt : max), group[0].createdAt),
        severity,
        status: group.some((r) => r.status === 'ACTIVE') ? 'ACTIVE' : 'RESOLVED',
      });
    }

    return clusters;
  }

  private static generateClusterSummary(reports: Report[]): { title: string; description: string } {
    if (reports.length === 1) {
      return {
        title: reports[0].title,
        description: reports[0].description,
      };
    }

    const categories = reports.map((r) => r.category);
    const hasAccident = categories.includes('ACCIDENT');
    const hasTraffic = categories.includes('TRAFFIC');
    const hasRoadBlock = categories.includes('ROAD_BLOCK');
    const hasFlood = categories.includes('FLOOD');
    const hasFestival = categories.includes('FESTIVAL') || categories.includes('EVENT') || categories.includes('CROWD');

    if (hasAccident && (hasTraffic || hasRoadBlock)) {
      return {
        title: 'Accident-related traffic disruption',
        description: `Corridor disruption near ${reports[0].title.split('near ')[1] || 'Main Road'} with road blockage and vehicular slowdown. Based on ${reports.length} related community reports.`,
      };
    }

    if (hasFlood && hasTraffic) {
      return {
        title: 'Waterlogging & traffic congestion',
        description: `Submerged road section causing diversions and slow movement. Based on ${reports.length} related reports.`,
      };
    }

    if (hasFestival) {
      return {
        title: 'Gathering crowd & parking impact',
        description: `High pedestrian density and vehicle queuing around event location. Based on ${reports.length} related observations.`,
      };
    }

    return {
      title: `${reports[0].category} cluster (${reports.length} reports)`,
      description: `Multiple reports describing a developing local situation in this corridor. Based on ${reports.length} related reports.`,
    };
  }
}
