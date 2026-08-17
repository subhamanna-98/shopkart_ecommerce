const Product = require("../models/Product");
const InventoryHistory = require("../models/InventoryHistory");
const Category = require("../models/Category");
const slugify = require("slugify");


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
class InventoryController {
  // ১.
  static async getInventoryPage(req, res) {
    try {
      const search = req.query.search || "";
      let query = {};
      if (search) {
        query.name = { $regex: search, $options: "i" };
      }

      const products = await Product.find(query).sort({ stock: 1 });

      const lowStockCount = products.filter(
        (p) => p.stock > 0 && p.stock <= 5
      ).length;
      const outOfStockCount = products.filter((p) => p.stock === 0).length;

      if (
        req.headers.accept &&
        req.headers.accept.includes("application/json")
      ) {
        return res.status(200).json({
          success: true,
          lowStockCount,
          outOfStockCount,
          products,
        });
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
      res.render("admin/inventory", {
        title: "Inventory Management",
        products,
        lowStockCount,
        outOfStockCount,
        searchQuery: search,
        user: req.user || { name: "Admin" },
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
    } catch (err) {
      console.error("Inventory Load Error:", err);
      if (req.flash) req.flash("error_msg", "Failed to load inventory");
      res.redirect("/admin/dashboard");
    }
  }

  // ২.
  static async updateStock(req, res) {
    try {
      const productId = req.params.id;
      const { newStock, reason, warehouseName } = req.body;

      const product = await Product.findById(productId);
      if (!product) {
        if (req.flash) req.flash("error_msg", "Product not found!");
        return res.redirect("/admin/inventory");
      }

      const previousStock = product.stock;
      const parsedNewStock = parseInt(newStock);
      const qtyChange = parsedNewStock - previousStock;

      //
      product.stock = parsedNewStock;
      product.stockStatus =
        parsedNewStock <= 0
          ? "Out of Stock"
          : parsedNewStock <= 5
          ? "Low Stock"
          : "In Stock";

      if (warehouseName) {
        product.warehouseLocation = warehouseName;
      }

      await product.save();

      await InventoryHistory.create({
        product: productId,
        type: qtyChange >= 0 ? "Addition" : "Deduction",
        quantityChange: Math.abs(qtyChange),
        previousStock,
        newStock: product.stock,
        reason: reason || "Manual Stock Update",
        updatedBy: req.user ? req.user._id : null,
      });

      // **Socket.io
      const io = req.app.get("io");
      if (io) {
        io.emit("stockUpdated", {
          productId: product._id,
          name: product.name,
          newStock: product.stock,
          stockStatus: product.stockStatus,
          message: `Stock updated for ${product.name}`,
        });
      }
      if (
        req.headers.accept &&
        req.headers.accept.includes("application/json")
      ) {
        return res.status(200).json({
          success: true,
          message: "Stock updated successfully!",
          product,
        });
      }
      if (req.flash) req.flash("success_msg", "Stock updated successfully!");
      res.redirect("/admin/inventory");
    } catch (err) {
      console.error("Stock Update Error:", err);
      if (req.flash)
        req.flash("error_msg", "Failed to update stock: " + err.message);
      res.redirect("/admin/inventory");
    }
  }

  // ৩.
  static async getInventoryHistory(req, res) {
    try {
      const history = await InventoryHistory.find()
        .populate("product", "name sku")
        .populate("updatedBy", "name")
        .sort({ createdAt: -1 })
        .limit(50);
      if (
        req.headers.accept &&
        req.headers.accept.includes("application/json")
      ) {
        return res.status(200).json({
          success: true,
          message: "Stock updated successfully!",
          product,
        });
      }
      res.render("admin/inventory-history", {
        title: "Inventory History & Logs",
        history,
        user: req.user || { name: "Admin" },
      });
    } catch (err) {
      console.error("History Error:", err);
      if (req.flash) req.flash("error_msg", "Failed to load history");
      res.redirect("/admin/inventory");
    }
  }
}

module.exports = InventoryController;
