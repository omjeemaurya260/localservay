'use strict';

const { validationResult } = require('express-validator');
const prisma = require('../utils/prismaClient');
const demoStore = require('../utils/demoStore');

const expiryHours = {
  TRAFFIC: 1,
  ACCIDENT: 3,
  CROWD: 2,
  FESTIVAL: 4,
  ROAD_BLOCK: 8,
  EMERGENCY: 2,
  FLOOD: 6,
  FIRE: 2,
  MEDICAL: 2,
  WEATHER: 6,
  INFRASTRUCTURE: 12,
  SAFETY: 3,
  OTHER: 3,
};

function expiresAt(category) {
  return new Date(Date.now() + (expiryHours[category] ?? 3) * 3600000);
}

function haversine(lat1, lng1, lat2, lng2) {
  return demoStore.distanceKm(lat1, lng1, lat2, lng2);
}

function filterReports(reports, query) {
  const { category, severity, status = 'ACTIVE', time, lat, lng, radius, lifecycleStage, sourceType } = query;
  let result = reports.filter(
    (report) =>
      (!status || report.status === status) &&
      (!category || category === 'ALL' || report.category === category) &&
      (!severity || severity === 'ALL' || report.severity === severity) &&
      (!lifecycleStage || lifecycleStage === 'ALL' || report.lifecycleStage === lifecycleStage) &&
      (!sourceType || sourceType === 'ALL' || report.sourceType === sourceType) &&
      report.moderationStatus !== 'REMOVED'
  );

  if (time) {
    const minutes = { '15min': 15, '1h': 60, '6h': 360, today: 1440 }[time];
    if (minutes) {
      result = result.filter(
        (report) => Date.now() - new Date(report.createdAt).getTime() <= minutes * 60000
      );
    }
  }

  if (lat !== undefined && lng !== undefined) {
    result = result.map((report) => ({
      ...report,
      distance: haversine(Number(lat), Number(lng), report.latitude, report.longitude),
    }));
    if (radius) {
      result = result.filter((report) => report.distance <= Number(radius)).sort((a, b) => a.distance - b.distance);
    }
  }

  return result;
}

function responseReport(report, lat, lng) {
  return demoStore.enrichReport(report, lat, lng);
}

async function getReports(req, res) {
  try {
    if (demoStore.demoEnabled) {
      const reports = filterReports(demoStore.reports, req.query).map((report) =>
        responseReport(report, req.query.lat, req.query.lng)
      );
      return res.json({
        success: true,
        reports,
        data: reports,
        total: reports.length,
        pagination: { page: 1, limit: reports.length, total: reports.length, pages: 1 },
      });
    }

    const { category, severity, status = 'ACTIVE', time, page = 1, limit = 20 } = req.query;
    const where = { status };
    if (category && category !== 'ALL') where.category = category;
    if (severity && severity !== 'ALL') where.severity = severity;
    if (time) {
      const minutes = { '15min': 15, '1h': 60, '6h': 360, today: 1440 }[time];
      if (minutes) where.createdAt = { gte: new Date(Date.now() - minutes * 60000) };
    }

    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.min(100, Math.max(1, Number(limit)));

    const [total, data] = await Promise.all([
      prisma.report.count({ where }),
      prisma.report.findMany({
        where,
        skip: (pageNum - 1) * limitNum,
        take: limitNum,
        orderBy: { createdAt: 'desc' },
        include: { user: true, media: true, confirmations: true },
      }),
    ]);

    return res.json({
      success: true,
      reports: data,
      data,
      total,
      pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) },
    });
  } catch (error) {
    console.error('getReports error:', error);
    return res.status(500).json({ success: false, message: 'Unable to load reports.' });
  }
}

async function getNearbyReports(req, res) {
  const reports = filterReports(demoStore.reports, { ...req.query, radius: req.query.radius ?? 5 }).map((report) =>
    responseReport(report, req.query.lat, req.query.lng)
  );
  return res.json({ success: true, reports, data: reports });
}

async function createReport(req, res) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json({ success: false, errors: errors.array() });

    const {
      title,
      description = '',
      category,
      severity = 'MEDIUM',
      latitude,
      longitude,
      crowdLevel,
      roadCondition,
      trafficLevel,
      locationType = 'APPROXIMATE',
      sourceType = 'COMMUNITY',
      evidence = [],
    } = req.body;

    if (demoStore.demoEnabled) {
      const report = demoStore.addReport(
        {
          title,
          description,
          category,
          severity,
          latitude: Number(latitude),
          longitude: Number(longitude),
          crowdLevel,
          roadCondition,
          trafficLevel,
          locationType,
          sourceType,
          evidence,
          expiresAt: expiresAt(category),
        },
        req.user.id
      );

      req.app.get('io')?.emit('new_report', report);
      return res.status(201).json({ success: true, report, data: report });
    }

    const report = await prisma.report.create({
      data: {
        title,
        description,
        category,
        severity,
        latitude: Number(latitude),
        longitude: Number(longitude),
        crowdLevel,
        roadCondition,
        trafficLevel,
        locationType,
        sourceType,
        userId: req.user.id,
        expiresAt: expiresAt(category),
      },
      include: { user: true },
    });

    req.app.get('io')?.emit('new_report', report);
    return res.status(201).json({ success: true, report, data: report });
  } catch (error) {
    console.error('createReport error:', error);
    return res.status(500).json({ success: false, message: 'Unable to create report.' });
  }
}

async function getReport(req, res) {
  if (demoStore.demoEnabled) {
    const report = demoStore.reports.find((item) => item.id === req.params.id);
    return report
      ? res.json({ success: true, report: responseReport(report, req.query.lat, req.query.lng), data: responseReport(report, req.query.lat, req.query.lng) })
      : res.status(404).json({ success: false, message: 'Report not found' });
  }

  const report = await prisma.report.findUnique({
    where: { id: req.params.id },
    include: { user: true, media: true, confirmations: true },
  });
  return report
    ? res.json({ success: true, report, data: report })
    : res.status(404).json({ success: false, message: 'Report not found' });
}

async function updateReport(req, res) {
  const report = demoStore.reports.find((item) => item.id === req.params.id);
  if (demoStore.demoEnabled) {
    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });
    Object.assign(report, req.body, { updatedAt: new Date().toISOString() });
    return res.json({ success: true, report, data: report });
  }

  const existing = await prisma.report.findUnique({ where: { id: req.params.id } });
  if (!existing) return res.status(404).json({ success: false, message: 'Report not found' });
  if (existing.userId !== req.user.id && !['ADMIN', 'MODERATOR'].includes(req.user.role)) {
    return res.status(403).json({ success: false, message: 'Forbidden' });
  }

  const allowed = ['title', 'description', 'severity', 'status', 'crowdLevel', 'roadCondition', 'trafficLevel'];
  const data = Object.fromEntries(allowed.filter((f) => req.body[f] !== undefined).map((f) => [f, req.body[f]]));
  const updated = await prisma.report.update({ where: { id: req.params.id }, data });
  return res.json({ success: true, report: updated, data: updated });
}

async function deleteReport(req, res) {
  if (demoStore.demoEnabled) {
    const index = demoStore.reports.findIndex((item) => item.id === req.params.id);
    if (index < 0) return res.status(404).json({ success: false, message: 'Report not found' });
    demoStore.reports.splice(index, 1);
    return res.json({ success: true });
  }

  await prisma.report.delete({ where: { id: req.params.id } });
  return res.json({ success: true });
}

async function vote(req, res, type) {
  const report = demoStore.reports.find((item) => item.id === req.params.id);
  if (demoStore.demoEnabled) {
    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });

    // Prevent self-confirmation
    if (report.userId === req.user.id) {
      return res.status(400).json({ success: false, message: 'You cannot vote on your own report.' });
    }

    const key = `${req.user.id}:${report.id}`;
    report._votes ??= {};

    if (report._votes[key] === type) {
      return res.json({ success: true, report, data: report, message: 'Already recorded' });
    }

    const previous = report._votes[key];
    if (previous === 'CONFIRM') report.confirmCount = Math.max(0, (report.confirmCount || 0) - 1);
    if (previous === 'DISPUTE') report.disputeCount = Math.max(0, (report.disputeCount || 0) - 1);

    report._votes[key] = type;
    if (type === 'CONFIRM') report.confirmCount = (report.confirmCount || 0) + 1;
    if (type === 'DISPUTE') report.disputeCount = (report.disputeCount || 0) + 1;

    // Recalculate confidence
    const total = (report.confirmCount || 0) + (report.disputeCount || 0);
    const score = Math.round(30 + ((report.confirmCount || 0) / Math.max(1, total)) * 65);
    report.confidenceScore = Math.max(10, Math.min(96, score));

    if (report.confirmCount >= 3 && report.confidenceScore >= 75) {
      report.lifecycleStage = 'COMMUNITY_CONFIRMED';
      report.verificationStatus = 'CONFIRMED';
    } else if (report.confirmCount > 0 || report.disputeCount > 0) {
      report.lifecycleStage = 'DEVELOPING';
      report.verificationStatus = report.disputeCount > report.confirmCount ? 'DISPUTED' : 'DEVELOPING';
    }

    report.updatedAt = new Date().toISOString();
    req.app.get('io')?.emit('report_updated', report);
    return res.json({ success: true, report, data: report });
  }

  // Database mode: Enforce unique constraint [reportId, userId]
  const existing = await prisma.confirmation.findUnique({
    where: { reportId_userId: { reportId: req.params.id, userId: req.user.id } },
  });

  const updated = await prisma.confirmation.upsert({
    where: { reportId_userId: { reportId: req.params.id, userId: req.user.id } },
    update: { type },
    create: { reportId: req.params.id, userId: req.user.id, type },
  });

  return res.json({ success: true, confirmation: updated, previous: existing?.type ?? null });
}

const confirmReport = (req, res) => vote(req, res, 'CONFIRM');
const disputeReport = (req, res) => vote(req, res, 'DISPUTE');

async function resolveReport(req, res) {
  const reason = req.body?.reason || 'Road is clear';
  const report = demoStore.reports.find((item) => item.id === req.params.id);

  if (demoStore.demoEnabled) {
    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });

    report.resolutionCount = (report.resolutionCount || 0) + 1;
    report.resolutionReason = `${report.resolutionCount} users report that ${reason.toLowerCase()}`;

    if (report.resolutionCount >= 3 || req.user.role === 'ADMIN') {
      report.status = 'RESOLVED';
      report.lifecycleStage = 'RESOLVED';
    }

    report.updatedAt = new Date().toISOString();
    req.app.get('io')?.emit('report_updated', report);
    return res.json({ success: true, report, data: report });
  }

  const updated = await prisma.report.update({
    where: { id: req.params.id },
    data: { status: 'RESOLVED', resolutionCount: { increment: 1 }, resolutionReason: reason },
  });
  return res.json({ success: true, report: updated, data: updated });
}

module.exports = {
  getReports,
  getNearbyReports,
  createReport,
  getReport,
  updateReport,
  deleteReport,
  confirmReport,
  disputeReport,
  resolveReport,
};
