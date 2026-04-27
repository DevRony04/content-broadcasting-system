import * as contentService from '../services/content.service.js';
import { sendSuccess } from '../utils/response.util.js';
import { ValidationError } from '../utils/errors.util.js';
import path from 'path';

/**
 * POST /api/content/upload
 * TEACHER only — multipart/form-data with field "file"
 */
export const upload = async (req, res, next) => {
  try {
    if (!req.file) {
      throw new ValidationError('No file uploaded. Field name must be "file".');
    }

    const { title, subject, description, startTime, endTime, rotationDuration } = req.body;

    // Build relative file path for DB storage
    const uploadDir = process.env.UPLOAD_DIR || 'uploads';
    const fileUrl = path.join(uploadDir, req.file.filename).replace(/\\/g, '/');

    const content = await contentService.createContent({
      title,
      subject,
      description,
      fileUrl,
      fileType: req.file.mimetype,
      fileSize: req.file.size,
      startTime,
      endTime,
      rotationDuration,
      uploadedById: req.user.id,
    });

    return sendSuccess(res, content, 'Content uploaded successfully', 201);
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/content/my
 * TEACHER only — returns the authenticated teacher's own uploads
 */
export const getMyContent = async (req, res, next) => {
  try {
    const contents = await contentService.getContentByTeacher(req.user.id);
    return sendSuccess(res, contents, 'Teacher content retrieved');
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/content/all
 * PRINCIPAL only — returns all content from every teacher
 */
export const getAllContent = async (req, res, next) => {
  try {
    const contents = await contentService.getAllContent();
    return sendSuccess(res, contents, 'All content retrieved');
  } catch (err) {
    next(err);
  }
};
