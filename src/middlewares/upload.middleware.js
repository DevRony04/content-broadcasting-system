import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { ValidationError } from '../utils/errors.util.js';

// Allowed MIME types — images only
export const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/gif'];

const MAX_FILE_SIZE = parseInt(process.env.MAX_FILE_SIZE, 10) || 10 * 1024 * 1024; // 10 MB
export const UPLOAD_DIR = process.env.UPLOAD_DIR || 'uploads';

// Ensure upload directory exists
const uploadPath = path.resolve(process.cwd(), UPLOAD_DIR);
if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
}

// ─── Storage engine ─────────────────────────────────────
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadPath);
  },
  filename: (_req, file, cb) => {
    // {uuid}-{originalname}  keeps filenames unique & traceable
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${uuidv4()}-${safeName}`);
  },
});

// ─── File filter ────────────────────────────────────────
const fileFilter = (_req, file, cb) => {
  if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new ValidationError(
        `Invalid file type '${file.mimetype}'. Allowed: ${ALLOWED_MIME_TYPES.join(', ')}`
      ),
      false
    );
  }
};

// ─── Multer instance ────────────────────────────────────
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE,
  },
});

/**
 * Middleware that handles a single file upload on field "file".
 * Multer errors (file too large, wrong type) are caught and
 * converted into our standard ValidationError.
 */
export const uploadSingle = (req, res, next) => {
  const handler = upload.single('file');

  handler(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return next(new ValidationError(`File exceeds maximum size of ${MAX_FILE_SIZE} bytes`));
      }
      return next(new ValidationError(err.message));
    }
    if (err) {
      return next(err);
    }
    next();
  });
};
