import express from 'express';
import { z } from 'zod';
import { Vehicle } from '../models/Vehicle.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

const vehicleSchema = z.object({
  brand: z.string().trim().min(1).max(60),
  model: z.string().trim().min(1).max(60),
  year: z.coerce.number().int().min(1960).max(2030),
  variant: z.string().trim().max(60).optional().default('Standard'),
  vehicleType: z
    .enum(['Sedan', 'SUV', 'Hatchback', 'MPV', 'Pickup', 'Microbus', 'Motorcycle', 'Other'])
    .optional()
    .default('Sedan'),
  country: z.string().trim().min(2).max(60).optional().default('Bangladesh'),
  registrationNumber: z.string().trim().max(40).optional().default(''),
  color: z.string().trim().max(40).optional().default(''),
});

router.use(requireAuth);

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const data = vehicleSchema.parse(req.body);
    const vehicle = await Vehicle.create({ ...data, userId: req.user._id });
    res.status(201).json({ vehicle });
  })
);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const vehicles = await Vehicle.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json({ vehicles });
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const vehicle = await Vehicle.findOne({ _id: req.params.id, userId: req.user._id });
    if (!vehicle) throw new AppError('Vehicle not found', 404);
    res.json({ vehicle });
  })
);

router.patch(
  '/:id',
  asyncHandler(async (req, res) => {
    const data = vehicleSchema.partial().parse(req.body);
    const vehicle = await Vehicle.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      data,
      { new: true, runValidators: true }
    );
    if (!vehicle) throw new AppError('Vehicle not found', 404);
    res.json({ vehicle });
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const deleted = await Vehicle.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!deleted) throw new AppError('Vehicle not found', 404);
    res.json({ message: 'Vehicle deleted' });
  })
);

export default router;
