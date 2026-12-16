import express from 'express';
import { z } from 'zod';
import { User } from '../models/User.js';
import { Vehicle } from '../models/Vehicle.js';
import { Inspection } from '../models/Inspection.js';
import { Feedback } from '../models/Feedback.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { clearAuthCookie, requireAuth } from '../middleware/auth.js';

const router = express.Router();

const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  country: z.string().trim().min(2).max(60).optional(),
  city: z.string().trim().min(2).max(60).optional(),
  preferredCurrency: z.enum(['BDT', 'USD', 'GBP', 'AED', 'SAR']).optional(),
});

router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json({ user: req.user.toSafeJSON() });
  })
);

router.patch(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    const updates = updateProfileSchema.parse(req.body);
    Object.assign(req.user, updates);
    await req.user.save();
    res.json({ message: 'Profile updated', user: req.user.toSafeJSON() });
  })
);

router.delete(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    const userId = req.user._id;
    await Promise.all([
      Inspection.deleteMany({ userId }),
      Vehicle.deleteMany({ userId }),
      Feedback.deleteMany({ userId }),
      User.deleteOne({ _id: userId }),
    ]);
    clearAuthCookie(res);
    res.json({ message: 'Your account and associated inspection data have been deleted.' });
  })
);

export default router;
