const Category = require("../models/Category");
const slugify = require("slugify");
const Product = require("../models/Product");

const Brand = require("../models/Brand");

const Review = require("../models/Review");
const Offer = require("../models/offerModel");
const Coupon = require("../models/Coupon");
const Cart = require('../models/cartModel'); 
const Wishlist = require('../models/wishlistModel');
const Contact = require("../models/ContactMessage")
const Newsletter = require("../models/Newsletter")
const Order = require("../models/Order")
const User = require("../models/User")
class CategoryController {
  // 🟢 1. GET ALL & SEARCH CATEGORIES
  async getCategories(req, res) {
    try {
      const { search, status } = req.query;
      let query = {};

      if (search) {
        query.name = { $regex: search, $options: "i" };
      }
      if (status) {
        query.status = status;
      }

      const categories = await Category.find(query).sort({ createdAt: -1 });

      // API / JSON Response
      if (req.xhr || req.headers.accept?.includes("json")) {
        return res
          .status(200)
          .json({ success: true, count: categories.length, data: categories });
      }

       const totalCategories = await Category.countDocuments();
                const totalOrders = await Order.countDocuments();
                const totalCustomers = await User.countDocuments({ role: "Customer" });
                const totalNewsletter = await Newsletter.countDocuments();
                const totalCoupons = await Coupon.countDocuments(); 
            const totalReviews = await Review.countDocuments();
            const totalContactMessages = await Contact.countDocuments();
            const totalBrands = await Brand.countDocuments();
            const totalProducts = await Product.countDocuments()
      // EJS Response
      return res.render("admin/categories", {
        user: req.user,
        categories,
        searchQuery: search || "",
        totalCategories,
        totalOrders,
        totalCustomers,
        totalNewsletter,
        totalCoupons,
        totalReviews,
        totalContactMessages,
        totalBrands,
        totalProducts
      });
    } catch (error) {
      console.error("Error fetching categories:", error);
      if (req.xhr || req.headers.accept?.includes("json")) {
        return res
          .status(500)
          .json({ success: false, message: "Server error" });
      }
      req.flash("error_msg", "Failed to load categories page.");
      return res.redirect("/admin/dashboard");
    }
  }

  // 🟢 2. ADD CATEGORY
  async createCategory(req, res) {
    try {
      const { name, status } = req.body;

      if (!name) {
        if (req.xhr || req.headers.accept?.includes("json")) {
          return res
            .status(400)
            .json({ success: false, message: "Category name is required" });
        }
        req.flash("error_msg", "Category name is required");
        return res.redirect("/admin/categories");
      }

      const slug = slugify(name, { lower: true, strict: true });

      // Cloudinary Image URL handling
      const imageUrl = req.file
        ? req.file.path
        : "https://res.cloudinary.com/demo/image/upload/v1312461204/sample.jpg";

      const newCategory = await Category.create({
        name,
        slug,
        image: imageUrl,
        status: status || "Active",
      });

      // Safe Socket.io Emission
      const io = req.app.get("socketio");
      if (io) {
        io.emit("categoryAdded", newCategory);
      }

      // API / JSON Response
      if (req.xhr || req.headers.accept?.includes("json")) {
        return res
          .status(201)
          .json({
            success: true,
            message: "Category created successfully",
            data: newCategory,
          });
      }

      req.flash("success_msg", "Category created successfully!");
      return res.redirect("/admin/categories");
    } catch (error) {
      console.error("Error creating category:", error);
      const errorMsg =
        error.code === 11000 ? "Category already exists" : error.message;

      if (req.xhr || req.headers.accept?.includes("json")) {
        return res.status(400).json({ success: false, message: errorMsg });
      }

      req.flash("error_msg", errorMsg);
      return res.redirect("/admin/categories");
    }
  }

  // 🟢 3. UPDATE CATEGORY
  async updateCategory(req, res) {
    try {
      const { id } = req.params;
      const { name, status } = req.body;

      let category = await Category.findById(id);
      if (!category) {
        if (req.xhr || req.headers.accept?.includes("json")) {
          return res
            .status(404)
            .json({ success: false, message: "Category not found" });
        }
        req.flash("error_msg", "Category not found");
        return res.redirect("/admin/categories");
      }

      if (name) {
        category.name = name;
        category.slug = slugify(name, { lower: true, strict: true });
      }
      if (status) {
        category.status = status;
      }
      if (req.file) {
        category.image = req.file.path; // Cloudinary secure URL
      }

      await category.save();

      // Safe Socket.io Emission
      const io = req.app.get("socketio");
      if (io) {
        io.emit("categoryUpdated", category);
      }

      if (req.xhr || req.headers.accept?.includes("json")) {
        return res
          .status(200)
          .json({
            success: true,
            message: "Category updated successfully",
            data: category,
          });
      }

      req.flash("success_msg", "Category updated successfully!");
      return res.redirect("/admin/categories");
    } catch (error) {
      console.error("Error updating category:", error);
      if (req.xhr || req.headers.accept?.includes("json")) {
        return res.status(500).json({ success: false, message: error.message });
      }
      req.flash("error_msg", "Failed to update category");
      return res.redirect("/admin/categories");
    }
  }

  // 🟢 4. DELETE CATEGORY
  async deleteCategory(req, res) {
    try {
      const { id } = req.params;

      const category = await Category.findByIdAndDelete(id);
      if (!category) {
        if (req.xhr || req.headers.accept?.includes("json")) {
          return res
            .status(404)
            .json({ success: false, message: "Category not found" });
        }
        req.flash("error_msg", "Category not found");
        return res.redirect("/admin/categories");
      }

      // Safe Socket.io Emission
      const io = req.app.get("socketio");
      if (io) {
        io.emit("categoryDeleted", { id });
      }

      if (req.xhr || req.headers.accept?.includes("json")) {
        return res
          .status(200)
          .json({ success: true, message: "Category deleted successfully" });
      }

      req.flash("success_msg", "Category deleted successfully!");
      return res.redirect("/admin/categories");
    } catch (error) {
      console.error("Error deleting category:", error);
      if (req.xhr || req.headers.accept?.includes("json")) {
        return res.status(500).json({ success: false, message: error.message });
      }
      req.flash("error_msg", "Failed to delete category");
      return res.redirect("/admin/categories");
    }
  }
}

module.exports = new CategoryController();
