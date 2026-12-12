/**
 * auth.js
 * JWT authentication & role-based authorization middleware for LocalVision.
 */

'use strict';

const jwt = require('jsonwebtoken');

/**
 * authenticate
 * Verifies a Bearer JWT from the Authorization header.
 * On success, attaches the decoded payload to req.user and calls next().
 * On failure, returns 401 JSON error.
 *
 * @type {import('express').RequestHandler}
 */
const authenticate = (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'] || req.headers['Authorization'];

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        status: 401,
        message: 'Access denied. No token provided.',
      });
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        status: 401,
        message: 'Access denied. Malformed authorization header.',
      });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      console.error('[Auth] JWT_SECRET is not set in environment variables.');
      return res.status(500).json({
        success: false,
        status: 500,
        message: 'Server configuration error.',
      });
    }

    const decoded = jwt.verify(token, secret);
    req.user = decoded;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        status: 401,
        message: 'Token expired. Please log in again.',
      });
    }
    if (err.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        status: 401,
        message: 'Invalid token.',
      });
    }
    return res.status(401).json({
      success: false,
      status: 401,
      message: 'Authentication failed.',
    });
  }
};

/**
 * authorize
 * Role-based authorization factory.
 * Must be used AFTER `authenticate` so req.user is available.
 * Returns 403 if the user's role is not in the allowed roles list.
 *
 * @param {...string} roles - Allowed role strings (e.g., 'ADMIN', 'USER')
 * @returns {import('express').RequestHandler}
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        status: 401,
        message: 'Access denied. Not authenticated.',
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        status: 403,
        message: `Access denied. Requires one of: [${roles.join(', ')}].`,
      });
    }

    next();
  };
};

module.exports = { authenticate, authorize };
