import express from 'express';
import { z } from 'zod';
import { User } from '../models/User.js';
import { Vehicle } from '../models/Vehicle.js';
import { Inspection } from '../models/Inspection.js';
import { RepairPrice } from '../models/RepairPrice.js';
import { Garage } from '../models/Garage.js';
import { Feedback } from '../models/Feedback.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.use(requireAuth, requireRole('admin'));

router.get(
  '/overview',
  asyncHandler(async (_req, res) => {
    const [
      usersCount,
      vehiclesCount,
      totalInspections,
      completedInspections,
      failedInspections,
      mockInspections,
      repairPricesCount,
      garagesCount,
      feedbackCount,
    ] = await Promise.all([
      User.countDocuments(),
      Vehicle.countDocuments(),
      Inspection.countDocuments(),
      Inspection.countDocuments({ status: 'completed' }),
      Inspection.countDocuments({ status: 'failed' }),
      Inspection.countDocuments({ isMockResult: true }),
      RepairPrice.countDocuments(),
      Garage.countDocuments(),
      Feedback.countDocuments(),
    ]);

    res.json({
      metrics: {
        usersCount,
        vehiclesCount,
        totalInspections,
        completedInspections,
        failedInspections,
        mockInspections,
        repairPricesCount,
        garagesCount,
        feedbackCount,
      },
    });
  })
);

router.get(
  '/users',
  asyncHandler(async (_req, res) => {
    const users = await User.find().sort({ createdAt: -1 });
    res.json({ users: users.map((u) => u.toSafeJSON()) });
  })
);

router.patch(
  '/users/:id',
  asyncHandler(async (req, res) => {
    const schema = z.object({
      role: z.enum(['customer', 'garage_owner', 'admin']).optional(),
      plan: z.enum(['free', 'pro', 'enterprise']).optional(),
    });
    const data = schema.parse(req.body);
    const user = await User.findById(req.params.id);
    if (!user) throw new AppError('User not found', 404);
    if (data.role) user.role = data.role;
    if (data.plan) {
      user.subscription.plan = data.plan;
      user.subscription.monthlyInspectionsLimit =
        data.plan === 'enterprise' ? 999 : data.plan === 'pro' ? 50 : 5;
    }
    await user.save();
    res.json({ user: user.toSafeJSON() });
  })
);

router.get(
  '/vehicles',
  asyncHandler(async (_req, res) => {
    const vehicles = await Vehicle.find().populate('userId', 'name email').sort({ createdAt: -1 });
    res.json({ vehicles });
  })
);

router.get(
  '/inspections',
  asyncHandler(async (req, res) => {
    const filter = req.query.status ? { status: String(req.query.status) } : {};
    const inspections = await Inspection.find(filter)
      .populate('userId', 'name email')
      .populate('vehicleId', 'brand model year')
      .sort({ createdAt: -1 });
    res.json({ inspections });
  })
);

const repairPriceSchema = z.object({
  country: z.string().trim().min(2).default('Bangladesh'),
  city: z.string().trim().min(2).default('Dhaka'),
  currency: z.enum(['BDT', 'USD', 'GBP', 'AED', 'SAR']).default('BDT'),
  vehicleBrand: z.string().trim().min(1),
  vehicleModel: z.string().trim().min(1).default('Generic'),
  part: z.string().trim().min(1),
  repairType: z.enum(['Repair', 'Replace', 'Paint', 'Dent & Paint']).default('Repair'),
  minimumPrice: z.coerce.number().min(0),
  maximumPrice: z.coerce.number().min(0),
  laborCost: z.coerce.number().min(0).default(0),
  paintingCost: z.coerce.number().min(0).default(0),
  otherCharges: z.coerce.number().min(0).default(0),
  sourceNote: z.string().trim().optional().default('Admin verified workshop price'),
});

router.post(
  '/repair-prices',
  asyncHandler(async (req, res) => {
    const data = repairPriceSchema.parse(req.body);
    const price = await RepairPrice.create(data);
    res.status(201).json({ price });
  })
);

router.patch(
  '/repair-prices/:id',
  asyncHandler(async (req, res) => {
    const data = repairPriceSchema.partial().parse(req.body);
    const price = await RepairPrice.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true,
    });
    if (!price) throw new AppError('Repair price entry not found', 404);
    res.json({ price });
  })
);

router.delete(
  '/repair-prices/:id',
  asyncHandler(async (req, res) => {
    const deleted = await RepairPrice.findByIdAndDelete(req.params.id);
    if (!deleted) throw new AppError('Repair price entry not found', 404);
    res.json({ message: 'Repair price deleted' });
  })
);

router.get(
  '/garages',
  asyncHandler(async (_req, res) => {
    const garages = await Garage.find().populate('ownerId', 'name email').sort({ createdAt: -1 });
    res.json({ garages });
  })
);

router.patch(
  '/garages/:id',
  asyncHandler(async (req, res) => {
    const schema = z.object({
      verificationStatus: z.enum(['pending', 'verified', 'rejected']),
    });
    const data = schema.parse(req.body);
    const garage = await Garage.findByIdAndUpdate(req.params.id, data, { new: true });
    if (!garage) throw new AppError('Garage not found', 404);
    res.json({ garage });
  })
);

router.get(
  '/feedback',
  asyncHandler(async (_req, res) => {
    const feedback = await Feedback.find()
      .populate('userId', 'name email')
      .populate('inspectionId', 'damageSummary repairEstimate')
      .sort({ createdAt: -1 });
    res.json({ feedback });
  })
);

export default router;
