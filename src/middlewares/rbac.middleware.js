import { ForbiddenError } from '../utils/errors.util.js';

/**
 * Role-based access control middleware factory.
 * Returns middleware that checks whether `req.user.role` matches
 * one of the allowed roles.
 *
 * @param  {...string} allowedRoles  e.g. 'PRINCIPAL', 'TEACHER'
 * @returns {import('express').RequestHandler}
 *
 * @example
 *   router.get('/admin', authenticate, requireRole('PRINCIPAL'), handler);
 */
export const requireRole = (...allowedRoles) => {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new ForbiddenError('Authentication required before role check'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new ForbiddenError(
          `Role '${req.user.role}' is not authorized. Required: ${allowedRoles.join(' | ')}`
        )
      );
    }

    next();
  };
};
