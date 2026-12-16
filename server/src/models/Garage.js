import mongoose from 'mongoose';

const garageSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    address: { type: String, required: true, trim: true, maxlength: 240 },
    country: { type: String, required: true, default: 'Bangladesh', trim: true },
    city: { type: String, required: true, default: 'Dhaka', trim: true },
    services: [{ type: String, trim: true }],
    contact: {
      phone: { type: String, trim: true, default: '' },
      email: { type: String, trim: true, default: '' },
    },
    verificationStatus: {
      type: String,
      enum: ['pending', 'verified', 'rejected'],
      default: 'pending',
      index: true,
    },
  },
  { timestamps: { createdAt: true, updatedAt: true } }
);

garageSchema.index({ country: 1, city: 1, verificationStatus: 1 });

export const Garage = mongoose.model('Garage', garageSchema);
