import express from 'express';
import { z } from 'zod';
import { Inspection } from '../models/Inspection.js';
import { Vehicle } from '../models/Vehicle.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { requireAuth } from '../middleware/auth.js';
import { uploadMiddleware } from '../middleware/upload.js';
import {
  storeInspectionImage,
  validateAndInspectImageBuffer,
} from '../services/imageValidationService.js';
import { runAiDamagePipeline } from '../services/aiBridgeService.js';
import { estimateRepairsForInspection } from '../services/repairEstimatorService.js';
import { streamInspectionPdfReport } from '../services/pdfReportService.js';

const router = express.Router();

const createInspectionSchema = z.object({
  vehicleId: z.string().min(1),
  city: z.string().trim().min(2).max(60).optional(),
  country: z.string().trim().min(2).max(60).optional(),
  currency: z.enum(['BDT', 'USD', 'GBP', 'AED', 'SAR']).optional(),
});

const ALLOWED_ANGLES = new Set([
  'Front View',
  'Rear View',
  'Left Side View',
  'Right Side View',
  'Close-up Damage View',
]);

function computeOverallSeverity(detections) {
  if (!detections?.length) return 'None Detected';
  if (detections.some((d) => d.severity === 'Severe')) return 'Severe';
  if (detections.some((d) => d.severity === 'Moderate')) return 'Moderate';
  if (detections.some((d) => d.severity === 'Uncertain / Needs Manual Inspection')) {
    return 'Uncertain / Needs Manual Inspection';
  }
  return 'Minor';
}

router.use(requireAuth);

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const data = createInspectionSchema.parse(req.body);
    const vehicle = await Vehicle.findOne({ _id: data.vehicleId, userId: req.user._id });
    if (!vehicle) throw new AppError('Vehicle not found', 404);

    const inspection = await Inspection.create({
      userId: req.user._id,
      vehicleId: vehicle._id,
      country: data.country || vehicle.country || req.user.country || 'Bangladesh',
      city: data.city || req.user.city || 'Dhaka',
      currency: data.currency || req.user.preferredCurrency || 'BDT',
      status: 'draft',
    });

    res.status(201).json({ inspection });
  })
);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const inspections = await Inspection.find({ userId: req.user._id })
      .populate('vehicleId')
      .sort({ createdAt: -1 });
    res.json({ inspections });
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const query =
      req.user.role === 'admin'
        ? { _id: req.params.id }
        : { _id: req.params.id, userId: req.user._id };
    const inspection = await Inspection.findOne(query).populate('vehicleId');
    if (!inspection) throw new AppError('Inspection not found', 404);
    res.json({ inspection });
  })
);

router.post(
  '/:id/images',
  uploadMiddleware.array('images', 6),
  asyncHandler(async (req, res) => {
    const inspection = await Inspection.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!inspection) throw new AppError('Inspection not found', 404);
    if (!req.files?.length) throw new AppError('Please upload at least one vehicle image.', 400);

    let angles = [];
    if (req.body.angles) {
      try {
        angles = Array.isArray(req.body.angles) ? req.body.angles : JSON.parse(req.body.angles);
      } catch {
        angles = [String(req.body.angles)];
      }
    }

    const existingHashes = new Set(inspection.images.map((img) => img.sha256));
    const uploadedImages = [];

    for (let i = 0; i < req.files.length; i += 1) {
      const file = req.files[i];
      const angle = ALLOWED_ANGLES.has(angles[i]) ? angles[i] : 'Front View';
      const meta = validateAndInspectImageBuffer(file.buffer, file.originalname, existingHashes);
      existingHashes.add(meta.sha256);

      const stored = await storeInspectionImage(
        file.buffer,
        meta.detectedMime,
        inspection._id.toString(),
        angle
      );

      uploadedImages.push({
        url: stored.url,
        publicId: stored.publicId,
        storageProvider: stored.storageProvider,
        angle,
        originalName: file.originalname,
        mimeType: meta.detectedMime,
        sizeBytes: file.size,
        width: meta.width,
        height: meta.height,
        sha256: meta.sha256,
        qualityCheck: meta.qualityCheck,
      });
    }

    inspection.images.push(...uploadedImages);
    inspection.status = 'uploading';
    await inspection.save();

    res.status(201).json({
      message: `${uploadedImages.length} image(s) validated and stored`,
      images: inspection.images,
    });
  })
);

router.post(
  '/:id/analyze',
  asyncHandler(async (req, res) => {
    const inspection = await Inspection.findOne({
      _id: req.params.id,
      userId: req.user._id,
    }).populate('vehicleId');

    if (!inspection) throw new AppError('Inspection not found', 404);
    if (!inspection.images.length) {
      throw new AppError('Upload at least one vehicle image before running AI analysis.', 400);
    }

    inspection.status = 'processing';
    inspection.errorMessage = '';
    await inspection.save();

    try {
      const aiResult = await runAiDamagePipeline(inspection);
      const detections = aiResult.detections || [];
      const uniqueParts = new Set(detections.map((d) => d.part));
      const meanConf = detections.length
        ? detections.reduce((acc, d) => acc + (d.confidence || 0), 0) / detections.length
        : 0;

      const repairEstimate = await estimateRepairsForInspection({
        detections,
        vehicle: inspection.vehicleId,
        country: inspection.country,
        city: inspection.city,
        currency: inspection.currency,
      });

      inspection.status = 'completed';
      inspection.vehicleDetected = aiResult.vehicle_detected !== false;
      inspection.aiModel = aiResult.ai_model || 'Unknown';
      inspection.aiModelVersion = aiResult.ai_model_version || '';
      inspection.aiProviderMode = aiResult.provider_mode || 'mock_demo';
      inspection.isMockResult = Boolean(aiResult.is_mock);
      inspection.detections = detections;
      inspection.confidence = Number(meanConf.toFixed(3));
      inspection.damageSummary = {
        totalDetections: detections.length,
        damagedPartsCount: uniqueParts.size,
        overallSeverity: computeOverallSeverity(detections),
        notes: aiResult.notes || '',
      };
      inspection.repairEstimate = repairEstimate;
      inspection.reportUrl = `/api/inspections/${inspection._id}/report`;

      await inspection.save();

      res.json({
        message: inspection.isMockResult
          ? 'Analysis completed in Mock/Demo mode (live CV model not yet connected).'
          : 'AI vehicle damage analysis completed.',
        inspection,
      });
    } catch (err) {
      inspection.status = 'failed';
      inspection.errorMessage = err.message || 'Analysis failed';
      await inspection.save();
      throw err;
    }
  })
);

router.get(
  '/:id/report',
  asyncHandler(async (req, res) => {
    const query =
      req.user.role === 'admin'
        ? { _id: req.params.id }
        : { _id: req.params.id, userId: req.user._id };

    const inspection = await Inspection.findOne(query).populate('vehicleId').populate('userId');
    if (!inspection) throw new AppError('Inspection not found', 404);
    if (inspection.status !== 'completed') {
      throw new AppError('PDF report is available only after inspection analysis completes.', 400);
    }

    streamInspectionPdfReport(res, {
      inspection,
      vehicle: inspection.vehicleId,
      user: inspection.userId,
    });
  })
);

export default router;
