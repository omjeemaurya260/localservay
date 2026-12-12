'use strict';
const express = require('express');
const router = express.Router();
const prisma = require('../utils/prismaClient');
const demoStore = require('../utils/demoStore');
const aiService = require('../services/aiService');
router.get('/', async (req, res) => { const lat = Number(req.query.lat); const lng = Number(req.query.lng); const radius = Number(req.query.radius ?? 5); if (!Number.isFinite(lat) || !Number.isFinite(lng) || !Number.isFinite(radius)) return res.status(400).json({ success: false, message: 'lat, lng, and radius must be valid numbers' }); if (demoStore.demoEnabled) { const reports = demoStore.reports.filter((report) => report.status === 'ACTIVE' && demoStore.distanceKm(lat, lng, report.latitude, report.longitude) <= radius); const summary = aiService.generateAreaSummary(reports); return res.json({ success: true, summary: summary.summary, data: { ...summary, reportCount: reports.length, radius, center: { lat, lng } } }); } const reports = await prisma.report.findMany({ where: { status: 'ACTIVE' } }); const nearby = reports.filter((report) => demoStore.distanceKm(lat, lng, report.latitude, report.longitude) <= radius); const summary = aiService.generateAreaSummary(nearby); return res.json({ success: true, summary: summary.summary, data: { ...summary, reportCount: nearby.length, radius, center: { lat, lng } } }); });
module.exports = router;
