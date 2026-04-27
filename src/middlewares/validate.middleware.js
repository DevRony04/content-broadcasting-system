import { ValidationError } from '../utils/errors.util.js';

/**
 * Request-body validation middleware factory.
 * Accepts a schema object describing required fields and returns
 * middleware that rejects requests missing those fields.
 *
 * @param {Object} schema              Validation schema
 * @param {string[]} schema.required   Array of required body field names
 * @returns {import('express').RequestHandler}
 *
 * @example
 *   router.post('/register',
 *     validate({ required: ['name', 'email', 'password'] }),
 *     controller.register
 *   );
 */
export const validate = (schema) => {
  return (req, _res, next) => {
    const errors = [];

    if (schema.required && Array.isArray(schema.required)) {
      for (const field of schema.required) {
        const value = req.body[field];
        if (value === undefined || value === null || (typeof value === 'string' && value.trim() === '')) {
          errors.push(`'${field}' is required`);
        }
      }
    }

    if (errors.length > 0) {
      return next(new ValidationError(`Validation failed: ${errors.join(', ')}`));
    }

    next();
  };
};
