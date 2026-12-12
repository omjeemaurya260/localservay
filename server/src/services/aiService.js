/**
 * aiService.js
 * AI Situation Intelligence Engine for LocalVision.
 * Deterministic (no LLM) — uses pure logic, geospatial math, and heuristics.
 */

'use strict';

// ─── Haversine Distance (meters) ─────────────────────────────────────────────

/**
 * Calculate the great-circle distance between two coordinates in meters.
 * @param {number} lat1
 * @param {number} lng1
 * @param {number} lat2
 * @param {number} lng2
 * @returns {number} Distance in meters
 */
function haversine(lat1, lng1, lat2, lng2) {
  const R = 6371000; // metres
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// ─── Category Groupings ───────────────────────────────────────────────────────

const EMERGENCY_CATEGORIES = new Set([
  'EMERGENCY',
  'MEDICAL',
  'FIRE',
  'FLOOD',
  'MISSING_PERSON',
]);

const TRAFFIC_CATEGORIES = new Set([
  'ACCIDENT',
  'TRAFFIC',
  'ROAD_BLOCK',
  'CONSTRUCTION',
]);

const EVENT_CATEGORIES = new Set([
  'CROWD',
  'FESTIVAL',
  'EVENT',
  'RELIGIOUS_GATHERING',
  'POLITICAL_GATHERING',
]);

// ─── Severity weights for sorting ────────────────────────────────────────────

const SEVERITY_WEIGHT = {
  EMERGENCY: 10,
  MEDICAL: 9,
  FIRE: 8,
  FLOOD: 7,
  MISSING_PERSON: 6,
  ACCIDENT: 5,
  POLITICAL_GATHERING: 4,
  ROAD_BLOCK: 3,
  TRAFFIC: 2,
  CONSTRUCTION: 2,
  CROWD: 2,
  FESTIVAL: 1,
  EVENT: 1,
  RELIGIOUS_GATHERING: 1,
  POWER_OUTAGE: 3,
  WATER_SUPPLY: 2,
};

function getSeverity(report) {
  return SEVERITY_WEIGHT[report.category] || 0;
}

function getConfidence(report) {
  return typeof report.confidenceScore === 'number' ? report.confidenceScore : 0;
}

// ─── 1. generateAreaSummary ───────────────────────────────────────────────────

/**
 * generateAreaSummary
 * Produces a human-readable situation summary for a set of reports.
 *
 * @param {Object[]} reports - Array of report objects
 * @returns {{
 *   summary: string,
 *   emergencyCount: number,
 *   trafficCount: number,
 *   eventCount: number,
 *   overallActivity: 'Low'|'Moderate'|'High'|'Critical',
 *   topIncidents: Object[],
 *   lastUpdated: Date
 * }}
 */
function generateAreaSummary(reports) {
  if (!Array.isArray(reports) || reports.length === 0) {
    return {
      summary: 'No active reports in this area.',
      emergencyCount: 0,
      trafficCount: 0,
      eventCount: 0,
      overallActivity: 'Low',
      topIncidents: [],
      lastUpdated: new Date(),
    };
  }

  const now = Date.now();
  const RECENT_WINDOW_MS = 30 * 60 * 1000; // 30 minutes

  let emergencyCount = 0;
  let trafficCount = 0;
  let eventCount = 0;
  let otherCount = 0;
  let recentCount = 0;

  for (const r of reports) {
    const cat = r.category;
    if (EMERGENCY_CATEGORIES.has(cat)) emergencyCount++;
    else if (TRAFFIC_CATEGORIES.has(cat)) trafficCount++;
    else if (EVENT_CATEGORIES.has(cat)) eventCount++;
    else otherCount++;

    if (r.createdAt && now - new Date(r.createdAt).getTime() < RECENT_WINDOW_MS) {
      recentCount++;
    }
  }

  // Determine overall activity level
  let overallActivity;
  if (emergencyCount >= 3 || (emergencyCount >= 1 && recentCount >= 5)) {
    overallActivity = 'Critical';
  } else if (emergencyCount >= 1 || trafficCount >= 5 || recentCount >= 10) {
    overallActivity = 'High';
  } else if (trafficCount >= 2 || eventCount >= 2 || reports.length >= 5) {
    overallActivity = 'Moderate';
  } else {
    overallActivity = 'Low';
  }

  // Top 3 incidents sorted by severity then confidence
  const sorted = [...reports].sort((a, b) => {
    const sevDiff = getSeverity(b) - getSeverity(a);
    if (sevDiff !== 0) return sevDiff;
    return getConfidence(b) - getConfidence(a);
  });
  const topIncidents = sorted.slice(0, 3);

  // Build natural language summary
  const parts = [];

  if (emergencyCount > 0) {
    parts.push(
      `${emergencyCount} emergency situation${emergencyCount > 1 ? 's' : ''} reported`
    );
  }
  if (trafficCount > 0) {
    parts.push(
      `${trafficCount} traffic incident${trafficCount > 1 ? 's' : ''} affecting the area`
    );
  }
  if (eventCount > 0) {
    parts.push(
      `${eventCount} public gathering${eventCount > 1 ? 's' : ''} or event${eventCount > 1 ? 's' : ''} underway`
    );
  }
  if (otherCount > 0) {
    parts.push(`${otherCount} other report${otherCount > 1 ? 's' : ''}`);
  }

  let summary;
  if (parts.length === 0) {
    summary = 'Area is currently clear with no significant incidents.';
  } else {
    summary = parts.join(', ') + '.';
    // Prepend activity qualifier
    summary = `Activity level is ${overallActivity}. ${summary.charAt(0).toUpperCase() + summary.slice(1)}`;

    // Mention if rapidly developing
    if (recentCount >= 5) {
      summary += ` Situation is rapidly developing — ${recentCount} new reports in the last 30 minutes.`;
    }

    // Mention top incident
    if (topIncidents.length > 0) {
      const top = topIncidents[0];
      const label = top.title || top.category || 'Incident';
      summary += ` Most critical: ${label}.`;
    }
  }

  return {
    summary,
    emergencyCount,
    trafficCount,
    eventCount,
    overallActivity,
    topIncidents,
    lastUpdated: new Date(),
  };
}

// ─── 2. clusterReports ────────────────────────────────────────────────────────

/**
 * clusterReports
 * Groups reports within 200 m of each other AND of the same category into clusters.
 * Uses a greedy single-linkage approach.
 *
 * @param {Object[]} reports
 * @returns {Array<{ center: {lat: number, lng: number}, reports: Object[], summary: string }>}
 */
function clusterReports(reports) {
  if (!Array.isArray(reports) || reports.length === 0) return [];

  const CLUSTER_RADIUS_M = 200;
  const visited = new Set();
  const clusters = [];

  for (let i = 0; i < reports.length; i++) {
    if (visited.has(i)) continue;

    const seed = reports[i];
    const seedLat = seed.latitude ?? seed.lat;
    const seedLng = seed.longitude ?? seed.lng;
    if (seedLat == null || seedLng == null) continue;

    const clusterMembers = [seed];
    visited.add(i);

    for (let j = i + 1; j < reports.length; j++) {
      if (visited.has(j)) continue;

      const candidate = reports[j];
      // Must be same category
      if (candidate.category !== seed.category) continue;

      const candLat = candidate.latitude ?? candidate.lat;
      const candLng = candidate.longitude ?? candidate.lng;
      if (candLat == null || candLng == null) continue;

      const dist = haversine(seedLat, seedLng, candLat, candLng);
      if (dist <= CLUSTER_RADIUS_M) {
        clusterMembers.push(candidate);
        visited.add(j);
      }
    }

    // Compute centroid
    const avgLat =
      clusterMembers.reduce((sum, r) => sum + (r.latitude ?? r.lat), 0) /
      clusterMembers.length;
    const avgLng =
      clusterMembers.reduce((sum, r) => sum + (r.longitude ?? r.lng), 0) /
      clusterMembers.length;

    // Build cluster summary
    const category = seed.category;
    const count = clusterMembers.length;
    const clusterSummary =
      count === 1
        ? `1 ${category} report at this location.`
        : `${count} ${category} reports clustered within 200m — possible hotspot.`;

    clusters.push({
      center: { lat: avgLat, lng: avgLng },
      reports: clusterMembers,
      summary: clusterSummary,
    });
  }

  return clusters;
}

// ─── 3. detectConflicts ───────────────────────────────────────────────────────

/**
 * detectConflicts
 * Checks whether a new report conflicts with existing nearby reports.
 * A conflict is detected when opposing verification statuses exist
 * (e.g., one VERIFIED and one DISPUTED for the same category & location).
 *
 * @param {Object}   report        - New report being submitted
 * @param {Object[]} nearbyReports - Reports already in the area
 * @returns {boolean} true if a conflict is detected
 */
function detectConflicts(report, nearbyReports) {
  if (!Array.isArray(nearbyReports) || nearbyReports.length === 0) return false;

  const newStatus = report.status || report.verificationStatus;
  const newCategory = report.category;

  const CONFLICT_PAIRS = [
    ['VERIFIED', 'DISPUTED'],
    ['CONFIRMED', 'REJECTED'],
    ['ACTIVE', 'RESOLVED'],
  ];

  for (const existing of nearbyReports) {
    if (existing.category !== newCategory) continue;

    const existingStatus = existing.status || existing.verificationStatus;

    for (const [statusA, statusB] of CONFLICT_PAIRS) {
      if (
        (newStatus === statusA && existingStatus === statusB) ||
        (newStatus === statusB && existingStatus === statusA)
      ) {
        return true;
      }
    }
  }

  return false;
}

// ─── 4. generateLocalBriefing ────────────────────────────────────────────────

/**
 * generateLocalBriefing
 * Generates a personalised text briefing for a user based on their location.
 * Reports are sorted by distance from the user and presented in priority order.
 *
 * @param {Object[]} reports  - Array of report objects with lat/lng fields
 * @param {number}   userLat  - User's current latitude
 * @param {number}   userLng  - User's current longitude
 * @returns {string} Multi-sentence briefing string
 */
function generateLocalBriefing(reports, userLat, userLng) {
  if (!Array.isArray(reports) || reports.length === 0) {
    return 'No active incidents near your location. Stay alert and report anything unusual.';
  }

  // Attach distance to each report
  const withDistance = reports
    .map((r) => {
      const rLat = r.latitude ?? r.lat;
      const rLng = r.longitude ?? r.lng;
      const dist =
        rLat != null && rLng != null
          ? haversine(userLat, userLng, rLat, rLng)
          : Infinity;
      return { ...r, _distanceM: dist };
    })
    .filter((r) => r._distanceM !== Infinity)
    .sort((a, b) => {
      // Sort by severity DESC first, then distance ASC
      const sevDiff = getSeverity(b) - getSeverity(a);
      if (sevDiff !== 0) return sevDiff;
      return a._distanceM - b._distanceM;
    });

  if (withDistance.length === 0) {
    return 'No geo-tagged incidents found near your location.';
  }

  const lines = [];

  // Header
  lines.push(`📍 Local Situation Briefing — ${withDistance.length} active report(s) near you:`);

  // Detail up to top 5
  const top = withDistance.slice(0, 5);
  for (const r of top) {
    const distKm = (r._distanceM / 1000).toFixed(2);
    const distLabel =
      r._distanceM < 1000
        ? `${Math.round(r._distanceM)}m away`
        : `${distKm}km away`;
    const title = r.title || r.category;
    const severity = getSeverity(r);
    const urgencyLabel =
      severity >= 8
        ? '🔴 CRITICAL'
        : severity >= 5
        ? '🟠 HIGH'
        : severity >= 3
        ? '🟡 MODERATE'
        : '🟢 LOW';

    lines.push(`  ${urgencyLabel} | ${title} — ${distLabel}`);
  }

  if (withDistance.length > 5) {
    lines.push(`  ... and ${withDistance.length - 5} more incident(s) in the area.`);
  }

  // Check for any critical emergencies
  const hasEmergency = withDistance.some((r) => EMERGENCY_CATEGORIES.has(r.category));
  if (hasEmergency) {
    lines.push('⚠️  Emergency situation detected nearby. Please exercise caution and follow local authority guidance.');
  }

  return lines.join('\n');
}

// ─── Exports ──────────────────────────────────────────────────────────────────

module.exports = {
  generateAreaSummary,
  clusterReports,
  detectConflicts,
  generateLocalBriefing,
  // Expose haversine for use in other modules
  haversine,
};
