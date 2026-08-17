const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  phone: {
    type: String,
    required: true
  },
  password: {
    type: String,
    required: true
  },
  avatar: {
    type: String,
    default: '/uploads/default-avatar.png'
  },
  role: {
    type: String,
    enum: ['Customer', 'Super Admin', 'Inventory Manager', 'Delivery Staff'],
    default: 'Customer'
  },
  refreshToken: { type: String },
  isVerified: {
    type: Boolean,
    default: false
  },
  addresses: [
    {
      title: { type: String, required: true }, // Jemon: 'Home', 'Work'
      fullName: { type: String, required: true },
      street: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      zipCode: { type: String, required: true },
      phone: { type: String, required: true },
      isDefault: { type: Boolean, default: false }
    }
  ],
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);