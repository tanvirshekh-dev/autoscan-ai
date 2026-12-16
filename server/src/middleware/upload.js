import multer from 'multer';
import { env } from '../config/env.js';

const ALLOWED_MIMES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);

export const uploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: env.maxFileSizeMb * 1024 * 1024,
    files: env.maxImagesPerInspection,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIMES.has(file.mimetype)) {
      return cb(new Error('Unsupported file type. Only JPG, JPEG, PNG, and WebP are allowed.'));
    }
    cb(null, true);
  },
});
