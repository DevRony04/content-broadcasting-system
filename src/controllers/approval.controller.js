import * as approvalService from '../services/approval.service.js';
import { sendSuccess } from '../utils/response.util.js';

/**
 * PATCH /api/approval/:id/approve
 * PRINCIPAL only
 */
export const approve = async (req, res, next) => {
  try {
    const { id } = req.params;
    const content = await approvalService.approveContent(id, req.user.id);
    return sendSuccess(res, content, 'Content approved successfully');
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/approval/:id/reject
 * PRINCIPAL only — requires body.reason
 */
export const reject = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const content = await approvalService.rejectContent(id, req.user.id, reason);
    return sendSuccess(res, content, 'Content rejected');
  } catch (err) {
    next(err);
  }
};
