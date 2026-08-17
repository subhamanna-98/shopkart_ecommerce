const Coupon = require("../models/Coupon");
const Order = require("../models/Order");
const User = require("../models/User");
const Product = require("../models/Product");
const Category = require("../models/Category")
const Brand = require("../models/Brand");
const Newsletter = require("../models/Newsletter");
const Review = require("../models/Review")
const  Contact = require("../models/ContactMessage")
class CouponController {
  // ১.
  async getCouponsPage(req, res) {
    try {
      const coupons = await Coupon.find().sort({ createdAt: -1 });

      // API / JSON Response
      if (req.xhr || req.headers.accept?.includes("json")) {
        return res.status(200).json({
          success: true,
          count: coupons.length,
          data: coupons,
        });
      }
const totalProducts = await Product.countDocuments();
          const totalCategories = await Category.countDocuments();
          const totalOrders = await Order.countDocuments();
          const totalCustomers = await User.countDocuments({ role: "Customer" });
          const totalNewsletter = await Newsletter.countDocuments();
          const totalCoupons = await Coupon.countDocuments(); 
      const totalReviews = await Review.countDocuments();
      const totalContactMessages = await Contact.countDocuments();
      const totalBrands = await Brand.countDocuments();
      const totalinventory = await Newsletter.countDocuments()
      res.render("admin/coupons", {
        title: "Coupon Management",
        user: req.user,
        coupons,
         totalProducts,
        totalCategories,
        totalBrands,
        totalCustomers,
        totalCoupons,
        totalReviews,
        totalContactMessages,
        totalOrders,
        totalinventory
      });
    } catch (error) {
      console.error("Error fetching coupons:", error);

      if (req.xhr || req.headers.accept?.includes("json")) {
        return res
          .status(500)
          .json({ success: false, message: "Server error loading coupons" });
      }

      if (req.flash) req.flash("error_msg", "Server error loading coupons");
      res.redirect("/admin/dashboard");
    }
  }

  // ২.
  async createCoupon(req, res) {
    try {
      const {
        code,
        discountType,
        discountValue,
        minPurchaseAmount,
        expiresAt,
        usageLimit,
      } = req.body;

      const existingCoupon = await Coupon.findOne({ code: code.toUpperCase() });
      if (existingCoupon) {
        if (req.xhr || req.headers.accept.indexOf("json") > -1) {
          return res
            .status(400)
            .json({ success: false, message: "Coupon code already exists" });
        }
        if (req.flash) req.flash("error_msg", "Coupon code already exists");
        return res.redirect("/admin/coupons");
      }

      await Coupon.create({
        code,
        discountType,
        discountValue,
        minPurchaseAmount: minPurchaseAmount || 0,
        expiresAt,
        usageLimit: usageLimit || null,
      });

      if (req.xhr || req.headers.accept.indexOf("json") > -1) {
        return res
          .status(201)
          .json({ success: true, message: "Coupon created successfully" });
      }

      if (req.flash) req.flash("success_msg", "Coupon created successfully");
      res.redirect("/admin/coupons");
    } catch (error) {
      console.error("Error creating coupon:", error);
      if (req.xhr || req.headers.accept.indexOf("json") > -1) {
        return res
          .status(500)
          .json({ success: false, message: "Server error" });
      }
      if (req.flash) req.flash("error_msg", "Error creating coupon");
      res.redirect("/admin/coupons");
    }
  }

  // ৩.
  async updateCoupon(req, res) {
    try {
      const { id } = req.params;
      const {
        code,
        discountType,
        discountValue,
        minPurchaseAmount,
        expiresAt,
        usageLimit,
        isActive,
      } = req.body;

      const updatedCoupon = await Coupon.findByIdAndUpdate(
        id,
        {
          code: code.toUpperCase(),
          discountType,
          discountValue,
          minPurchaseAmount,
          expiresAt,
          usageLimit,

          isActive:
            isActive === "on" || isActive === true || isActive === "true",
        },
        { new: true, runValidators: true }
      );

      if (!updatedCoupon) {
        return res
          .status(404)
          .json({ success: false, message: "Coupon not found" });
      }

      if (req.xhr || req.headers.accept?.indexOf("json") > -1) {
        return res.status(200).json({
          success: true,
          message: "Coupon updated successfully",
          coupon: updatedCoupon,
        });
      }

      if (req.flash) req.flash("success_msg", "Coupon updated successfully");
      res.redirect("/admin/coupons");
    } catch (error) {
      console.error("Error updating coupon:", error);
      if (req.xhr || req.headers.accept?.indexOf("json") > -1) {
        return res
          .status(500)
          .json({ success: false, message: "Server error" });
      }
      if (req.flash) req.flash("error_msg", "Error updating coupon");
      res.redirect("/admin/coupons");
    }
  }

  // ৪. 
  async deleteCoupon(req, res) {
    try {
      const { id } = req.params;
      const deletedCoupon = await Coupon.findByIdAndDelete(id);

      if (!deletedCoupon) {
        return res
          .status(404)
          .json({ success: false, message: "Coupon not found" });
      }

      res
        .status(200)
        .json({ success: true, message: "Coupon deleted successfully" });
    } catch (error) {
      console.error("Error deleting coupon:", error);
      res.status(500).json({ success: false, message: "Server error" });
    }
  }

  
 async  applyCoupon(req, res) {
    try {
      const { code, cartTotal } = req.body;

      if (!code) {
        return res
          .status(400) 
          .json({ success: false, message: "Please provide a coupon code" });
      }

      const coupon = await Coupon.findOne({
        code: code.toUpperCase(),
        isActive: true,
      });

      if (!coupon) {
        return res
          .status(404)
          .json({ success: false, message: "Invalid or expired coupon code" });
      }

      
      if (new Date() > new Date(coupon.expiresAt)) {
        return res
          .status(400)
          .json({ success: false, message: "This coupon has expired" });
      }

      
      if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
        return res.status(400).json({
          success: false,
          message: "Coupon usage limit has been reached",
        });
      }

      
      if (cartTotal < coupon.minPurchaseAmount) {
        return res.status(400).json({
          success: false,
          message: `Minimum purchase amount of ₹${coupon.minPurchaseAmount} is required for this coupon`,
        });
      }

      
      let discountAmount = 0;
      if (coupon.discountType === "flat") {
        discountAmount = coupon.discountValue;
      } else if (coupon.discountType === "percentage") {
        discountAmount = (cartTotal * coupon.discountValue) / 100;
      }

      if (discountAmount > cartTotal) {
        discountAmount = cartTotal;
      }

      const finalTotal = cartTotal - discountAmount;

      
      await Coupon.findByIdAndUpdate(coupon._id, {
        $inc: { usedCount: 1 }
      });

      res.status(200).json({
        success: true,
        message: "Coupon applied successfully",
        discountAmount,
        finalTotal,
        couponCode: coupon.code,
      });
    } catch (error) {
      console.error("Error applying coupon:", error);
      res.status(500).json({ success: false, message: "Server error" });
    }
  }
}

module.exports = new CouponController();
