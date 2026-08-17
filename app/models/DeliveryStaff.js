const mongoose = require("mongoose");

const deliveryStaffSchema = new mongoose.Schema(
  {
    staffId: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    phone: { type: String, required: true },
    zone: { type: String, required: true }, // e.g., 'Kolkata South', 'Salt Lake'
    status: { type: String, enum: ["Active", "Offline"], default: "Active" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("DeliveryStaff", deliveryStaffSchema);
