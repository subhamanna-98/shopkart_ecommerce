const User = require("../models/User");
const Order = require("../models/Order");
const Wishlist = require("../models/wishlistModel");
const Coupon = require("../models/Coupon");
const Cart = require("../models/cartModel");
const Review = require("../models/Review")
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
class AccountController {
  // Helper function to check if request is API
  static isApiRequest(req) {
    return (
      req.xhr ||
      req.headers.accept?.includes("application/json") ||
      req.query.api === "true"
    );
  }

  // Get Account Overview
  static async getAccountOverview(req, res) {
    try {
      const userId = req.user._id || req.user.id;

      
      const freshUser = await User.findById(userId);
      const userAddresses = freshUser && freshUser.addresses ? freshUser.addresses : (req.user.addresses || []);

      
      const recentOrders = await Order.find({ "customer.userId": userId })
        .sort({ createdAt: -1 })
        .limit(5);

      
      const totalOrders = await Order.countDocuments({
        "customer.userId": userId,
      });

      // ৪. Wishlist count
      const wishlistDoc = await Wishlist.findOne({ userId });
      const wishlistCount = wishlistDoc && wishlistDoc.products ? wishlistDoc.products.length : 0;
// 
const cart = await Cart.findOne({ userId: req.user?._id });
      const cartCount = cart
        ? cart.items.reduce((acc, item) => acc + item.quantity, 0)
        : 0;
      // ৫. Saved Addresses count
      const addressCount = userAddresses.length;

      
      const allCoupons = await Coupon.find({ isActive: true });
      const currentDate = new Date();
      let activeCouponCount = 0;

      allCoupons.forEach((coupon) => {
        const isUsed = coupon.usedBy && coupon.usedBy.includes(userId);
        const isExpired = new Date(coupon.expiresAt) < currentDate;
        const isLimitReached = coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit;

        
        if (!isUsed && !isExpired && !isLimitReached) {
          activeCouponCount++;
        }
      });

    
      const stats = {
        totalOrders,
        wishlistCount,
        addressCount,
        activeCouponCount,
      };
const reviews = await Review.find({ userId })
        .populate('productId', 'name images price')
        .sort({ createdAt: -1 });
     
      return res.render("customer/account-overview", {
        title: "Account Overview — ShopKart",
        user: freshUser || req.user,
        recentOrders,
        userAddresses, 
        stats,
         wishlistCount,
        cartCount,
        reviews,
        path: "/account",
      });

    } catch (error) {
      console.error("Account Overview Error:", error);
      if (req.flash) req.flash("error_msg", "Failed to load account overview.");
      return res.redirect("/");
    }
  }

  // Get My Orders

  // Get Saved Addresses
  static async getAddresses(req, res) {
    try {
      const userId = req.user?._id || req.user?.id;
      const user = await User.findById(userId).select("addresses");

      if (AccountController.isApiRequest(req)) {
        return res
          .status(200)
          .json({ success: true, addresses: user.addresses });
      }
 const wishlist = await Wishlist.findOne({ userId: req.user?._id });
      const wishlistCount = wishlist ? wishlist.products.length : 0;

      const cart = await Cart.findOne({ userId: req.user?._id });
      const cartCount = cart
        ? cart.items.reduce((acc, item) => acc + item.quantity, 0)
        : 0;
      return res.render("customer/saved-addresses", {
        title: "Saved Addresses — ShopKart",
        addresses: user.addresses,
        path: "/account/addresses",
         wishlistCount,
        cartCount,
      });
    } catch (error) {
      console.error("Get Addresses Error:", error);
      if (AccountController.isApiRequest(req)) {
        return res
          .status(500)
          .json({ success: false, message: "Server Error" });
      }
      return res
        .status(500)
        .render("error", { message: "Something went wrong" });
    }
  }

  static async addAddress(req, res) {
    try {
      const userId = req.user?._id || req.user?.id;
      const {
        title,
        fullName,
        phone,
        street,
        city,
        state,
        zipCode,
        isDefault,
      } = req.body;

      const user = await User.findById(userId);

      if (isDefault && user.addresses.length > 0) {
        user.addresses.forEach((addr) => (addr.isDefault = false));
      }

      user.addresses.push({
        title: title || "Home",
        fullName,
        phone,
        street,
        city,
        state,
        zipCode,
        isDefault: isDefault === "true" || isDefault === true,
      });

      await user.save();

      if (AccountController.isApiRequest(req)) {
        return res
          .status(200)
          .json({
            success: true,
            message: "Address added successfully",
            addresses: user.addresses,
          });
      }
      if (req.flash)
        req.flash("success_msg", "New address added successfully!");
      return res.redirect("/account/addresses");
    } catch (error) {
      console.error("Add Address Error:", error);
      if (AccountController.isApiRequest(req)) {
        return res
          .status(500)
          .json({ success: false, message: "Server Error" });
      }
      return res
        .status(500)
        .render("error", { message: "Something went wrong" });
    }
  }

  // Update Saved Address
  static async updateAddress(req, res) {
    try {
      const userId = req.user?._id || req.user?.id;
      const addressId = req.params.id;
      const {
        title,
        fullName,
        phone,
        street,
        city,
        state,
        zipCode,
        isDefault,
      } = req.body;

      const user = await User.findById(userId);
      const address = user.addresses.id(addressId);

      if (!address) {
        if (AccountController.isApiRequest(req)) {
          return res
            .status(404)
            .json({ success: false, message: "Address not found" });
        }
        if (req.flash) req.flash("error_msg", "Address not found.");
        return res.redirect("/account/addresses");
      }

      // If making this default, unset other defaults
      const shouldBeDefault = isDefault === "true" || isDefault === true;
      if (shouldBeDefault && !address.isDefault) {
        user.addresses.forEach((addr) => (addr.isDefault = false));
      }

      // Update fields
      address.title = title || address.title;
      address.fullName = fullName || address.fullName;
      address.phone = phone || address.phone;
      address.street = street || address.street;
      address.city = city || address.city;
      address.state = state || address.state;
      address.zipCode = zipCode || address.zipCode;
      address.isDefault = shouldBeDefault;

      await user.save();

      if (AccountController.isApiRequest(req)) {
        return res
          .status(200)
          .json({
            success: true,
            message: "Address updated successfully",
            addresses: user.addresses,
          });
      }

      if (req.flash) req.flash("success_msg", "Address updated successfully!");
      return res.redirect("/account/addresses");
    } catch (error) {
      console.error("Update Address Error:", error);
      if (AccountController.isApiRequest(req)) {
        return res
          .status(500)
          .json({ success: false, message: "Server Error" });
      }
      if (req.flash) req.flash("error_msg", "Failed to update address.");
      return res.redirect("/account/addresses");
    }
  }

  // Delete Saved Address
  static async deleteAddress(req, res) {
    try {
      const userId = req.user?._id || req.user?.id;
      const addressId = req.params.id;

      const user = await User.findById(userId);

      // Mongoose subdocument remove method (or pull)
      user.addresses.pull({ _id: addressId });
      await user.save();

      if (AccountController.isApiRequest(req)) {
        return res
          .status(200)
          .json({
            success: true,
            message: "Address deleted successfully",
            addresses: user.addresses,
          });
      }

      if (req.flash) req.flash("success_msg", "Address deleted successfully!");
      return res.redirect("/account/addresses");
    } catch (error) {
      console.error("Delete Address Error:", error);
      if (AccountController.isApiRequest(req)) {
        return res
          .status(500)
          .json({ success: false, message: "Server Error" });
      }
      if (req.flash) req.flash("error_msg", "Failed to delete address.");
      return res.redirect("/account/addresses");
    }
  }

  static async getUserCouponsPage(req, res) {
    try {
      if (!req.user || !req.user._id) {
      }
      const userId = req.user._id;
      console.log("User ID for Coupons:", userId);
      const currentDate = new Date();

      const allCoupons = await Coupon.find({ isActive: true });

      const availableCoupons = [];
      const usedCoupons = [];
      const expiredCoupons = [];

      allCoupons.forEach((coupon) => {
        const isUsed = coupon.usedBy && coupon.usedBy.includes(userId);
        const isExpired = new Date(coupon.expiresAt) < currentDate;
        const isLimitReached =
          coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit;

        if (isUsed) {
          usedCoupons.push(coupon);
        } else if (isExpired || isLimitReached) {
          expiredCoupons.push(coupon);
        } else {
          availableCoupons.push(coupon);
        }
      });
      const wishlist = await Wishlist.findOne({ userId: req.user?._id });
      const wishlistCount = wishlist ? wishlist.products.length : 0;

      const cart = await Cart.findOne({ userId: req.user?._id });
      const cartCount = cart
        ? cart.items.reduce((acc, item) => acc + item.quantity, 0)
        : 0;
      res.render("customer/my-coupons", {
        title: "My Coupons",
        user: req.user,
        availableCoupons,
        usedCoupons,
        expiredCoupons,
        wishlistCount,
        cartCount,
      });
    } catch (error) {
      console.error("Error loading user coupons:", error);
      res.status(500).send("Server Error");
    }
  }

  //  update-profile

  
  static async getProfilePage(req, res) {
    try {
      const userId = req.user._id;
      const user = await User.findById(userId);

      if (!user) {
        req.flash('error_msg', 'User not found.');
        return res.redirect('/login');
      }

      
      res.render('customer/profile', { 
        title: 'My Profile',
        user 
      });
    } catch (error) {
      console.error("Get Profile Error:", error);
      req.flash('error_msg', 'Something went wrong.');
      return res.redirect('/');
    }
  }

  static async updateProfile(req, res) {
    try {
      const userId = req.user._id;
      const { name, phone, email, currentPassword, newPassword } = req.body;

      const user = await User.findById(userId);
      if (!user) {
        if (
          req.xhr ||
          req.headers.accept?.includes("json") ||
          req.path.startsWith("/api")
        ) {
          return res
            .status(404)
            .json({ success: false, message: "User not found." });
        }
        if (req.flash) req.flash("error_msg", "User not found.");
        return res.redirect("/account/profile");
      }

      if (email && email !== user.email) {
        const emailExists = await User.findOne({ email });
        if (emailExists) {
          if (
            req.xhr ||
            req.headers.accept?.includes("json") ||
            req.path.startsWith("/api")
          ) {
            return res
              .status(400)
              .json({
                success: false,
                message: "Email is already in use by another account.",
              });
          }
          if (req.flash)
            req.flash(
              "error_msg",
              "Email is already in use by another account."
            );
          return res.redirect("/account/profile");
        }
        user.email = email;
      }

      if (name) user.name = name;
      if (phone) user.phone = phone;

      if (req.file) {
        user.avatar = req.file.path;
      }

      if (newPassword) {
        if (!currentPassword) {
          if (
            req.xhr ||
            req.headers.accept?.includes("json") ||
            req.path.startsWith("/api")
          ) {
            return res
              .status(400)
              .json({
                success: false,
                message:
                  "Please provide your current password to set a new password.",
              });
          }
          if (req.flash)
            req.flash(
              "error_msg",
              "Please provide your current password to set a new password."
            );
          return res.redirect("/account/profile");
        }

        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) {
          if (
            req.xhr ||
            req.headers.accept?.includes("json") ||
            req.path.startsWith("/api")
          ) {
            return res
              .status(400)
              .json({ success: false, message: "Incorrect current password." });
          }
          if (req.flash) req.flash("error_msg", "Incorrect current password.");
          return res.redirect("/account/profile");
        }

        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(newPassword, salt);
      }

      await user.save();

      const token = jwt.sign(
        {
          _id: user._id,
          id: user._id,
          name: user.name,
          role: user.role,
          email: user.email,
          avatar: user.avatar,
        },
        process.env.JWT_SECRET,
        { expiresIn: "15m" }
      );
      res.cookie("token", token, { httpOnly: true, maxAge: 15 * 60 * 1000 });

      if (
        req.xhr ||
        req.headers.accept?.includes("json") ||
        req.path.startsWith("/api")
      ) {
        return res
          .status(200)
          .json({
            success: true,
            message: "Profile updated successfully!",
            user,
          });
      }

      if (req.flash) req.flash("success_msg", "Profile updated successfully!");
      return res.redirect("/account/profile");
    } catch (error) {
      console.error("Profile Update Error:", error);
      if (
        req.xhr ||
        req.headers.accept?.includes("json") ||
        req.path.startsWith("/api")
      ) {
        return res
          .status(500)
          .json({
            success: false,
            message: "Server error during profile update.",
          });
      }
      if (req.flash)
        req.flash("error_msg", "Something went wrong. Please try again.");
      return res.redirect("/account/profile");
    }
  }
  // deltete
  static async deleteAccount(req, res) {
    try {
      const userId = req.user._id;
      
      await User.findByIdAndDelete(userId);

      
      res.clearCookie('token');

      if (req.logout) {
        req.logout((err) => {
          if (err) console.error(err);
        });
      }

      req.flash('success_msg', 'Your account has been permanently deleted.');
      return res.redirect('/login');

    } catch (error) {
      console.error("Account Delete Error:", error);
      req.flash('error_msg', 'Something went wrong while deleting your account.');
      return res.redirect('/account/profile');
    }
  }
}

module.exports = AccountController;
