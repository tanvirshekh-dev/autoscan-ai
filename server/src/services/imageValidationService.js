import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import imageSize from 'image-size';
import { cloudinary, isCloudinaryConfigured } from '../config/cloudinary.js';
import { AppError } from '../middleware/errorHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const LOCAL_UPLOADS_DIR = path.resolve(__dirname, '../../uploads/inspections');

/**
 * Inspect file magic bytes to verify genuine JPG, PNG, or WebP payload
 * regardless of user-supplied filename or Content-Type header.
 */
export function verifyImageMagicBytes(buffer) {
  if (!buffer || buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return 'image/png';
  }
  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }
  return null;
}

export function validateAndInspectImageBuffer(buffer, originalName, existingHashes = new Set()) {
  const detectedMime = verifyImageMagicBytes(buffer);
  if (!detectedMime) {
    throw new AppError(`File "${originalName}" failed magic-byte verification (not a valid JPG/PNG/WebP).`, 400);
  }

  let dims;
  try {
    dims = imageSize(buffer);
  } catch {
    throw new AppError(`Unable to decode image dimensions for "${originalName}".`, 400);
  }

  const width = dims?.width || 0;
  const height = dims?.height || 0;
  if (width < 320 || height < 240) {
    throw new AppError(
      `Image "${originalName}" resolution (${width}x${height}) is too low. Minimum 320x240 required.`,
      400
    );
  }

  const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');
  if (existingHashes.has(sha256)) {
    throw new AppError(`Duplicate image detected: "${originalName}" was already uploaded in this inspection.`, 409);
  }

  const warnings = [];
  if (width < 640 || height < 480) {
    warnings.push('Low resolution image (<640x480); detection precision may be reduced.');
  }
  if (buffer.length < 15 * 1024) {
    warnings.push('Very small compressed file size; ensure photo is sharp and well-lit.');
  }

  return {
    detectedMime,
    width,
    height,
    sha256,
    qualityCheck: {
      passed: true,
      warnings,
    },
  };
}

export async function storeInspectionImage(buffer, detectedMime, inspectionId, angle) {
  if (isCloudinaryConfigured()) {
    const dataUri = `data:${detectedMime};base64,${buffer.toString('base64')}`;
    const result = await cloudinary.uploader.upload(dataUri, {
      folder: `autoscan-ai/inspections/${inspectionId}`,
      resource_type: 'image',
    });
    return {
      url: result.secure_url,
      publicId: result.public_id,
      storageProvider: 'cloudinary',
    };
  }

  await fs.mkdir(LOCAL_UPLOADS_DIR, { recursive: true });
  const ext = detectedMime === 'image/png' ? 'png' : detectedMime === 'image/webp' ? 'webp' : 'jpg';
  const safeName = `${inspectionId}-${crypto.randomBytes(6).toString('hex')}.${ext}`;
  const fullPath = path.join(LOCAL_UPLOADS_DIR, safeName);
  await fs.writeFile(fullPath, buffer);

  return {
    url: `/uploads/inspections/${safeName}`,
    publicId: safeName,
    storageProvider: 'local',
    angle,
  };
}
