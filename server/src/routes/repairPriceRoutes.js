import express from 'express';
import { z } from 'zod';
import { RepairPrice } from '../models/RepairPrice.js';
import { Garage } from '../models/Garage.js';
import { Feedback } from '../models/Feedback.js';
import { Inspection } from '../models/Inspection.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.get(
  '/repair-prices',
  asyncHandler(async (req, res) => {
    const { country, city, brand, model, part } = req.query;
    const filter = {};
    if (country) filter.country = new RegExp(String(country), 'i');
    if (city) filter.city = new RegExp(String(city), 'i');
    if (brand) filter.vehicleBrand = new RegExp(String(brand), 'i');
    if (model) filter.vehicleModel = new RegExp(String(model), 'i');
    if (part) filter.part = new RegExp(String(part), 'i');

    const prices = await RepairPrice.find(filter).sort({ vehicleBrand: 1, part: 1 });
    res.json({ prices });
  })
);

router.get(
  '/garages',
  asyncHandler(async (req, res) => {
    const { country, city } = req.query;
    const filter = { verificationStatus: 'verified' };
    if (country) filter.country = new RegExp(String(country), 'i');
    if (city) filter.city = new RegExp(String(city), 'i');
    const garages = await Garage.find(filter).sort({ createdAt: -1 });
    res.json({ garages });
  })
);

const feedbackSchema = z.object({
  inspectionId: z.string().min(1),
  actualDamage: z.string().trim().max(300).optional().default(''),
  actualRepairCost: z.coerce.number().min(0).nullable().optional().default(null),
  currency: z.string().trim().max(10).optional().default('BDT'),
  garageName: z.string().trim().max(120).optional().default(''),
  userRating: z.coerce.number().int().min(1).max(5),
  comments: z.string().trim().max(1000).optional().default(''),
});

router.post(
  '/feedback',
  requireAuth,
  asyncHandler(async (req, res) => {
    const data = feedbackSchema.parse(req.body);
    const inspection = await Inspection.findOne({
      _id: data.inspectionId,
      userId: req.user._id,
    });
    if (!inspection) throw new AppError('Inspection not found', 404);

    const feedback = await Feedback.create({
      ...data,
      userId: req.user._id,
    });

    res.status(201).json({
      message: 'Thank you! Your garage quotation feedback helps refine our repair database.',
      feedback,
    });
  })
);

export default router;
