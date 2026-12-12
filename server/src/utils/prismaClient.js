/**
 * prismaClient.js
 * Singleton Prisma Client instance for LocalVision.
 * Importing this module anywhere always returns the same client instance,
 * preventing multiple connection pools from being created (especially important
 * in hot-reload / watch mode during development).
 */

'use strict';

const { PrismaClient } = require('@prisma/client');

// In development, attach the client to the global object so that Next.js / nodemon
// hot-reloads do not instantiate a new client on every file change.
let prisma;

if (process.env.NODE_ENV === 'production') {
  prisma = new PrismaClient({
    log: ['error'],
  });
} else {
  if (!global.__prisma) {
    global.__prisma = new PrismaClient({
      log: ['query', 'info', 'warn', 'error'],
    });
  }
  prisma = global.__prisma;
}

module.exports = prisma;
