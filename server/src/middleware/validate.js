/**
 * validate.js
 * express-validator result middleware wrapper for LocalVision.
 * Sends a 400 response with a structured error array if validation fails.
 */

'use strict';

const { validationResult } = require('express-validator');

/**
 * validate
 * Returns an Express middleware that checks the express-validator result.
 * If there are validation errors, responds with HTTP 400 and an errors array.
 * Otherwise calls next().
 *
 * Usage:
 *   router.post('/endpoint', [...validators], validate, controllerFn);
 *
 * @type {import('express').RequestHandler}
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      status: 400,
      message: 'Validation failed.',
      errors: errors.array().map((err) => ({
        field: err.path || err.param,
        message: err.msg,
        value: err.value,
      })),
    });
  }

  next();
};

module.exports = { validate };
