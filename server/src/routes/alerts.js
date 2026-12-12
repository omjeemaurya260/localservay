'use strict';

const express = require('express');
const router = express.Router();
const prisma = require('../utils/prismaClient');
const demoStore = require('../utils/demoStore');

router.get('/', async (req, res) => {
  if (demoStore.demoEnabled) {
    const data = demoStore.reports.filter(
      (report) => report.status === 'ACTIVE' && ['CRITICAL', 'HIGH'].includes(report.severity)
    );
    return res.json({ success: true, alerts: data.map(demoStore.enrichReport), data, count: data.length });
  }

  const data = await prisma.report.findMany({
    where: { status: 'ACTIVE', severity: { in: ['CRITICAL', 'HIGH'] } },
    orderBy: { createdAt: 'desc' },
    include: { user: true, _count: { select: { confirmations: true } } },
  });
  return res.json({ success: true, alerts: data, data, count: data.length });
});

router.get('/official', async (req, res) => {
  if (demoStore.demoEnabled) {
    return res.json({ success: true, alerts: demoStore.officialAlerts || [] });
  }

  try {
    const alerts = await prisma.officialAlert.findMany({
      where: { isVerified: true, expiresAt: { gt: new Date() } },
      include: { source: true },
      orderBy: { issuedAt: 'desc' },
    });
    return res.json({ success: true, alerts });
  } catch (err) {
    console.error('Error fetching official alerts:', err);
    return res.json({ success: true, alerts: demoStore.officialAlerts || [] });
  }
});

module.exports = router;
