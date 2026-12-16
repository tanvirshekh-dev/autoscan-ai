import mongoose from 'mongoose';

const feedbackSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    inspectionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Inspection',
      required: true,
      index: true,
    },
    actualDamage: { type: String, trim: true, maxlength: 300, default: '' },
    actualRepairCost: { type: Number, min: 0, default: null },
    currency: { type: String, default: 'BDT', trim: true },
    garageName: { type: String, trim: true, maxlength: 120, default: '' },
    userRating: { type: Number, min: 1, max: 5, required: true },
    comments: { type: String, trim: true, maxlength: 1000, default: '' },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const Feedback = mongoose.model('Feedback', feedbackSchema);
