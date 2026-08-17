const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true, unique: true },
   userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User' // ba je nam-e user model ache
  },

    customer: {
      userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
      name: { type: String, required: true },
      phone: { type: String },
      avatar: { type: String },
    },
    // আপনার Order.js বা স্কিমা ফাইলে এভাবে আপডেট করুন:
deliveryAddress: {
  fullName: { type: String, default: "N/A" },
  street: { type: String, default: "N/A" },
  city: { type: String, default: "N/A" },
  state: { type: String, default: "N/A" },
  zipCode: { type: String, default: "N/A" },
  phone: { type: String, default: "N/A" }
},
    items: [
      {
        productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
        productName: { type: String },
        productImage: { type: String },
        quantity: { type: Number },
        price: { type: Number }, // Product price-o rakhte paren
      },
    ],
    user: {
  type: mongoose.Schema.Types.ObjectId,
  ref: 'User',
  required: true
},

    // orderModel.js এর ভেতর যেখানে paymentMethod আছে সেটিকে এভাবে আপডেট করুন:
paymentMethod: {
  type: String,
  required: true,
  enum: ["Cash On Delivery", "Online", "Razorpay", "Online (Razorpay)"] // আপনার প্রয়োজন অনুযায়ী যোগ করে নিন
},
subtotal: { type: Number, required: true, default: 0 },
    discount: { type: Number, default: 0 },
    couponCode: { type: String, default: null },
    deliveryCharge: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },
    currentStatus: {
      type: String,
      enum: [
        "Processing",
        "Ready to Dispatch",
        "In Transit",
        "Delivered",
        "Failed",
        "Return Pickup",
        "Cancelled",
        'Exchange',
        "Returned",
        "Refunded",
        
      ],
      default: "Processing",
    },
    assignedStaff: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DeliveryStaff",
      default: null,
    },
    failReason: { type: String, default: null },
    returnReason: { type: String, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);