import crypto from 'crypto';
import express from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { User } from '../models/User.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { clearAuthCookie, setAuthCookie, signAuthToken } from '../middleware/auth.js';
import { env } from '../config/env.js';

const router = express.Router();

const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(8).max(100),
  role: z.enum(['customer', 'garage_owner']).optional().default('customer'),
  country: z.string().trim().min(2).max(60).optional().default('Bangladesh'),
  city: z.string().trim().min(2).max(60).optional().default('Dhaka'),
  preferredCurrency: z.enum(['BDT', 'USD', 'GBP', 'AED', 'SAR']).optional().default('BDT'),
});

const loginSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(1),
});

const forgotPasswordSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
});

const resetPasswordSchema = z.object({
  token: z.string().min(16),
  newPassword: z.string().min(8).max(100),
});

router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const data = registerSchema.parse(req.body);
    const existing = await User.findOne({ email: data.email });
    if (existing) {
      throw new AppError('An account with this email already exists', 409);
    }

    const passwordHash = await bcrypt.hash(data.password, 10);
    const user = await User.create({
      name: data.name,
      email: data.email,
      passwordHash,
      role: data.role,
      country: data.country,
      city: data.city,
      preferredCurrency: data.preferredCurrency,
    });

    const token = signAuthToken(user);
    setAuthCookie(res, token);

    res.status(201).json({
      message: 'Account created successfully',
      user: user.toSafeJSON(),
    });
  })
);

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const data = loginSchema.parse(req.body);
    const user = await User.findOne({ email: data.email }).select('+passwordHash');
    if (!user) {
      throw new AppError('Invalid email or password', 401);
    }

    const valid = await bcrypt.compare(data.password, user.passwordHash);
    if (!valid) {
      throw new AppError('Invalid email or password', 401);
    }

    const token = signAuthToken(user);
    setAuthCookie(res, token);

    res.json({
      message: 'Logged in successfully',
      user: user.toSafeJSON(),
    });
  })
);

router.post('/logout', (_req, res) => {
  clearAuthCookie(res);
  res.json({ message: 'Logged out successfully' });
});

router.post(
  '/forgot-password',
  asyncHandler(async (req, res) => {
    const { email } = forgotPasswordSchema.parse(req.body);
    const user = await User.findOne({ email });

    // Always return generic success message to prevent email enumeration
    if (!user) {
      return res.json({
        message: 'If an account exists for that email, a password reset link has been issued.',
      });
    }

    const rawToken = crypto.randomBytes(24).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

    user.resetPasswordTokenHash = tokenHash;
    user.resetPasswordExpires = new Date(Date.now() + env.resetTokenExpiresMinutes * 60 * 1000);
    await user.save();

    const payload = {
      message: 'If an account exists for that email, a password reset link has been issued.',
    };
    // Expose reset token only in local development when SMTP is not configured
    if (env.nodeEnv !== 'production') {
      payload.devResetToken = rawToken;
    }

    return res.json(payload);
  })
);

router.post(
  '/reset-password',
  asyncHandler(async (req, res) => {
    const { token, newPassword } = resetPasswordSchema.parse(req.body);
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

    const user = await User.findOne({
      resetPasswordTokenHash: tokenHash,
      resetPasswordExpires: { $gt: new Date() },
    }).select('+resetPasswordTokenHash +resetPasswordExpires');

    if (!user) {
      throw new AppError('Invalid or expired password reset token', 400);
    }

    user.passwordHash = await bcrypt.hash(newPassword, 10);
    user.resetPasswordTokenHash = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.json({ message: 'Password reset successful. You can now sign in.' });
  })
);

export default router;
