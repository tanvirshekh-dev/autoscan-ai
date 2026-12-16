import mongoose from 'mongoose';

const repairPriceSchema = new mongoose.Schema(
  {
    country: { type: String, required: true, trim: true, default: 'Bangladesh' },
    city: { type: String, required: true, trim: true, default: 'Dhaka' },
    currency: {
      type: String,
      required: true,
      enum: ['BDT', 'USD', 'GBP', 'AED', 'SAR'],
      default: 'BDT',
    },
    vehicleBrand: { type: String, required: true, trim: true },
    vehicleModel: { type: String, required: true, trim: true, default: 'Generic' },
    part: { type: String, required: true, trim: true },
    repairType: {
      type: String,
      required: true,
      enum: ['Repair', 'Replace', 'Paint', 'Dent & Paint'],
      default: 'Repair',
    },
    minimumPrice: { type: Number, required: true, min: 0 },
    maximumPrice: { type: Number, required: true, min: 0 },
    laborCost: { type: Number, required: true, min: 0, default: 0 },
    paintingCost: { type: Number, required: true, min: 0, default: 0 },
    otherCharges: { type: Number, required: true, min: 0, default: 0 },
    sourceNote: {
      type: String,
      default: 'Baseline Dhaka workshop reference',
    },
  },
  { timestamps: { createdAt: false, updatedAt: true } }
);

repairPriceSchema.index({
  country: 1,
  city: 1,
  vehicleBrand: 1,
  vehicleModel: 1,
  part: 1,
  repairType: 1,
});

export const RepairPrice = mongoose.model('RepairPrice', repairPriceSchema);
