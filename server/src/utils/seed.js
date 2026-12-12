// Demo data seeder for LocalVision
// Seeds realistic sample data for demonstration
require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

// Center coordinates for demo - using Ghaziabad, India
const CENTER_LAT = 28.6692;
const CENTER_LNG = 77.4538;

function randomOffset(range = 0.05) {
  return (Math.random() - 0.5) * 2 * range;
}

function futureDate(hours) {
  const d = new Date();
  d.setHours(d.getHours() + hours);
  return d;
}

function pastDate(minutes) {
  const d = new Date();
  d.setMinutes(d.getMinutes() - minutes);
  return d;
}

const demoReports = [
  {
    category: 'ACCIDENT',
    title: 'Road Accident Near Main Market',
    description: 'Two vehicles collided near Main Market junction. Traffic is moving slowly. Police have arrived.',
    severity: 'HIGH',
    crowdLevel: null,
    trafficLevel: 'Heavy',
    roadCondition: 'Partially blocked',
    status: 'ACTIVE',
    confidenceScore: 82,
    verificationStatus: 'CONFIRMED',
    latOffset: 0.012,
    lngOffset: 0.008,
    minutesAgo: 8,
    expiresIn: 3,
  },
  {
    category: 'FLOOD',
    title: 'Waterlogging Near Station Road',
    description: 'Water level around 1 foot. Motorcycles unable to pass. Cars moving very slowly.',
    severity: 'HIGH',
    crowdLevel: null,
    trafficLevel: 'Slow',
    roadCondition: 'Partially flooded',
    status: 'ACTIVE',
    confidenceScore: 76,
    verificationStatus: 'CONFIRMED',
    latOffset: -0.018,
    lngOffset: 0.022,
    minutesAgo: 21,
    expiresIn: 6,
  },
  {
    category: 'FESTIVAL',
    title: 'Annual Navratri Celebration',
    description: 'Large Navratri festival with 2000+ attendees. Roads partially blocked around the venue. Parking is full.',
    severity: 'MEDIUM',
    crowdLevel: 'Very High',
    trafficLevel: 'Heavy',
    roadCondition: 'Partially blocked',
    status: 'ACTIVE',
    confidenceScore: 91,
    verificationStatus: 'CONFIRMED',
    latOffset: 0.032,
    lngOffset: -0.015,
    minutesAgo: 45,
    expiresIn: 4,
  },
  {
    category: 'TRAFFIC',
    title: 'Heavy Traffic at NH-9 Junction',
    description: 'Very heavy traffic on NH-9 near the main roundabout. Average delay of 20-30 minutes. Alternate route via bypass recommended.',
    severity: 'MEDIUM',
    crowdLevel: null,
    trafficLevel: 'Very Heavy',
    roadCondition: 'Open but congested',
    status: 'ACTIVE',
    confidenceScore: 68,
    verificationStatus: 'CONFIRMED',
    latOffset: -0.008,
    lngOffset: -0.025,
    minutesAgo: 12,
    expiresIn: 1,
  },
  {
    category: 'ROAD_BLOCK',
    title: 'Road Closed for Construction',
    description: 'Municipal road repair work in progress. Full road closure. Diversion available via parallel lane.',
    severity: 'MEDIUM',
    crowdLevel: null,
    trafficLevel: 'N/A',
    roadCondition: 'Fully blocked',
    status: 'ACTIVE',
    confidenceScore: 89,
    verificationStatus: 'CONFIRMED',
    latOffset: 0.005,
    lngOffset: 0.035,
    minutesAgo: 120,
    expiresIn: 8,
  },
  {
    category: 'EMERGENCY',
    title: 'Gas Leak Reported',
    description: 'Suspected gas leak near residential colony. Fire department on scene. Residents advised to stay back.',
    severity: 'CRITICAL',
    crowdLevel: null,
    trafficLevel: 'Blocked',
    roadCondition: 'Road blocked by authorities',
    status: 'ACTIVE',
    confidenceScore: 94,
    verificationStatus: 'CONFIRMED',
    latOffset: -0.003,
    lngOffset: 0.012,
    minutesAgo: 5,
    expiresIn: 2,
  },
  {
    category: 'CROWD',
    title: 'Large Crowd at Shopping Mall',
    description: 'Weekend sale causing very high crowd density at main shopping mall. Parking completely full. Long waiting time at entry.',
    severity: 'LOW',
    crowdLevel: 'Very High',
    trafficLevel: 'Heavy',
    roadCondition: 'Congested',
    status: 'ACTIVE',
    confidenceScore: 74,
    verificationStatus: 'CONFIRMED',
    latOffset: 0.025,
    lngOffset: 0.018,
    minutesAgo: 35,
    expiresIn: 2,
  },
  {
    category: 'MEDICAL',
    title: 'Medical Emergency - Ambulance Required',
    description: 'Person collapsed near bus stop. Ambulance has been called. Please keep the road clear.',
    severity: 'CRITICAL',
    crowdLevel: null,
    trafficLevel: 'Normal',
    roadCondition: 'Open',
    status: 'ACTIVE',
    confidenceScore: 55,
    verificationStatus: 'DEVELOPING',
    latOffset: -0.015,
    lngOffset: -0.008,
    minutesAgo: 3,
    expiresIn: 2,
  },
  {
    category: 'WEATHER',
    title: 'Heavy Rain Warning',
    description: 'IMD has issued heavy rain warning. Low-lying areas expected to flood. Avoid unnecessary travel.',
    severity: 'HIGH',
    crowdLevel: null,
    trafficLevel: 'Slow',
    roadCondition: 'Wet and slippery',
    status: 'ACTIVE',
    confidenceScore: 87,
    verificationStatus: 'CONFIRMED',
    latOffset: 0.0,
    lngOffset: 0.0,
    minutesAgo: 60,
    expiresIn: 6,
  },
  {
    category: 'POWER_OUTAGE',
    title: 'Power Outage in Sector 15',
    description: 'Power supply disrupted in Sector 15 area. Electricity department informed. Estimated restoration: 2 hours.',
    severity: 'MEDIUM',
    crowdLevel: null,
    trafficLevel: null,
    roadCondition: null,
    status: 'ACTIVE',
    confidenceScore: 79,
    verificationStatus: 'CONFIRMED',
    latOffset: -0.028,
    lngOffset: 0.033,
    minutesAgo: 90,
    expiresIn: 6,
  },
];

const demoEvents = [
  {
    title: 'Navratri Mela 2024',
    description: 'Annual Navratri festival with cultural programs, food stalls, and devotional music.',
    category: 'FESTIVAL',
    crowdLevel: 'Very High',
    parking: 'Limited',
    roadImpact: 'Heavy',
    isOfficial: false,
    latOffset: 0.032,
    lngOffset: -0.015,
    startHours: -2,
    endHours: 10,
  },
  {
    title: 'Weekly Haat Bazaar',
    description: 'Traditional weekly market with local vendors, fresh produce, and handmade goods.',
    category: 'MARKET',
    crowdLevel: 'High',
    parking: 'Street parking available',
    roadImpact: 'Moderate',
    isOfficial: false,
    latOffset: -0.02,
    lngOffset: 0.04,
    startHours: -3,
    endHours: 5,
  },
  {
    title: 'Marathon - City Run 2024',
    description: 'Annual city marathon. Several roads closed between 6 AM and 11 AM.',
    category: 'SPORTS',
    crowdLevel: 'High',
    parking: 'Limited near start point',
    roadImpact: 'Multiple road closures',
    isOfficial: true,
    latOffset: 0.01,
    lngOffset: 0.02,
    startHours: -1,
    endHours: 4,
  },
];

async function seed() {
  console.log('🌱 Starting database seed...');

  // Clean existing demo data
  await prisma.confirmation.deleteMany({ where: { report: { isDemo: true } } });
  await prisma.notification.deleteMany({ where: { report: { isDemo: true } } });
  await prisma.media.deleteMany({ where: { report: { isDemo: true } } });
  await prisma.report.deleteMany({ where: { isDemo: true } });
  await prisma.event.deleteMany({ where: { isDemo: true } });

  // Create demo users
  const hashedPassword = await bcrypt.hash('demo123456', 10);

  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@nazarlocal.com' },
    update: {},
    create: {
      name: 'Admin User',
      email: 'admin@nazarlocal.com',
      passwordHash: hashedPassword,
      role: 'ADMIN',
      reliabilityScore: 95,
    },
  });

  const demoUser = await prisma.user.upsert({
    where: { email: 'demo@nazarlocal.com' },
    update: {},
    create: {
      name: 'Demo Reporter',
      email: 'demo@nazarlocal.com',
      passwordHash: hashedPassword,
      role: 'USER',
      reliabilityScore: 72,
      reportCount: 15,
      confirmedReports: 12,
    },
  });

  const user2 = await prisma.user.upsert({
    where: { email: 'user2@nazarlocal.com' },
    update: {},
    create: {
      name: 'Priya Sharma',
      email: 'user2@nazarlocal.com',
      passwordHash: hashedPassword,
      role: 'USER',
      reliabilityScore: 68,
      reportCount: 8,
      confirmedReports: 6,
    },
  });

  console.log('✅ Demo users created');

  // Create demo reports
  const createdReports = [];
  for (const r of demoReports) {
    const expiresAt = futureDate(r.expiresIn);
    const createdAt = pastDate(r.minutesAgo);
    const updatedAt = pastDate(Math.max(1, r.minutesAgo - 2));

    const report = await prisma.report.create({
      data: {
        userId: demoUser.id,
        category: r.category,
        title: r.title,
        description: r.description,
        latitude: CENTER_LAT + r.latOffset,
        longitude: CENTER_LNG + r.lngOffset,
        severity: r.severity,
        status: r.status,
        confidenceScore: r.confidenceScore,
        verificationStatus: r.verificationStatus,
        crowdLevel: r.crowdLevel,
        trafficLevel: r.trafficLevel,
        roadCondition: r.roadCondition,
        isDemo: true,
        expiresAt,
        createdAt,
        updatedAt,
      },
    });

    // Add some confirmations
    const confirmCount = Math.floor(r.confidenceScore / 10);
    if (confirmCount > 1) {
      await prisma.confirmation.create({
        data: {
          reportId: report.id,
          userId: adminUser.id,
          type: 'CONFIRM',
        },
      });
    }
    if (confirmCount > 2) {
      await prisma.confirmation.create({
        data: {
          reportId: report.id,
          userId: user2.id,
          type: 'CONFIRM',
        },
      });
    }

    createdReports.push(report);
  }

  console.log(`✅ ${createdReports.length} demo reports created`);

  // Create demo events
  for (const e of demoEvents) {
    await prisma.event.create({
      data: {
        title: e.title,
        description: e.description,
        category: e.category,
        latitude: CENTER_LAT + e.latOffset,
        longitude: CENTER_LNG + e.lngOffset,
        startTime: futureDate(e.startHours),
        endTime: futureDate(e.endHours),
        crowdLevel: e.crowdLevel,
        parking: e.parking,
        roadImpact: e.roadImpact,
        isOfficial: e.isOfficial,
        isDemo: true,
      },
    });
  }

  console.log(`✅ ${demoEvents.length} demo events created`);

  // Create official source
  await prisma.officialSource.upsert({
    where: { id: 'official-traffic-1' },
    update: {},
    create: {
      id: 'official-traffic-1',
      name: 'Ghaziabad Traffic Police',
      organization: 'UP Police',
      type: 'Traffic',
      verificationStatus: 'OFFICIAL',
      contactInfo: '112',
    },
  }).catch(() => {
    // Ignore if already exists with different id format
  });

  console.log('🎉 Database seeded successfully!');
  console.log('\nDemo credentials:');
  console.log('  Admin: admin@nazarlocal.com / demo123456');
  console.log('  User:  demo@nazarlocal.com / demo123456');
  console.log(`\nDemo center: ${CENTER_LAT}, ${CENTER_LNG} (Ghaziabad, India)`);
}

seed()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
