const mongoose = require("mongoose");

const deliveryLogSchema = new mongoose.Schema(
  {
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
    },
    staffId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DeliveryStaff",
      required: true,
    },
    dispatchedAt: { type: Date, default: Date.now },
    deliveredAt: { type: Date, default: null },
    status: {
      type: String,
      enum: [
        "Assigned",
        "In Transit",
        "Delivered",
        "Failed",
        "Return Scheduled",
      ],
      default: "Assigned",
    },
    reason: { type: String, default: null }, // Failed ba Return-er reason
  },
  { timestamps: true }
);

module.exports = mongoose.model("DeliveryLog", deliveryLogSchema);
