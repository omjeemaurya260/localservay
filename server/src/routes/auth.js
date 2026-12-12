/**
 * routes/auth.js
 * Authentication routes for LocalVision.
 *
 * POST   /register  → register a new user
 * POST   /login     → login and get JWT
 * GET    /profile   → get own profile (protected)
 */

'use strict';

const { Router } = require('express');
const { body } = require('express-validator');

const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { authLimiter } = require('../middleware/rateLimiter');

const router = Router();

// ─── Validators ──────────────────────────────────────────────────────────────

const registerValidators = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required.')
    .isLength({ min: 2 })
    .withMessage('Name must be at least 2 characters long.'),

  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required.')
    .isEmail()
    .withMessage('Must be a valid email address.')
    .normalizeEmail(),

  body('password')
    .notEmpty()
    .withMessage('Password is required.')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long.'),
];

// ─── Routes ──────────────────────────────────────────────────────────────────

/**
 * @route   POST /register
 * @desc    Register a new user
 * @access  Public
 */
router.post(
  '/register',
  authLimiter,
  registerValidators,
  validate,
  authController.register
);

/**
 * @route   POST /login
 * @desc    Authenticate user and return JWT
 * @access  Public
 */
router.post(
  '/login',
  authLimiter,
  authController.login
);

/**
 * @route   GET /profile
 * @desc    Get the currently authenticated user's profile
 * @access  Private (JWT required)
 */
router.get(
  '/profile',
  authenticate,
  authController.getProfile
);

module.exports = router;
