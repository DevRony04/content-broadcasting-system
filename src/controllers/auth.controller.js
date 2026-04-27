import * as authService from '../services/auth.service.js';
import { sendSuccess } from '../utils/response.util.js';

/**
 * POST /api/auth/register
 */
export const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    const user = await authService.register({ name, email, password, role });
    return sendSuccess(res, user, 'User registered successfully', 201);
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/auth/login
 */
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const data = await authService.login({ email, password });
    return sendSuccess(res, data, 'Login successful');
  } catch (err) {
    next(err);
  }
};
