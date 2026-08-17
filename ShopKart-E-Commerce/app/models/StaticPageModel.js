const mongoose = require("mongoose");

const staticPageSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, unique: true }, // যেমন: About Us, Contact Us
    slug: { type: String, required: true, unique: true }, // যেমন: about-us, contact-us
    icon: { type: String, default: "📄" }, // পেজের ইমোজি বা আইকন
    content: { type: String, required: true }, // পেজের মূল লেখা বা HTML
    status: {
      type: String,
      enum: ["Published", "Draft"],
      default: "Published",
    },
    stats: {
    productsListed: { type: String, default: "50K+" },
    happyCustomers: { type: String, default: "2.4M" },
    averageRating: { type: String, default: "4.7★" },
    citiesServed: { type: String, default: "18" }
  }
  },
  { timestamps: true }
);

module.exports = mongoose.model("StaticPage", staticPageSchema);
