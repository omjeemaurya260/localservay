import type { Event, LocalSituation, OfficialAlert, Report } from '../types';

export class LocalSituationService {
  /**
   * Generates a coherent, single-source-of-truth Local Situation summary
   * powering the Dashboard, map banner, and local briefing.
   */
  static synthesizeSituation(
    reports: Report[],
    events: Event[] = [],
    officialAlerts: OfficialAlert[] = [],
  ): LocalSituation {
    const activeReports = reports.filter((r) => r.status === 'ACTIVE');

    const emergencies = activeReports.filter((r) =>
      ['EMERGENCY', 'FIRE', 'MEDICAL'].includes(r.category) || r.severity === 'CRITICAL',
    );
    const trafficIncidents = activeReports.filter((r) =>
      ['TRAFFIC', 'ACCIDENT', 'ROAD_BLOCK'].includes(r.category),
    );
    const roadIssues = activeReports.filter((r) =>
      ['FLOOD', 'INFRASTRUCTURE', 'CONSTRUCTION', 'WATER_SUPPLY'].includes(r.category),
    );
    const activeEvents = events.filter((e) => !e.endTime || new Date(e.endTime).getTime() > Date.now());

    // Calculate Area Activity Level (neutral terminology: Low, Moderate, High, Very High)
    let activityScore = 0;
    activityScore += emergencies.length * 4;
    activityScore += trafficIncidents.length * 2;
    activityScore += roadIssues.length * 1.5;
    activityScore += activeEvents.length * 2;
    activityScore += officialAlerts.length * 3;

    // Check report recency (reports in last 20m add activity)
    const veryRecent = activeReports.filter(
      (r) => Date.now() - new Date(r.createdAt).getTime() <= 20 * 60000,
    ).length;
    activityScore += veryRecent * 2;

    let overallActivity: 'Low' | 'Moderate' | 'High' | 'Very High' = 'Low';
    if (activityScore >= 16) {
      overallActivity = 'Very High';
    } else if (activityScore >= 9) {
      overallActivity = 'High';
    } else if (activityScore >= 4) {
      overallActivity = 'Moderate';
    }

    // Generate concise bullet highlights
    const highlights: string[] = [];

    // Official alerts take precedence
    if (officialAlerts.length > 0) {
      const topAlert = officialAlerts[0];
      highlights.push(`✓ Official Alert: ${topAlert.title}`);
    }

    if (emergencies.length > 0) {
      const top = emergencies[0];
      highlights.push(
        `🚨 ${emergencies.length} active emergency (${top.title}${top.distance ? ` · ${top.distance.toFixed(1)} km away` : ''})`,
      );
    }

    if (trafficIncidents.length > 0) {
      const heavyTraffic = trafficIncidents.find((t) => t.trafficLevel === 'Heavy') || trafficIncidents[0];
      highlights.push(
        `🚗 ${trafficIncidents.length} traffic issues (e.g. ${heavyTraffic.title})`,
      );
    }

    if (activeEvents.length > 0) {
      const topEvent = activeEvents[0];
      highlights.push(
        `🎉 ${topEvent.title}${topEvent.distance ? ` (${topEvent.distance.toFixed(1)} km away)` : ''}`,
      );
    }

    if (roadIssues.length > 0) {
      const topRoad = roadIssues[0];
      highlights.push(
        `🌊 ${topRoad.title}${topRoad.distance ? ` (${topRoad.distance.toFixed(1)} km away)` : ''}`,
      );
    }

    if (highlights.length === 0) {
      highlights.push('Normal local conditions observed across monitored sectors.');
    }

    // Headline
    let headline = 'Normal conditions across your area';
    if (overallActivity === 'Very High') {
      headline = 'Very high recent activity — notable disruptions reported';
    } else if (overallActivity === 'High') {
      headline = 'High recent activity — traffic and local events underway';
    } else if (overallActivity === 'Moderate') {
      headline = 'Moderate local activity reported in your vicinity';
    }

    const summaryText = `${activeReports.length} active reports across Ghaziabad, including ${emergencies.length} critical situations and ${trafficIncidents.length} traffic observations.`;

    return {
      overallActivity,
      headline,
      summaryText,
      highlights,
      emergencyCount: emergencies.length,
      trafficCount: trafficIncidents.length,
      eventCount: activeEvents.length,
      roadCount: roadIssues.length,
      lastUpdated: new Date().toISOString(),
    };
  }
}
