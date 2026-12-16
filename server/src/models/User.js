import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: ['customer', 'garage_owner', 'admin'],
      default: 'customer',
      index: true,
    },
    country: {
      type: String,
      default: 'Bangladesh',
      trim: true,
      index: true,
    },
    city: {
      type: String,
      default: 'Dhaka',
      trim: true,
    },
    preferredCurrency: {
      type: String,
      enum: ['BDT', 'USD', 'GBP', 'AED', 'SAR'],
      default: 'BDT',
    },
    subscription: {
      plan: {
        type: String,
        enum: ['free', 'pro', 'enterprise'],
        default: 'free',
      },
      status: {
        type: String,
        enum: ['active', 'trialing', 'cancelled'],
        default: 'active',
      },
      monthlyInspectionsLimit: {
        type: Number,
        default: 5,
      },
    },
    resetPasswordTokenHash: {
      type: String,
      select: false,
    },
    resetPasswordExpires: {
      type: Date,
      select: false,
    },
  },
  { timestamps: true }
);

userSchema.methods.toSafeJSON = function () {
  return {
    _id: this._id,
    name: this.name,
    email: this.email,
    role: this.role,
    country: this.country,
    city: this.city,
    preferredCurrency: this.preferredCurrency,
    subscription: this.subscription,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

export const User = mongoose.model('User', userSchema);
