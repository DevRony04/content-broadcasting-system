import prisma from '../lib/prisma.js';
import { NotFoundError, ValidationError } from '../utils/errors.util.js';

/**
 * Approve a content item.
 * Transitions status from PENDING → APPROVED and records who approved it.
 *
 * @param {string} contentId  UUID of the content to approve
 * @param {string} principalId  UUID of the approving principal
 * @returns {Promise<object>}
 */
export const approveContent = async (contentId, principalId) => {
  const content = await prisma.content.findUnique({ where: { id: contentId } });

  if (!content) {
    throw new NotFoundError('Content not found');
  }

  if (content.status !== 'PENDING') {
    throw new ValidationError(
      `Cannot approve content with status '${content.status}'. Only PENDING content can be approved.`
    );
  }

  const updated = await prisma.content.update({
    where: { id: contentId },
    data: {
      status: 'APPROVED',
      approvedById: principalId,
      approvedAt: new Date(),
    },
    include: {
      uploadedBy: {
        select: { id: true, name: true, email: true, role: true },
      },
      approvedBy: {
        select: { id: true, name: true, email: true, role: true },
      },
    },
  });

  return updated;
};

/**
 * Reject a content item with a reason.
 * Transitions status from PENDING → REJECTED and stores the rejection reason.
 *
 * @param {string} contentId  UUID of the content to reject
 * @param {string} principalId  UUID of the rejecting principal
 * @param {string} reason  Why the content was rejected
 * @returns {Promise<object>}
 */
export const rejectContent = async (contentId, principalId, reason) => {
  const content = await prisma.content.findUnique({ where: { id: contentId } });

  if (!content) {
    throw new NotFoundError('Content not found');
  }

  if (content.status !== 'PENDING') {
    throw new ValidationError(
      `Cannot reject content with status '${content.status}'. Only PENDING content can be rejected.`
    );
  }

  if (!reason || reason.trim() === '') {
    throw new ValidationError('Rejection reason is required');
  }

  const updated = await prisma.content.update({
    where: { id: contentId },
    data: {
      status: 'REJECTED',
      rejectionReason: reason.trim(),
      approvedById: principalId,   // track who made the decision
      approvedAt: new Date(),
    },
    include: {
      uploadedBy: {
        select: { id: true, name: true, email: true, role: true },
      },
      approvedBy: {
        select: { id: true, name: true, email: true, role: true },
      },
    },
  });

  return updated;
};
