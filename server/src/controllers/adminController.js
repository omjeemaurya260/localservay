'use strict';

const prisma = require('../utils/prismaClient');
const demoStore = require('../utils/demoStore');

// ---------------------------------------------------------------------------
// GET /admin/reports  – paginated, filterable by status
// ---------------------------------------------------------------------------
async function getAllReports(req, res) {
  try {
    if (demoStore.demoEnabled) {
      const data = demoStore.reports.map(demoStore.enrichReport);
      return res.json({ success: true, reports: data, data, total: data.length, pagination: { page: 1, limit: data.length, total: data.length, pages: 1 } });
    }
    const { status, page = 1, limit = 20, category, severity, userId } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    const where = {};
    if (status) where.status = status;
    if (category) where.category = category;
    if (severity) where.severity = severity;
    if (userId) where.userId = userId;

    const [total, reports] = await Promise.all([
      prisma.report.count({ where }),
      prisma.report.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: {
              id: true,
              username: true,
              email: true,
              role: true,
              reliabilityScore: true,
            },
          },
          _count: { select: { confirmations: true, media: true } },
        },
      }),
    ]);

    res.json({
      success: true,
      data: reports,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (err) {
    console.error('admin.getAllReports error:', err);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
}

// ---------------------------------------------------------------------------
// PATCH /admin/reports/:id  – admin can change status / verificationStatus
// ---------------------------------------------------------------------------
async function updateReport(req, res) {
  try {
    if (demoStore.demoEnabled) {
      const report = demoStore.reports.find((item) => item.id === req.params.id);
      if (!report) return res.status(404).json({ success: false, message: 'Report not found' });
      Object.assign(report, req.body, { updatedAt: new Date().toISOString() });
      return res.json({ success: true, report, data: report });
    }
    const { id } = req.params;
    const { status, verificationStatus, severity, confidence } = req.body;

    const existing = await prisma.report.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }

    const data = {};
    if (status !== undefined) data.status = status;
    if (verificationStatus !== undefined) data.verificationStatus = verificationStatus;
    if (severity !== undefined) data.severity = severity;
    if (confidence !== undefined) data.confidence = parseInt(confidence, 10);

    const updated = await prisma.report.update({ where: { id }, data });
    res.json({ success: true, data: updated });
  } catch (err) {
    console.error('admin.updateReport error:', err);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
}

// ---------------------------------------------------------------------------
// GET /admin/stats
// ---------------------------------------------------------------------------
async function getStats(req, res) {
  try {
    if (demoStore.demoEnabled) {
      const data = {
        totalReports: demoStore.reports.length,
        activeReports: demoStore.reports.filter((item) => item.status === 'ACTIVE').length,
        criticalReports: demoStore.reports.filter((item) => item.status === 'ACTIVE' && item.severity === 'CRITICAL').length,
        resolvedReports: demoStore.reports.filter((item) => item.status === 'RESOLVED').length,
        totalUsers: demoStore.users.length,
        reportsToday: demoStore.reports.filter((item) => new Date(item.createdAt).toDateString() === new Date().toDateString()).length,
        pendingModeration: demoStore.reports.filter((item) => item.verificationStatus === 'UNVERIFIED').length,
        disputedReports: demoStore.reports.filter((item) => item.disputeCount > 0).length,
      };
      return res.json({ success: true, stats: data, data });
    }
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const [
      totalReports,
      activeReports,
      criticalReports,
      resolvedReports,
      totalUsers,
      reportsToday,
      pendingModeration,
      disputedReports,
    ] = await Promise.all([
      prisma.report.count(),
      prisma.report.count({ where: { status: 'ACTIVE' } }),
      prisma.report.count({ where: { severity: 'CRITICAL', status: 'ACTIVE' } }),
      prisma.report.count({ where: { status: 'RESOLVED' } }),
      prisma.user.count(),
      prisma.report.count({ where: { createdAt: { gte: todayStart } } }),
      prisma.report.count({ where: { verificationStatus: 'UNVERIFIED', status: 'ACTIVE' } }),
      prisma.report.count({
        where: {
          confirmations: {
            some: { type: 'DISPUTE' },
          },
        },
      }),
    ]);

    res.json({
      success: true,
      data: {
        totalReports,
        activeReports,
        criticalReports,
        resolvedReports,
        totalUsers,
        reportsToday,
        pendingModeration,
        disputedReports,
      },
    });
  } catch (err) {
    console.error('admin.getStats error:', err);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
}

// ---------------------------------------------------------------------------
// GET /admin/users  – list users without passwordHash
// ---------------------------------------------------------------------------
async function getUsers(req, res) {
  try {
    if (demoStore.demoEnabled) {
      const data = demoStore.users.map(demoStore.publicUser);
      return res.json({ success: true, users: data, data, total: data.length, pagination: { page: 1, limit: data.length, total: data.length, pages: 1 } });
    }
    const { page = 1, limit = 20, role, search } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    const where = {};
    if (role) where.role = role;
    if (search) {
      where.OR = [
        { username: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [total, users] = await Promise.all([
      prisma.user.count({ where }),
      prisma.user.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          username: true,
          email: true,
          role: true,
          reliabilityScore: true,
          profileImage: true,
          isActive: true,
          createdAt: true,
          updatedAt: true,
          _count: { select: { reports: true } },
        },
      }),
    ]);

    res.json({
      success: true,
      data: users,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (err) {
    console.error('admin.getUsers error:', err);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
}

// ---------------------------------------------------------------------------
// PATCH /admin/users/:id  – update role (or isActive)
// ---------------------------------------------------------------------------
async function updateUser(req, res) {
  try {
    if (demoStore.demoEnabled) {
      const user = demoStore.getUser(req.params.id);
      if (!user) return res.status(404).json({ success: false, message: 'User not found' });
      Object.assign(user, req.body, { updatedAt: new Date().toISOString() });
      return res.json({ success: true, user: demoStore.publicUser(user), data: demoStore.publicUser(user) });
    }
    const { id } = req.params;
    const { role, isActive } = req.body;

    const existing = await prisma.user.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const data = {};
    if (role !== undefined) data.role = role;
    if (isActive !== undefined) data.isActive = Boolean(isActive);

    const updated = await prisma.user.update({
      where: { id },
      data,
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        reliabilityScore: true,
        isActive: true,
        updatedAt: true,
      },
    });

    res.json({ success: true, data: updated });
  } catch (err) {
    console.error('admin.updateUser error:', err);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
}

// ---------------------------------------------------------------------------
// POST /admin/reports/:id/flag  – mark report as REMOVED with reason
// ---------------------------------------------------------------------------
async function flagReport(req, res) {
  try {
    if (demoStore.demoEnabled) {
      const report = demoStore.reports.find((item) => item.id === req.params.id);
      if (!report) return res.status(404).json({ success: false, message: 'Report not found' });
      report.status = 'REMOVED';
      report.flagReason = req.body.reason || 'Flagged by admin';
      return res.json({ success: true, report, data: report });
    }
    const { id } = req.params;
    const { reason } = req.body;

    const existing = await prisma.report.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }

    const updated = await prisma.report.update({
      where: { id },
      data: {
        status: 'REMOVED',
        flagReason: reason || 'Flagged by admin',
        flaggedAt: new Date(),
        flaggedById: req.user.id,
      },
    });

    // Optionally notify the report author
    await prisma.notification.create({
      data: {
        userId: existing.userId,
        type: 'REPORT_FLAGGED',
        title: 'Your report was removed',
        message: reason || 'Your report was removed by a moderator.',
        referenceId: id,
        referenceType: 'REPORT',
      },
    }).catch(() => {}); // non-critical

    res.json({ success: true, data: updated });
  } catch (err) {
    console.error('admin.flagReport error:', err);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
}

module.exports = {
  getAllReports,
  updateReport,
  getStats,
  getUsers,
  updateUser,
  flagReport,
};
