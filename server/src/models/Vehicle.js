import mongoose from 'mongoose';

const vehicleSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    brand: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
    },
    model: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
    },
    year: {
      type: Number,
      required: true,
      min: 1960,
      max: 2030,
    },
    variant: {
      type: String,
      trim: true,
      default: 'Standard',
      maxlength: 60,
    },
    vehicleType: {
      type: String,
      enum: ['Sedan', 'SUV', 'Hatchback', 'MPV', 'Pickup', 'Microbus', 'Motorcycle', 'Other'],
      default: 'Sedan',
    },
    country: {
      type: String,
      required: true,
      default: 'Bangladesh',
      trim: true,
    },
    registrationNumber: {
      type: String,
      trim: true,
      default: '',
      maxlength: 40,
    },
    color: {
      type: String,
      trim: true,
      default: '',
      maxlength: 40,
    },
  },
  { timestamps: true }
);

vehicleSchema.index({ userId: 1, createdAt: -1 });

export const Vehicle = mongoose.model('Vehicle', vehicleSchema);
