const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
 
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  
 
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

 
  orderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    
  },
  
  
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  
  // রিভিউয়ের শিরোনাম (অপশনাল)
  title: {
    type: String,
    trim: true,
    maxlength: 100
  },
  
  
  comment: {
    type: String,
    required: true,
    trim: true,
    maxlength: 1000
  },

  
  images: [{
    type: String
  }],

  
  adminReply: {
    type: String,
    default: ""
  },
  
 
  isApproved: {
    type: Boolean,
    default: false
  },
  
 
  isReported: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true 
});



module.exports = mongoose.model('Review', reviewSchema);