'use strict';

const express = require('express');
const router = express.Router();

const { getEvents, createEvent, getEvent } = require('../controllers/eventController');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');

// GET /events
router.get('/', getEvents);

// GET /events/:id
router.get('/:id', getEvent);

// POST /events (admin / moderator only)
router.post('/', authenticate, authorize('ADMIN', 'MODERATOR'), createEvent);

module.exports = router;
