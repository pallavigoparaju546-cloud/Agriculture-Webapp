import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { config } from '../config';
import { Request } from 'express';

// Ensure upload directory exists
const uploadDir = path.resolve(config.upload.uploadDir);
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

/**
 * File filter that validates MIME type and extension.
 * Double validation: checks both the MIME type header and file extension.
 * Note: For production, add magic byte validation with file-type library.
 */
function fileFilter(
  _req: Request,
  file: Express.Multer.File,
  callback: multer.FileFilterCallback
): void {
  const ext = path.extname(file.originalname).toLowerCase();
  const isValidMime = config.upload.allowedMimeTypes.includes(file.mimetype as any);
  const isValidExt = config.upload.allowedExtensions.includes(ext);

  if (!isValidMime || !isValidExt) {
    const err = Object.assign(
      new Error('Invalid file type. Only JPG, JPEG, PNG, and WebP images are accepted.'),
      { status: 415 }
    );
    return callback(err as any);
  }

  callback(null, true);
}

/**
 * Storage engine that generates secure, sanitized filenames.
 * Never uses user-provided filenames to prevent path traversal.
 */
const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (_req, file, callback) => {
    const ext = path.extname(file.originalname).toLowerCase();
    // Generate UUID-based filename — never trust user-provided names
    const secureFilename = `${uuidv4()}${ext}`;
    callback(null, secureFilename);
  },
});

export const upload = multer({
  storage,
  limits: {
    fileSize: config.upload.maxSizeBytes,
    files: 1, // Only allow one file per request
  },
  fileFilter,
});

/**
 * Memory storage variant for in-memory processing (e.g., base64 extraction).
 * Used when we need image data directly without disk write.
 */
const memoryStorage = multer.memoryStorage();

export const uploadToMemory = multer({
  storage: memoryStorage,
  limits: {
    fileSize: config.upload.maxSizeBytes,
    files: 1,
  },
  fileFilter,
});
