'use strict';

const express = require('express');
const router = express.Router();

const {
  getAllReports,
  updateReport,
  getStats,
  getUsers,
  updateUser,
  flagReport,
} = require('../controllers/adminController');

const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');

// All admin routes require authentication + ADMIN role
router.use(authenticate, authorize('ADMIN'));

// Reports
router.get('/reports', getAllReports);
router.patch('/reports/:id', updateReport);
router.post('/reports/:id/flag', flagReport);

// Stats
router.get('/stats', getStats);

// Users
router.get('/users', getUsers);
router.patch('/users/:id', updateUser);

module.exports = router;
