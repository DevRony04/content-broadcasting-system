import prisma from '../lib/prisma.js';
import { ValidationError } from '../utils/errors.util.js';

/**
 * Create a new content record after a successful file upload.
 *
 * @param {object} data
 * @param {string} data.title
 * @param {string} data.subject
 * @param {string} [data.description]
 * @param {string} data.fileUrl        Relative path to the uploaded file
 * @param {string} data.fileType       MIME type
 * @param {number} data.fileSize       Bytes
 * @param {string} [data.startTime]    ISO-8601 date string
 * @param {string} [data.endTime]      ISO-8601 date string
 * @param {number} [data.rotationDuration]  Minutes (default 5)
 * @param {string} data.uploadedById   UUID of the uploading teacher
 * @returns {Promise<object>}
 */
export const createContent = async (data) => {
  const {
    title,
    subject,
    description,
    fileUrl,
    fileType,
    fileSize,
    startTime,
    endTime,
    rotationDuration,
    uploadedById,
  } = data;

  // Parse optional dates
  const parsedStartTime = startTime ? new Date(startTime) : null;
  const parsedEndTime = endTime ? new Date(endTime) : null;

  // Validate date range
  if (parsedStartTime && parsedEndTime && parsedStartTime >= parsedEndTime) {
    throw new ValidationError('startTime must be before endTime');
  }

  const content = await prisma.content.create({
    data: {
      title,
      subject,
      description: description || null,
      fileUrl,
      fileType,
      fileSize,
      startTime: parsedStartTime,
      endTime: parsedEndTime,
      rotationDuration: rotationDuration ? parseInt(rotationDuration, 10) : 5,
      uploadedById,
    },
    include: {
      uploadedBy: {
        select: { id: true, name: true, email: true, role: true },
      },
    },
  });

  return content;
};

/**
 * Get all content uploaded by a specific teacher.
 * @param {string} teacherId
 * @returns {Promise<object[]>}
 */
export const getContentByTeacher = async (teacherId) => {
  return prisma.content.findMany({
    where: { uploadedById: teacherId },
    orderBy: { createdAt: 'desc' },
    include: {
      uploadedBy: {
        select: { id: true, name: true, email: true, role: true },
      },
      approvedBy: {
        select: { id: true, name: true, email: true, role: true },
      },
    },
  });
};

/**
 * Get all content (for principal dashboard).
 * @returns {Promise<object[]>}
 */
export const getAllContent = async () => {
  return prisma.content.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      uploadedBy: {
        select: { id: true, name: true, email: true, role: true },
      },
      approvedBy: {
        select: { id: true, name: true, email: true, role: true },
      },
    },
  });
};
