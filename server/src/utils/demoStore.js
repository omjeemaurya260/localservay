'use strict';

const { randomUUID } = require('crypto');
const bcrypt = require('bcryptjs');

const now = Date.now();
const demoUser = {
  id: 'demo-user',
  name: 'Demo Observer',
  email: 'demo@nazarlocal.app',
  passwordHash: bcrypt.hashSync('demo1234', 10),
  role: 'ADMIN',
  reliabilityScore: 82,
  reportCount: 4,
  confirmedReports: 21,
  disputedReports: 2,
  createdAt: new Date(now - 14 * 86400000).toISOString(),
  updatedAt: new Date().toISOString(),
};

const officialSources = [
  {
    id: 'official-tp',
    name: 'Ghaziabad Traffic Police',
    organization: 'UP Traffic Directorate',
    type: 'Traffic Enforcement',
    verificationStatus: 'OFFICIAL',
    isVerified: true,
    contactInfo: '112',
    createdAt: new Date(now - 30 * 86400000).toISOString(),
  },
  {
    id: 'official-mc',
    name: 'Ghaziabad Nagar Nigam',
    organization: 'Urban Local Body',
    type: 'Civil Infrastructure',
    verificationStatus: 'OFFICIAL',
    isVerified: true,
    contactInfo: '1800-180-3012',
    createdAt: new Date(now - 60 * 86400000).toISOString(),
  },
];

const officialAlerts = [
  {
    id: 'alert-tp-1',
    sourceId: 'official-tp',
    sourceName: 'Ghaziabad Traffic Police',
    organization: 'UP Traffic Directorate',
    title: 'Traffic Diversion at Central Market & GT Road',
    description: 'Traffic diversion implemented between Ambedkar Road and Old Bus Stand due to evening market rush. Heavy vehicles rerouted via Link Road.',
    category: 'TRAFFIC',
    severity: 'HIGH',
    latitude: 28.6675,
    longitude: 77.442,
    radiusKm: 2.5,
    isVerified: true,
    issuedAt: new Date(now - 35 * 60000).toISOString(),
    expiresAt: new Date(now + 4 * 3600000).toISOString(),
    actionAdvice: 'Use Delhi-Meerut Expressway or Mohan Nagar Link Road to avoid delays.',
    isDemo: true,
  },
];

const reports = [
  {
    id: 'demo-accident',
    userId: 'other-user-1',
    reporterName: 'Nearby commuter',
    reporterReliability: 88,
    category: 'ACCIDENT',
    title: 'Two-vehicle accident near Shipra Mall',
    description: 'Traffic is moving slowly. One lane is partially blocked.',
    latitude: 28.6328,
    longitude: 77.3713,
    severity: 'HIGH',
    status: 'ACTIVE',
    sourceType: 'COMMUNITY',
    lifecycleStage: 'COMMUNITY_CONFIRMED',
    moderationStatus: 'APPROVED',
    locationType: 'EXACT',
    confidenceScore: 84,
    verificationStatus: 'CONFIRMED',
    isDemo: true,
    trafficLevel: 'Heavy',
    roadCondition: 'Partially blocked',
    confirmCount: 8,
    disputeCount: 1,
    resolutionCount: 0,
    evidence: [
      {
        id: 'ev-1',
        type: 'PHOTO',
        url: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=600&auto=format&fit=crop&q=80',
        caption: 'Accident scene near Shipra Mall exit',
      },
    ],
    history: [
      { id: 'h1', action: 'CREATED', timestamp: new Date(now - 22 * 60000).toISOString(), actor: 'Nearby commuter', note: 'Initial sighting' },
      { id: 'h2', action: 'CONFIRMED', timestamp: new Date(now - 14 * 60000).toISOString(), actor: 'Local auto driver', note: 'Single lane blocked' },
    ],
    expiresAt: new Date(now + 2.5 * 3600000).toISOString(),
    createdAt: new Date(now - 22 * 60000).toISOString(),
    updatedAt: new Date(now - 4 * 60000).toISOString(),
  },
  {
    id: 'demo-festival',
    userId: 'other-user-2',
    reporterName: 'Cultural Committee Volunteer',
    reporterReliability: 95,
    category: 'FESTIVAL',
    title: 'Navratri gathering at City Park',
    description: 'Large crowd near the east entrance. Parking is limited.',
    latitude: 28.6411,
    longitude: 77.3891,
    severity: 'MEDIUM',
    status: 'ACTIVE',
    sourceType: 'EVENT_ORGANIZER',
    lifecycleStage: 'DEVELOPING',
    moderationStatus: 'APPROVED',
    locationType: 'EXACT',
    confidenceScore: 76,
    verificationStatus: 'DEVELOPING',
    isDemo: true,
    crowdLevel: 'High',
    roadCondition: 'Partially blocked',
    confirmCount: 8,
    disputeCount: 0,
    resolutionCount: 0,
    expiresAt: new Date(now + 2 * 3600000).toISOString(),
    createdAt: new Date(now - 18 * 60000).toISOString(),
    updatedAt: new Date(now - 5 * 60000).toISOString(),
  },
  {
    id: 'demo-flood',
    userId: 'other-user-3',
    reporterName: 'Station vendor',
    reporterReliability: 92,
    category: 'FLOOD',
    title: 'Waterlogging on Station Road',
    description: 'Water is around 30 cm deep. Cars are turning back at the underpass.',
    latitude: 28.6692,
    longitude: 77.4538,
    severity: 'HIGH',
    status: 'ACTIVE',
    sourceType: 'COMMUNITY',
    lifecycleStage: 'COMMUNITY_CONFIRMED',
    moderationStatus: 'APPROVED',
    locationType: 'APPROXIMATE',
    confidenceScore: 91,
    verificationStatus: 'CONFIRMED',
    isDemo: true,
    trafficLevel: 'Slow',
    roadCondition: 'Avoid if possible',
    confirmCount: 17,
    disputeCount: 2,
    resolutionCount: 5,
    resolutionReason: '5 users report that the road is clear and pumps deployed',
    evidence: [
      {
        id: 'ev-flood',
        type: 'PHOTO',
        url: 'https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?w=600&auto=format&fit=crop&q=80',
        caption: 'Station road waterlogging',
      },
    ],
    expiresAt: new Date(now + 4 * 3600000).toISOString(),
    createdAt: new Date(now - 32 * 60000).toISOString(),
    updatedAt: new Date(now - 9 * 60000).toISOString(),
  },
  {
    id: 'demo-traffic',
    userId: 'other-user-4',
    reporterName: 'Daily commuter',
    reporterReliability: 74,
    category: 'TRAFFIC',
    title: 'Heavy traffic on NH-24',
    description: 'A queue is building towards the toll plaza.',
    latitude: 28.6755,
    longitude: 77.4382,
    severity: 'MEDIUM',
    status: 'ACTIVE',
    sourceType: 'COMMUNITY',
    lifecycleStage: 'DEVELOPING',
    moderationStatus: 'APPROVED',
    locationType: 'APPROXIMATE',
    confidenceScore: 68,
    verificationStatus: 'DEVELOPING',
    isDemo: true,
    trafficLevel: 'Heavy',
    confirmCount: 6,
    disputeCount: 1,
    resolutionCount: 0,
    expiresAt: new Date(now + 45 * 60000).toISOString(),
    createdAt: new Date(now - 41 * 60000).toISOString(),
    updatedAt: new Date(now - 12 * 60000).toISOString(),
  },
  {
    id: 'demo-fire',
    userId: 'other-user-5',
    reporterName: 'Industrial unit supervisor',
    reporterReliability: 80,
    category: 'FIRE',
    title: 'Smoke reported near Industrial Area',
    description: 'Fire services are reportedly on the way. Keep clear of the west gate.',
    latitude: 28.691,
    longitude: 77.421,
    severity: 'CRITICAL',
    status: 'ACTIVE',
    sourceType: 'COMMUNITY',
    lifecycleStage: 'DEVELOPING',
    moderationStatus: 'APPROVED',
    locationType: 'EXACT',
    confidenceScore: 59,
    verificationStatus: 'DEVELOPING',
    isDemo: true,
    confirmCount: 4,
    disputeCount: 0,
    resolutionCount: 0,
    expiresAt: new Date(now + 90 * 60000).toISOString(),
    createdAt: new Date(now - 9 * 60000).toISOString(),
    updatedAt: new Date(now - 4 * 60000).toISOString(),
  },
  {
    id: 'demo-road',
    userId: 'other-user-6',
    category: 'ROAD_BLOCK',
    title: 'Construction blocking service lane',
    description: 'Use the parallel road until the barrier is removed.',
    latitude: 28.657,
    longitude: 77.407,
    severity: 'LOW',
    status: 'ACTIVE',
    sourceType: 'COMMUNITY',
    lifecycleStage: 'DEVELOPING',
    moderationStatus: 'APPROVED',
    locationType: 'EXACT',
    confidenceScore: 63,
    verificationStatus: 'DEVELOPING',
    isDemo: true,
    roadCondition: 'Blocked',
    confirmCount: 5,
    disputeCount: 0,
    resolutionCount: 0,
    expiresAt: new Date(now + 6 * 3600000).toISOString(),
    createdAt: new Date(now - 54 * 60000).toISOString(),
    updatedAt: new Date(now - 20 * 60000).toISOString(),
  },
];

const events = [
  {
    id: 'event-1',
    title: 'Navratri community celebration',
    description: 'Evening gathering with food stalls and live music.',
    category: 'FESTIVAL',
    latitude: 28.6411,
    longitude: 77.3891,
    startTime: new Date(now - 3600000).toISOString(),
    endTime: new Date(now + 4 * 3600000).toISOString(),
    crowdLevel: 'High',
    parking: 'Limited',
    roadImpact: 'Partial closure',
    isOfficial: false,
    isDemo: true,
    sourceType: 'EVENT_ORGANIZER',
    createdAt: new Date(now - 3600000).toISOString(),
  },
  {
    id: 'event-2',
    title: 'Sunday farmers market',
    description: 'Local produce and artisan market at Community Ground.',
    category: 'MARKET',
    latitude: 28.662,
    longitude: 77.42,
    startTime: new Date(now + 3600000).toISOString(),
    endTime: new Date(now + 7 * 3600000).toISOString(),
    crowdLevel: 'Moderate',
    parking: 'Available nearby',
    roadImpact: 'No major impact',
    isOfficial: true,
    isDemo: true,
    sourceType: 'OFFICIAL',
    createdAt: new Date(now - 2 * 3600000).toISOString(),
  },
];

const notifications = [];
const users = [demoUser];
const demoEnabled = process.env.DEMO_MODE !== 'false';

function publicUser(user) {
  const { passwordHash, ...safe } = user;
  return safe;
}

function enrichReport(report, lat, lng) {
  const result = { ...report, user: publicUser(demoUser) };
  if (lat !== undefined && lng !== undefined) {
    result.distance = distanceKm(Number(lat), Number(lng), report.latitude, report.longitude);
  }
  return result;
}

function distanceKm(lat1, lng1, lat2, lng2) {
  const toRad = (value) => (value * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function addReport(input, userId = demoUser.id) {
  const created = {
    id: randomUUID(),
    userId,
    ...input,
    status: 'ACTIVE',
    sourceType: input.sourceType || 'COMMUNITY',
    lifecycleStage: 'NEW',
    moderationStatus: 'APPROVED',
    locationType: input.locationType || 'APPROXIMATE',
    confidenceScore: input.evidence?.length ? 45 : 30,
    verificationStatus: 'UNVERIFIED',
    isDemo: true,
    confirmCount: 0,
    disputeCount: 0,
    resolutionCount: 0,
    history: [
      {
        id: `h-${Date.now()}`,
        action: 'CREATED',
        timestamp: new Date().toISOString(),
        actor: 'Nearby Community Member',
        note: 'Report created',
      },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  reports.unshift(created);
  return enrichReport(created);
}

function findUser(email) {
  return users.find((user) => user.email === email);
}

function getUser(id) {
  return users.find((user) => user.id === id);
}

module.exports = {
  demoEnabled,
  demoUser,
  users,
  reports,
  events,
  officialSources,
  officialAlerts,
  notifications,
  publicUser,
  enrichReport,
  distanceKm,
  addReport,
  findUser,
  getUser,
};
