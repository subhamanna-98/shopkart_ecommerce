const mongoose = require('mongoose');

const offerSchema = new mongoose.Schema({
  title: { 
    type: String, 
    required: true,
    trim: true 
  },
  offerType: { 
    type: String, 
    enum: [
      'Flash Sale', 
      'Festival Offer', 
      'Brand Offer', 
      'Category Offer', 
      'Product Discount', 
      'Buy One Get One (BOGO)', 
      'Limited Time Offer'
    ],
    required: true 
  },
  discountType: { 
    type: String, 
    enum: ['percentage', 'flat'], 
    required: true 
  },
  discountValue: { 
    type: Number, 
    required: true,
    min: 0 
  },
  
  // Specifies where the offer applies
  applicableOn: {
    type: String, 
    enum: ['product', 'category', 'brand', 'all'], 
    required: true 
  },
  targetId: { 
    type: mongoose.Schema.Types.ObjectId, 
    refPath: 'onModel',
    default: null 
  }, 
  onModel: { 
    type: String, 
    enum: ['Product', 'Category', 'Brand'],
    default: null 
  },

  startDate: { 
    type: Date, 
    required: true 
  },
  endDate: { 
    type: Date, 
    required: true 
  },
  bannerImage: {
  type: String,
  default: ""
},
  isActive: { 
    type: Boolean, 
    default: true 
  }
}, { timestamps: true });

module.exports = mongoose.model('Offer', offerSchema);