/**
 * authController.js
 * Authentication controller for LocalVision.
 * Handles user registration, login, and profile retrieval.
 */

'use strict';

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../utils/prismaClient');
const demoStore = require('../utils/demoStore');

const SALT_ROUNDS = 10;
const JWT_EXPIRES_IN = '7d';

/**
 * Helper: create a signed JWT for the given user record.
 * @param {Object} user - Prisma user object
 * @returns {string} Signed JWT
 */
function createToken(user) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET is not configured.');

  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    },
    secret,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

/**
 * Helper: strip sensitive fields from a user object before returning to client.
 * @param {Object} user - Raw Prisma user object
 * @returns {Object} Safe user object (no passwordHash)
 */
function sanitizeUser(user) {
  const { passwordHash, ...safe } = user;
  return safe;
}

/**
 * register
 * POST /api/auth/register
 * Creates a new user account.
 *
 * Body: { name, email, password }
 * Returns: { user, token }
 */
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (demoStore.demoEnabled) {
      if (demoStore.findUser(email)) {
        return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
      }
      const user = {
        id: `demo-user-${Date.now()}`,
        name,
        email,
        passwordHash: await bcrypt.hash(password, SALT_ROUNDS),
        role: 'USER',
        reliabilityScore: 50,
        reportCount: 0,
        confirmedReports: 0,
        disputedReports: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      demoStore.users.push(user);
      return res.status(201).json({ success: true, token: createToken(user), user: sanitizeUser(user) });
    }

    // Check for existing user
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        status: 409,
        message: 'An account with this email already exists.',
      });
    }

    // Hash the password
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    // Create the user
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
      },
    });

    const token = createToken(user);

    return res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    console.error('[authController.register]', err);
    return res.status(500).json({
      success: false,
      status: 500,
      message: 'Registration failed. Please try again.',
    });
  }
};

/**
 * login
 * POST /api/auth/login
 * Authenticates an existing user.
 *
 * Body: { email, password }
 * Returns: { user, token }
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (demoStore.demoEnabled) {
      const user = demoStore.findUser(email);
      if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
        return res.status(401).json({ success: false, message: 'Invalid email or password.' });
      }
      return res.json({ success: true, token: createToken(user), user: sanitizeUser(user) });
    }

    // Look up user
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(401).json({
        success: false,
        status: 401,
        message: 'Invalid email or password.',
      });
    }

    // Compare password
    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        status: 401,
        message: 'Invalid email or password.',
      });
    }

    const token = createToken(user);

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    console.error('[authController.login]', err);
    return res.status(500).json({
      success: false,
      status: 500,
      message: 'Login failed. Please try again.',
    });
  }
};

/**
 * getProfile
 * GET /api/auth/profile
 * Returns the authenticated user's full profile from DB.
 * Requires `authenticate` middleware — req.user.id is set from JWT.
 */
const getProfile = async (req, res) => {
  try {
    if (demoStore.demoEnabled) {
      const user = demoStore.getUser(req.user.id);
      return user ? res.json({ success: true, user: demoStore.publicUser(user) }) : res.status(404).json({ success: false, message: 'User not found.' });
    }
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        status: 404,
        message: 'User not found.',
      });
    }

    return res.status(200).json({
      success: true,
      user: sanitizeUser(user),
    });
  } catch (err) {
    console.error('[authController.getProfile]', err);
    return res.status(500).json({
      success: false,
      status: 500,
      message: 'Failed to retrieve profile.',
    });
  }
};

module.exports = { register, login, getProfile };
