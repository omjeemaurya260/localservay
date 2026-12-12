/**
 * errorHandler.js
 * Global Express error-handling middleware for LocalVision.
 * Formats all errors as JSON with message, status code, and (in dev) stack trace.
 */

'use strict';

/**
 * @param {Error} err
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
function errorHandler(err, req, res, next) {
  // Determine HTTP status: use err.status / err.statusCode if set, else 500
  const status = err.status || err.statusCode || 500;

  // Build the response payload
  const payload = {
    success: false,
    status,
    message: err.message || 'Internal Server Error',
  };

  // Only expose the stack trace in development mode
  if (process.env.NODE_ENV === 'development') {
    payload.stack = err.stack;
  }

  // Log server-side errors
  if (status >= 500) {
    console.error(`[ErrorHandler] ${status} - ${err.message}`);
    if (process.env.NODE_ENV === 'development') {
      console.error(err.stack);
    }
  }

  res.status(status).json(payload);
}

module.exports = errorHandler;
