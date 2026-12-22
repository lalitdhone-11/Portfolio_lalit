import path from 'node:path';
import multer from 'multer';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

const ALLOWED_MIME_TO_EXT = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
  'image/gif': ['.gif'],
  'application/pdf': ['.pdf'],
};

const maxBytes = () => (env.MAX_UPLOAD_SIZE_MB || 5) * 1024 * 1024;

function fileFilter(_req, file, cb) {
  const allowedExts = ALLOWED_MIME_TO_EXT[file.mimetype];
  if (!allowedExts) {
    return cb(new ApiError(400, 'Unsupported file type. Allowed types: JPEG, PNG, WebP, GIF, PDF.'));
  }

  const ext = path.extname(file.originalname || '').toLowerCase();
  if (!allowedExts.includes(ext)) {
    return cb(new ApiError(400, 'File extension does not match its MIME type.'));
  }

  return cb(null, true);
}

const uploader = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: maxBytes(),
    files: 1,
  },
  fileFilter,
});

export function uploadSingleMedia(req, res, next) {
  uploader.single('file')(req, res, (err) => {
    if (!err) return next();
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return next(
          new ApiError(413, `File exceeds maximum allowed size of ${env.MAX_UPLOAD_SIZE_MB}MB`)
        );
      }
      return next(new ApiError(400, `Upload error: ${err.message}`));
    }
    return next(err);
  });
}
