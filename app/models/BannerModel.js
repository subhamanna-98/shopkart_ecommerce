const mongoose = require("mongoose");

const bannerSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    subtitle: { type: String },
    bannerType: {
      type: String,
      enum: ["Homepage Banner", "Promotional Banner", "Advertisement Banner"],
      required: true,
    },
    positionTag: { type: String, required: true }, // যেমন: Hero — Slot 1, Mid-page Strip ইত্যাদি
    image: { type: String, required: true },
    link: { type: String, default: "#" },
    startDate: { type: Date },
    endDate: { type: Date },
    noExpiry: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    clicks: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Banner", bannerSchema);
