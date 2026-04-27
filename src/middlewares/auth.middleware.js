import jwt from 'jsonwebtoken';
import { AuthenticationError } from '../utils/errors.util.js';

/**
 * JWT verification middleware.
 * Extracts the token from the Authorization header (Bearer <token>),
 * verifies it, and attaches the decoded payload to `req.user`.
 */
export const authenticate = (req, _res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AuthenticationError('Missing or malformed Authorization header');
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      throw new AuthenticationError('Token not provided');
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach user payload to request object for downstream handlers
    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
    };

    next();
  } catch (err) {
    if (err instanceof AuthenticationError) {
      return next(err);
    }
    // jwt.verify throws JsonWebTokenError / TokenExpiredError
    return next(new AuthenticationError('Invalid or expired token'));
  }
};
