'use strict';

const express = require('express');
const { body, query } = require('express-validator');
const router = express.Router();

const {
  getReports,
  getNearbyReports,
  createReport,
  getReport,
  updateReport,
  deleteReport,
  confirmReport,
  disputeReport,
  resolveReport,
} = require('../controllers/reportController');

const { authenticate } = require('../middleware/auth');
const { reportLimiter } = require('../middleware/rateLimiter');

// ---------------------------------------------------------------------------
// Validation chains
// ---------------------------------------------------------------------------
const createReportValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ max: 200 })
    .withMessage('Title must be under 200 characters'),
  body('category')
    .notEmpty()
    .withMessage('Category is required')
    .isIn([
      'EMERGENCY', 'ACCIDENT', 'FIRE', 'FLOOD', 'ROAD_BLOCK', 'TRAFFIC',
      'MEDICAL', 'SAFETY', 'FESTIVAL', 'EVENT', 'CROWD', 'WEATHER',
      'INFRASTRUCTURE', 'MISSING_PERSON', 'POWER_OUTAGE', 'WATER_SUPPLY',
      'CONSTRUCTION', 'NATURAL_DISASTER', 'SUSPICIOUS', 'POLITICAL_GATHERING',
      'RELIGIOUS_GATHERING', 'PARKING', 'OTHER',
    ])
    .withMessage('Invalid category'),
  body('latitude')
    .notEmpty()
    .withMessage('Latitude is required')
    .isFloat({ min: -90, max: 90 })
    .withMessage('Latitude must be between -90 and 90'),
  body('longitude')
    .notEmpty()
    .withMessage('Longitude is required')
    .isFloat({ min: -180, max: 180 })
    .withMessage('Longitude must be between -180 and 180'),
];

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------

// GET /reports?category=&severity=&status=&lat=&lng=&radius=&time=&page=&limit=
router.get('/', getReports);

// GET /reports/nearby?lat=&lng=&radius=
router.get('/nearby', getNearbyReports);

// POST /reports (rate-limited + authenticated + validated)
router.post('/', reportLimiter, authenticate, createReportValidation, createReport);

// GET /reports/:id?lat=&lng=
router.get('/:id', getReport);

// PATCH /reports/:id (owner or admin)
router.patch('/:id', authenticate, updateReport);

// DELETE /reports/:id (owner or admin)
router.delete('/:id', authenticate, deleteReport);

// POST /reports/:id/confirm
router.post('/:id/confirm', authenticate, confirmReport);

// POST /reports/:id/dispute
router.post('/:id/dispute', authenticate, disputeReport);

// POST /reports/:id/resolve
router.post('/:id/resolve', authenticate, resolveReport);

module.exports = router;
