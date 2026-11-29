/**
 * Shared PrismaClient instance.
 *
 * A single client is reused across the process. Creating one client per
 * request exhausts the connection pool, and Neon's free tier connection limit
 * is low — so this module is the only place PrismaClient is constructed.
 *
 * `DATABASE_URL` is consumed by Prisma itself via `prisma/schema.prisma`
 * (`env("DATABASE_URL")`). We deliberately do not pass `datasourceUrl` here so
 * there is exactly one source of connection configuration.
 */

'use strict';

const { PrismaClient } = require('@prisma/client');
const env = require('./env');

// In development, `node --watch` restarts the module graph repeatedly. Caching
// the client on `globalThis` prevents connection-pool leakage across reloads.
const globalForPrisma = globalThis;

const prisma =
  globalForPrisma.__bhumiPrisma ||
  new PrismaClient({
    log: env.isDevelopment ? ['warn', 'error'] : ['error'],
  });

if (env.isDevelopment) {
  globalForPrisma.__bhumiPrisma = prisma;
}

/**
 * Lightweight connectivity probe used by `GET /api/health`.
 * @returns {Promise<{connected: boolean, error?: string}>}
 */
async function checkDatabaseConnection() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return { connected: true };
  } catch (error) {
    return { connected: false, error: error.message };
  }
}

module.exports = { prisma, checkDatabaseConnection };
