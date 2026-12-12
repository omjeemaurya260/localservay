/**
 * rateLimiter.js
 * Rate-limiting middleware instances for LocalVision.
 * Uses express-rate-limit to throttle requests per IP.
 */

'use strict';

const rateLimit = require('express-rate-limit');

/**
 * General API limiter — 100 requests per 15 minutes per IP.
 */
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  standardHeaders: true,  // Return rate limit info in RateLimit-* headers
  legacyHeaders: false,   // Disable X-RateLimit-* headers
  message: {
    success: false,
    status: 429,
    message: 'Too many requests. Please try again after 15 minutes.',
  },
  handler(req, res, next, options) {
    res.status(options.statusCode).json(options.message);
  },
});

/**
 * Report submission limiter — 5 report submissions per hour per IP.
 */
const reportLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    status: 429,
    message: 'Report submission limit reached. You can submit up to 5 reports per hour.',
  },
  handler(req, res, next, options) {
    res.status(options.statusCode).json(options.message);
  },
});

/**
 * Auth route limiter — 10 requests per 15 minutes per IP.
 * Protects login / register endpoints from brute-force attacks.
 */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    status: 429,
    message: 'Too many authentication attempts. Please try again after 15 minutes.',
  },
  handler(req, res, next, options) {
    res.status(options.statusCode).json(options.message);
  },
});

module.exports = { apiLimiter, reportLimiter, authLimiter };
