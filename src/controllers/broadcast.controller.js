import * as scheduleService from '../services/schedule.service.js';
import { sendSuccess } from '../utils/response.util.js';

/**
 * GET /api/broadcast/live/:teacherId
 * PUBLIC — no auth required. Returns the currently-active content
 * for a teacher across all subjects.
 */
export const getLiveContent = async (req, res, next) => {
  try {
    const { teacherId } = req.params;
    const result = await scheduleService.getActiveContent(teacherId);

    // If the service returns a message (no content), still 200 with message
    if (result.message) {
      return sendSuccess(res, null, result.message);
    }

    return sendSuccess(res, result.activeContent, 'Live broadcast content retrieved');
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/broadcast/live/:teacherId/:subject
 * PUBLIC — no auth required. Returns the currently-active content
 * for a teacher filtered to a specific subject.
 */
export const getLiveContentBySubject = async (req, res, next) => {
  try {
    const { teacherId, subject } = req.params;
    const result = await scheduleService.getActiveContent(teacherId, subject);

    if (result.message) {
      return sendSuccess(res, null, result.message);
    }

    return sendSuccess(res, result.activeContent, `Live broadcast content for '${subject}' retrieved`);
  } catch (err) {
    next(err);
  }
};
