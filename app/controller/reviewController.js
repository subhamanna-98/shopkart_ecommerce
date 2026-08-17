const Review = require("../models/Review");
const Product = require("../models/Product");
const mongoose = require("mongoose");
const Wishlist = require("../models/wishlistModel")
const Cart = require("../models/cartModel")
class ReviewController {
  
  static async getCustomerReviewsPage(req, res) {
    try {
      const userId = req.user._id || req.user.id;

      
      const reviews = await Review.find({ userId })
        .populate('productId', 'title name thumbnail image') 
        .sort({ createdAt: -1 });

      return res.render('customer/my-reviews', {
        user: req.user,
        reviews,
        success_msg: req.flash("success_msg"),
        error_msg: req.flash("error_msg")
      });

    } catch (error) {
      console.error("Customer Reviews Page Error:", error);
      req.flash("error_msg", "Failed to load your reviews.");
      return res.redirect("/");
    }
  }
  
  static async updateProductRating(productId) {
    const stats = await Review.aggregate([
      {
        $match: {
          productId: new mongoose.Types.ObjectId(productId),
          isApproved: true, 
        },
      },
      {
        $group: {
          _id: "$productId",
          averageRating: { $avg: "$rating" },
          totalReviews: { $sum: 1 },
        },
      },
    ]);

    const avgRating = stats.length > 0 ? Math.round(stats[0].averageRating * 10) / 10 : 0;
    const count = stats.length > 0 ? stats[0].totalReviews : 0;

    await Product.findByIdAndUpdate(productId, {
      averageRating: avgRating,
      totalReviews: count,
    });
  }

  // 1. Add Review
  static async addReview(req, res) {
    try {
      const { productId, rating, title, comment } = req.body;
      const userId = req.user.id || req.user._id;
      
      if (!userId) {
        if (req.xhr || req.headers.accept?.includes("json") || req.path.startsWith("/api")) {
          return res.status(401).json({ success: false, message: "Unauthorized: User ID not found" });
        }
        req.flash("error_msg", "Please log in first.");
        return res.redirect("/login");
      }

      const newReview = new Review({
        productId,
        userId,
        rating,
        title,
        comment,
        isApproved: false,
      });

      await newReview.save();

      const Product = require('../models/Product'); 
      const allReviews = await Review.find({ productId });
      
      if (allReviews.length > 0) {
        const totalRating = allReviews.reduce((sum, item) => sum + item.rating, 0);
        const averageRating = totalRating / allReviews.length;

        await Product.findByIdAndUpdate(productId, { averageRating });
      }
      if (req.xhr || req.headers.accept?.includes("json") || req.path.startsWith("/api")) {
        return res.status(201).json({ success: true, message: "Review submitted successfully! Waiting for admin approval.", review: newReview });
      }

      req.flash("success_msg", "Review submitted successfully! It will be visible after admin approval.");
      return res.redirect("/reviews/my-reviews");
    } catch (err) {
      console.error("Add Review Error:", err);
      if (req.xhr || req.headers.accept?.includes("json") || req.path.startsWith("/api")) {
        return res.status(400).json({ success: false, message: err.message });
      }
      req.flash("error_msg", "Failed to submit review: " + err.message);
      return res.redirect("/reviews/my-reviews");
    }
  }

  // 2. Edit Review
  static async editReview(req, res) {
    try {
      const { reviewId } = req.params;
      const { rating, title, comment } = req.body;
      const userId = req.user._id || req.user.id;
      
      if (!userId) {
        return res.status(401).json({ success: false, message: "Unauthorized: User ID missing from token." });
      }
      
      const review = await Review.findOne({ _id: reviewId, userId });
      if (!review) {
        if (req.xhr || req.headers.accept?.indexOf("json") > -1) {
          return res.status(404).json({ success: false, message: "Review not found or unauthorized." });
        }
        req.flash("error_msg", "Review not found or unauthorized.");
        return res.redirect("/reviews/my-reviews");
      }

      const oldProductId = review.productId;

      review.rating = rating ? Number(rating) : review.rating;
      review.title = title !== undefined ? title : review.title;
      review.comment = comment || review.comment;
      review.isApproved = false;

      await review.save();
      await ReviewController.updateProductRating(oldProductId);

      if (req.xhr || req.headers.accept?.indexOf("json") > -1) {
        return res.status(200).json({ success: true, message: "Review updated successfully and pending re-approval." });
      }

      req.flash("success_msg", "Review updated successfully.");
      res.redirect("/reviews/my-reviews");
    } catch (error) {
      console.error("Edit Review Error:", error);
      if (req.xhr || req.headers.accept?.indexOf("json") > -1) {
        return res.status(500).json({ success: false, message: "Server error." });
      }
      req.flash("error_msg", "Server error.");
      res.redirect("/reviews/my-reviews");
    }
  }

  // 3. Delete Review (Customer & Admin)
  static async deleteReview(req, res) {
    try {
      const { reviewId } = req.params;
      const userId = req.user._id || req.user.id;
      const isAdmin = req.user.role === "Admin" || req.user.role === "Super Admin";

      if (!userId && !isAdmin) {
        return res.status(401).json({ success: false, message: "Unauthorized: User ID missing." });
      }

      const query = isAdmin ? { _id: reviewId } : { _id: reviewId, userId };
      const review = await Review.findOneAndDelete(query);

      if (!review) {
        if (req.xhr || req.headers.accept?.indexOf("json") > -1) {
          return res.status(404).json({ success: false, message: "Review not found." });
        }
        req.flash("error_msg", "Review not found.");
        return res.redirect("/reviews/my-reviews");
      }

      await ReviewController.updateProductRating(review.productId);

      if (req.xhr || req.headers.accept?.indexOf("json") > -1) {
        return res.status(200).json({ success: true, message: "Review deleted successfully." });
      }

      req.flash("success_msg", "Review deleted successfully.");
      res.redirect("/reviwes/my-reviews");
    } catch (error) {
      console.error("Delete Review Error:", error);
      if (req.xhr || req.headers.accept?.indexOf("json") > -1) {
        return res.status(500).json({ success: false, message: "Server error." });
      }
      req.flash("error_msg", "Server error.");
      res.redirect("/reviews/my-reviews");
    }
  }

  // 4. Admin: Review Approval Toggle
  static async toggleReviewApproval(req, res) {
    try {
      const { reviewId } = req.params;
      const review = await Review.findById(reviewId);

      if (!review) {
        if (req.xhr || req.headers.accept?.indexOf("json") > -1) {
          return res.status(404).json({ success: false, message: "Review not found." });
        }
        req.flash("error_msg", "Review not found.");
        return res.redirect("/reviews/admin/reviews");
      }

      review.isApproved = !review.isApproved;
      if (review.isApproved) review.isReported = false; 
      
      await review.save();
      await ReviewController.updateProductRating(review.productId);

      if (req.xhr || req.headers.accept?.indexOf("json") > -1) {
        return res.status(200).json({ success: true, message: "Approval status updated.", isApproved: review.isApproved });
      }

      req.flash("success_msg", "Review approval status updated successfully.");
      res.redirect("/reviews/admin/reviews");
    } catch (error) {
      console.error("Approval Error:", error);
      if (req.xhr || req.headers.accept?.indexOf("json") > -1) {
        return res.status(500).json({ success: false, message: "Server error." });
      }
      req.flash("error_msg", "Server error.");
      res.redirect("/reviews/admin/reviews");
    }
  }

  static async getUserReviews(req, res) {
    try {
      const userId = req.user.id || req.user._id;
      
    
      const reviews = await Review.find({ userId })
        .populate('productId', 'name images price')
        .sort({ createdAt: -1 });
 // ৪. Wishlist count
      const wishlistDoc = await Wishlist.findOne({ userId });
      const wishlistCount = wishlistDoc && wishlistDoc.products ? wishlistDoc.products.length : 0;
// 
const cart = await Cart.findOne({ userId: req.user?._id });
      const cartCount = cart
        ? cart.items.reduce((acc, item) => acc + item.quantity, 0)
        : 0;
     
      return res.render('customer/my-reviews', {
        title: 'My Reviews - ShopKart',
        user: req.user,
        reviews,
        wishlistCount,
        cartCount
      });
    } catch (err) {
      console.error("Get User Reviews Error:", err);
      req.flash("error_msg", "Failed to load your reviews.");
      return res.redirect("/account");
    }
  }
  static async deleteReview(req, res) {
    try {
      const reviewId = req.params.id;
      const userId = req.user.id || req.user._id;

      
      const deletedReview = await Review.findOneAndDelete({ _id: reviewId, userId });

      if (!deletedReview) {
        return res.status(404).json({ success: false, message: "Review not found or unauthorized" });
      }

      return res.status(200).json({ success: true, message: "Review deleted successfully!" });
    } catch (err) {
      console.error("Delete Review Error:", err);
      return res.status(500).json({ success: false, message: err.message });
    }
  }
  // 5. Admin: Render EJS Review Management Page with Tabs & Stats
  static async getAdminReviewsPage(req, res) {
    try {
      const { tab } = req.query;

      const totalReviewsCount = await Review.countDocuments();
      
      const ratingStats = await Review.aggregate([
        { $match: { isApproved: true } },
        { $group: { _id: null, avgRating: { $avg: '$rating' } } }
      ]);
      const overallAvgRating = ratingStats.length > 0 ? Math.round(ratingStats[0].avgRating * 10) / 10 : 0;

      const pendingCount = await Review.countDocuments({ isApproved: false });
      const flaggedCount = await Review.countDocuments({ isReported: true });
      const approvedCount = await Review.countDocuments({ isApproved: true });

      let filter = {};
      if (tab === 'flagged') {
        filter = { isReported: true };
      } else if (tab === 'approved') {
        filter = { isApproved: true };
      } else if (tab === 'all') {
        filter = {};
      } else {
        filter = { isApproved: false }; // Default Pending
      }

      const reviews = await Review.find(filter)
        .populate('productId', 'title name thumbnail')
        .populate('userId', 'name email')
        .sort({ createdAt: -1 });

      return res.render('admin/reviews', {
        user: req.user,
        reviews,
        stats: {
          totalReviews: totalReviewsCount,
          overallAvgRating,
          pendingCount,
          flaggedCount,
          approvedCount
        },
        currentTab: tab || 'pending'
      });

    } catch (error) {
      console.error('Admin Reviews Page Error:', error);
      req.flash('error_msg', 'Failed to load reviews page.');
      return res.redirect('/admin/dashboard');
    }
  }

  // 6. Report Inappropriate Review
  static async reportReview(req, res) {
    try {
      const { reviewId } = req.params;
      const review = await Review.findById(reviewId);

      if (!review) {
        if (req.xhr || req.headers.accept?.indexOf("json") > -1) {
          return res.status(404).json({ success: false, message: "Review not found." });
        }
        req.flash("error_msg", "Review not found.");
        return res.redirect("/reviews/admin/reviews");
      }

      review.isReported = true;
      await review.save();

      if (req.xhr || req.headers.accept?.indexOf("json") > -1) {
        return res.status(200).json({ success: true, message: "Review reported to admin." });
      }

      req.flash("success_msg", "Review reported successfully.");
      res.redirect("back");
    } catch (error) {
      console.error("Report Error:", error);
      if (req.xhr || req.headers.accept?.indexOf("json") > -1) {
        return res.status(500).json({ success: false, message: "Server error." });
      }
      req.flash("error_msg", "Server error.");
      res.redirect("/reviews/admin/reviews");
    }
  }
  // Admin: Reject with a message or Reply to review
  static async replyOrRejectReview(req, res) {
    try {
      const { reviewId } = req.params;
      const { adminReply } = req.body;

      const review = await Review.findById(reviewId);
      if (!review) {
        req.flash("error_msg", "Review not found.");
        return res.redirect("/reviews/admin/reviews");
      }

      review.adminReply = adminReply;
      review.isApproved = false; 
      await review.save();

      req.flash("success_msg", "Review response sent successfully.");
      return res.redirect("/reviews/admin/reviews");
    } catch (error) {
      console.error("Reply Error:", error);
      req.flash("error_msg", "Failed to send reply.");
      return res.redirect("/reviews/admin/reviews");
    }
  }
}

module.exports = ReviewController;