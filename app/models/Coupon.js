const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true
  },
  discountType: {
    type: String,
    required: true,
    enum: ['flat', 'percentage'] 
  },
  discountValue: {
    type: Number,
    required: true,
    min: 0
  },
  minPurchaseAmount: {
    type: Number,
    default: 0 
  },
  expiresAt: {
    type: Date,
    required: true 
  },
  usageLimit: {
    type: Number,
    default: null 
  },
  usedCount: {
    type: Number,
    default: 0 
  },
  isActive: {
    type: Boolean,
    default: true
  },
  usedBy: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  ],
}, { timestamps: true });

module.exports = mongoose.model('Coupon', couponSchema);