/**
 * Global centralized JSON error handler (Backend_Roadmap.md Phase 1).
 *
 * Every error leaving the API has the same shape:
 *   { status: "error", message: "..." }
 *
 * Stack traces are never returned in production — they leak schema details.
 *
 * Phase 0 creates the 404 handler and the error handler so that any route
 * mounted later inherits consistent behaviour without touching this file.
 */

'use strict';

const env = require('../config/env');

/**
 * 404 for unmatched routes. Mounted after all route groups.
 */
function notFound(req, res) {
  res.status(404).json({
    status: 'error',
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

/**
 * Terminal error handler. Must be the last middleware registered.
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || 'Internal server error';

  // Prisma known-request errors carry a `code` and a driver message we do not
  // want to leak verbatim. Translate the common cases to safe HTTP statuses.
  if (err.code === 'P2002') {
    statusCode = 409;
    message = 'A record with these details already exists.';
  } else if (err.code === 'P2025') {
    statusCode = 404;
    message = 'The requested record was not found.';
  } else if (err.code === 'P2003') {
    statusCode = 400;
    message = 'The request references a record that does not exist.';
  } else if (err.name === 'PrismaClientInitializationError') {
    statusCode = 503;
    message = 'Database is unavailable.';
  }

  if (statusCode >= 500) {
    // eslint-disable-next-line no-console
    console.error('[error]', err);
  }

  const body = {
    status: 'error',
    message,
  };

  if (env.isDevelopment && err.stack) {
    body.stack = err.stack.split('\n');
  }

  res.status(statusCode).json(body);
}

/**
 * Wrap an async route handler so rejected promises reach `errorHandler`.
 * Express 4 does not catch async throws on its own.
 */
function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

module.exports = { notFound, errorHandler, asyncHandler };
