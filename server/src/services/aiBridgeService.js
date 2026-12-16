import axios from 'axios';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { env } from '../config/env.js';
import { AppError } from '../middleware/errorHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SERVER_ROOT = path.resolve(__dirname, '../..');

const DEMO_ANGLE_TEMPLATES = {
  'Front View': [
    {
      part: 'Front Bumper',
      damageType: 'Dent',
      severity: 'Moderate',
      confidence: 0.84,
      bbox: { x: 0.22, y: 0.58, width: 0.36, height: 0.22 },
      polygon: [
        [0.22, 0.58],
        [0.58, 0.58],
        [0.56, 0.78],
        [0.24, 0.79],
      ],
      visibleDamagePercent: 14.5,
      areaCalculationMethod: 'segmentation_mask',
      repairAction: 'Heat reshape, dent pull, primer & spot repaint assessment.',
      replaceOrRepair: 'Repair',
      needsProfessionalInspection: true,
      uncertain: false,
    },
    {
      part: 'Headlight',
      damageType: 'Scratch',
      severity: 'Minor',
      confidence: 0.76,
      bbox: { x: 0.62, y: 0.42, width: 0.16, height: 0.14 },
      polygon: [
        [0.62, 0.42],
        [0.78, 0.42],
        [0.77, 0.56],
        [0.63, 0.55],
      ],
      visibleDamagePercent: 8.0,
      areaCalculationMethod: 'segmentation_mask',
      repairAction: 'Headlight lens wet-sand and UV polishing.',
      replaceOrRepair: 'Repair',
      needsProfessionalInspection: false,
      uncertain: false,
    },
  ],
  'Rear View': [
    {
      part: 'Rear Bumper',
      damageType: 'Crack',
      severity: 'Severe',
      confidence: 0.81,
      bbox: { x: 0.28, y: 0.62, width: 0.42, height: 0.2 },
      polygon: [
        [0.28, 0.62],
        [0.7, 0.62],
        [0.68, 0.82],
        [0.3, 0.81],
      ],
      visibleDamagePercent: 24.0,
      areaCalculationMethod: 'segmentation_mask',
      repairAction: 'Assess bumper mounting brackets and consider bumper replacement.',
      replaceOrRepair: 'Replace',
      needsProfessionalInspection: true,
      uncertain: false,
    },
  ],
  'Left Side View': [
    {
      part: 'Front Door',
      damageType: 'Scratch',
      severity: 'Minor',
      confidence: 0.79,
      bbox: { x: 0.35, y: 0.44, width: 0.26, height: 0.25 },
      polygon: [
        [0.35, 0.44],
        [0.61, 0.45],
        [0.6, 0.69],
        [0.36, 0.68],
      ],
      visibleDamagePercent: 6.4,
      areaCalculationMethod: 'segmentation_mask',
      repairAction: 'Rubbing compound polish or clear-coat touch-up.',
      replaceOrRepair: 'Repair',
      needsProfessionalInspection: false,
      uncertain: false,
    },
  ],
  'Right Side View': [
    {
      part: 'Fender',
      damageType: 'Dent',
      severity: 'Moderate',
      confidence: 0.74,
      bbox: { x: 0.18, y: 0.46, width: 0.22, height: 0.22 },
      polygon: [
        [0.18, 0.46],
        [0.4, 0.46],
        [0.39, 0.68],
        [0.19, 0.67],
      ],
      visibleDamagePercent: 11.2,
      areaCalculationMethod: 'segmentation_mask',
      repairAction: 'Fender dent pulling and panel color-matched repaint.',
      replaceOrRepair: 'Repair',
      needsProfessionalInspection: true,
      uncertain: false,
    },
  ],
  'Close-up Damage View': [
    {
      part: 'Front Bumper',
      damageType: 'Paint Damage',
      severity: 'Uncertain / Needs Manual Inspection',
      confidence: 0.49,
      bbox: { x: 0.25, y: 0.3, width: 0.48, height: 0.38 },
      polygon: [
        [0.25, 0.3],
        [0.73, 0.31],
        [0.71, 0.68],
        [0.27, 0.67],
      ],
      visibleDamagePercent: 18.5,
      areaCalculationMethod: 'segmentation_mask',
      repairAction: 'Close-up confidence below threshold; verify panel depth in workshop.',
      replaceOrRepair: 'Manual Inspection Required',
      needsProfessionalInspection: true,
      uncertain: true,
    },
  ],
};

async function readLocalImageBase64IfLocal(imageDoc) {
  if (imageDoc.storageProvider !== 'local' || !imageDoc.publicId) return null;
  const fullPath = path.join(SERVER_ROOT, 'uploads', 'inspections', imageDoc.publicId);
  try {
    const buf = await fs.readFile(fullPath);
    return buf.toString('base64');
  } catch {
    return null;
  }
}

function buildMockDemoResponse(images) {
  const detections = [];
  images.forEach((img, idx) => {
    const templateList = DEMO_ANGLE_TEMPLATES[img.angle] || DEMO_ANGLE_TEMPLATES['Front View'];
    templateList.forEach((item) => {
      detections.push({
        imageIndex: idx,
        angle: img.angle,
        ...item,
      });
    });
  });

  return {
    vehicle_detected: true,
    ai_model: 'AutoScan-Demo-Mock-Pipeline',
    ai_model_version: '0.1.0-mock',
    provider_mode: 'mock_demo',
    is_mock: true,
    detections,
    notes:
      'MOCK / DEMO MODE: Python AI service is offline or running with AI_PROVIDER=mock. Connect FastAPI + a commercially licensed Roboflow/HuggingFace model for live CV inference.',
  };
}

/**
 * Call the FastAPI AI Microservice for vehicle damage detection.
 * Falls back to an explicitly-labeled mock_demo mode ONLY in dev when enabled.
 */
export async function runAiDamagePipeline(inspection) {
  try {
    const payloadImages = await Promise.all(
      inspection.images.map(async (img, idx) => ({
        index: idx,
        angle: img.angle,
        url: img.storageProvider === 'cloudinary' ? img.url : null,
        image_base64: await readLocalImageBase64IfLocal(img),
        mime_type: img.mimeType,
        width: img.width,
        height: img.height,
      }))
    );

    const response = await axios.post(
      `${env.aiServiceUrl}/predict`,
      {
        inspection_id: inspection._id.toString(),
        images: payloadImages,
      },
      {
        timeout: env.aiRequestTimeoutMs,
        headers: {
          'X-Internal-API-Key': env.aiServiceInternalKey,
          'Content-Type': 'application/json',
        },
      }
    );

    return response.data;
  } catch (err) {
    if (env.aiAllowLocalDevMock) {
      console.warn(
        `[AI Bridge] FastAPI service unreachable (${err.message}). Using explicitly labeled mock_demo fallback.`
      );
      return buildMockDemoResponse(inspection.images);
    }

    throw new AppError(
      'AI detection microservice is currently unavailable. Please try again later.',
      503
    );
  }
}
