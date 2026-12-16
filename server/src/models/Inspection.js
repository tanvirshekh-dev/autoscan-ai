import mongoose from 'mongoose';

const imageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, default: '' },
    storageProvider: { type: String, enum: ['cloudinary', 'local'], default: 'local' },
    angle: {
      type: String,
      enum: [
        'Front View',
        'Rear View',
        'Left Side View',
        'Right Side View',
        'Close-up Damage View',
      ],
      default: 'Front View',
    },
    originalName: { type: String, default: '' },
    mimeType: { type: String, default: 'image/jpeg' },
    sizeBytes: { type: Number, default: 0 },
    width: { type: Number, default: 0 },
    height: { type: Number, default: 0 },
    sha256: { type: String, required: true },
    qualityCheck: {
      passed: { type: Boolean, default: true },
      warnings: [{ type: String }],
    },
  },
  { _id: true }
);

const detectionSchema = new mongoose.Schema(
  {
    imageIndex: { type: Number, required: true },
    angle: { type: String, default: 'Front View' },
    part: { type: String, required: true },
    damageType: { type: String, required: true },
    severity: {
      type: String,
      enum: ['Minor', 'Moderate', 'Severe', 'Uncertain / Needs Manual Inspection'],
      required: true,
    },
    confidence: { type: Number, min: 0, max: 1, required: true },
    bbox: {
      x: { type: Number, required: true },
      y: { type: Number, required: true },
      width: { type: Number, required: true },
      height: { type: Number, required: true },
    },
    polygon: [[Number]],
    visibleDamagePercent: { type: Number, min: 0, max: 100, default: null },
    areaCalculationMethod: {
      type: String,
      enum: ['segmentation_mask', 'bbox_approximation_unavailable', 'not_supported'],
      default: 'not_supported',
    },
    repairAction: { type: String, default: '' },
    replaceOrRepair: {
      type: String,
      enum: ['Repair', 'Replace', 'Manual Inspection Required'],
      default: 'Repair',
    },
    needsProfessionalInspection: { type: Boolean, default: false },
    uncertain: { type: Boolean, default: false },
  },
  { _id: true }
);

const estimateBreakdownSchema = new mongoose.Schema(
  {
    part: { type: String, required: true },
    damageType: { type: String, required: true },
    severity: { type: String, required: true },
    action: { type: String, required: true },
    partsCostMin: { type: Number, default: 0 },
    partsCostMax: { type: Number, default: 0 },
    laborCost: { type: Number, default: 0 },
    paintingCost: { type: Number, default: 0 },
    otherCharges: { type: Number, default: 0 },
    minTotal: { type: Number, default: 0 },
    maxTotal: { type: Number, default: 0 },
    pricingStatus: {
      type: String,
      enum: ['exact_match', 'model_fallback_preliminary', 'price_not_available'],
      default: 'price_not_available',
    },
    pricingSourceNote: { type: String, default: '' },
  },
  { _id: false }
);

const inspectionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    vehicleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vehicle',
      required: true,
      index: true,
    },
    city: { type: String, default: 'Dhaka', trim: true },
    country: { type: String, default: 'Bangladesh', trim: true },
    currency: { type: String, default: 'BDT', trim: true },
    images: [imageSchema],
    status: {
      type: String,
      enum: ['draft', 'uploading', 'processing', 'completed', 'failed'],
      default: 'draft',
      index: true,
    },
    errorMessage: { type: String, default: '' },
    aiModel: { type: String, default: '' },
    aiModelVersion: { type: String, default: '' },
    aiProviderMode: {
      type: String,
      enum: ['roboflow', 'huggingface', 'local_onnx', 'mock_demo', 'pending'],
      default: 'pending',
    },
    isMockResult: { type: Boolean, default: false },
    vehicleDetected: { type: Boolean, default: true },
    detections: [detectionSchema],
    damageSummary: {
      totalDetections: { type: Number, default: 0 },
      damagedPartsCount: { type: Number, default: 0 },
      overallSeverity: {
        type: String,
        enum: [
          'None Detected',
          'Minor',
          'Moderate',
          'Severe',
          'Uncertain / Needs Manual Inspection',
        ],
        default: 'None Detected',
      },
      notes: { type: String, default: '' },
    },
    repairEstimate: {
      currency: { type: String, default: 'BDT' },
      totalMin: { type: Number, default: 0 },
      totalMax: { type: Number, default: 0 },
      hasUnavailablePrices: { type: Boolean, default: false },
      hasPreliminaryPrices: { type: Boolean, default: false },
      breakdown: [estimateBreakdownSchema],
    },
    confidence: { type: Number, min: 0, max: 1, default: 0 },
    reportUrl: { type: String, default: '' },
  },
  { timestamps: true }
);

inspectionSchema.index({ userId: 1, createdAt: -1 });

export const Inspection = mongoose.model('Inspection', inspectionSchema);
