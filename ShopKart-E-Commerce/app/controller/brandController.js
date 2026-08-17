const Brand = require("../models/Brand");
const Category = require("../models/Category");
const slugify = require("slugify");
const Product = require("../models/Product");



const Review = require("../models/Review");
const Offer = require("../models/offerModel");
const Coupon = require("../models/Coupon");
const Cart = require('../models/cartModel'); 
const Wishlist = require('../models/wishlistModel');
const Contact = require("../models/ContactMessage")
const Newsletter = require("../models/Newsletter")
const Order = require("../models/Order")
const User = require("../models/User")
class BrandController {
  // Helper check: Request comes from Postman/AJAX or EJS
  isJsonRequest(req) {
    return (
      req.xhr ||
      (req.headers.accept && req.headers.accept.includes("json")) ||
      req.headers["x-requested-with"] === "XMLHttpRequest"
    );
  }

  // 1️⃣ ADD BRAND
  async createBrand(req, res) {
    try {
      const { name, status } = req.body;

      if (!name) {
        if (this.isJsonRequest(req)) {
          return res
            .status(400)
            .json({ success: false, message: "Brand name is required" });
        }
        req.flash("error_msg", "Brand name is required");
        return res.redirect("/admin/brands");
      }

      const existingBrand = await Brand.findOne({ name: name.trim() });
      if (existingBrand) {
        if (this.isJsonRequest(req)) {
          return res
            .status(400)
            .json({ success: false, message: "Brand already exists" });
        }
        req.flash("error_msg", "Brand already exists");
        return res.redirect("/admin/brands");
      }

      const slug = name
        .toLowerCase()
        .trim()
        .replace(/[^a-zA-Z0-9 ]/g, "")
        .replace(/\s+/g, "-");
      const logoUrl = req.file ? req.file.path : undefined; // Cloudinary URL

      const newBrand = await Brand.create({
        name: name.trim(),
        slug,
        status: status || "Active",
        ...(logoUrl && { logo: logoUrl }),
      });

      if (this.isJsonRequest(req)) {
        return res.status(201).json({
          success: true,
          message: "Brand created successfully",
          data: newBrand,
        });
      }

      req.flash("success_msg", "Brand created successfully!");
      return res.redirect("/admin/brands");
    } catch (error) {
      if (this.isJsonRequest(req)) {
        return res.status(500).json({ success: false, message: error.message });
      }
      req.flash("error_msg", error.message);
      return res.redirect("/admin/brands");
    }
  }

  // 2️⃣ GET ALL BRANDS
  async getAllBrands(req, res) {
    try {
      const { search, status } = req.query;
      let query = {};

      if (search) {
        query.name = { $regex: search, $options: "i" };
      }
      if (status) {
        query.status = status;
      }

      const brands = await Brand.find(query).sort({ createdAt: -1 });

      if (this.isJsonRequest(req)) {
        return res.status(200).json({
          success: true,
          count: brands.length,
          data: brands,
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
      return res.render("admin/brands", {
        title: "Brand Management",
        brands,
        searchQuery: search || "",
        selectedStatus: status || "",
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
      if (this.isJsonRequest(req)) {
        return res.status(500).json({ success: false, message: error.message });
      }
      req.flash("error_msg", error.message);
      return res.render("admin/brands", {
        brands: [],
        searchQuery: "",
        selectedStatus: "",
      });
    }
  }

  // 3️⃣ UPDATE BRAND
  async updateBrand(req, res) {
    try {
      const { id } = req.params;
      const { name, status } = req.body;

      let brand = await Brand.findById(id);
      if (!brand) {
        if (this.isJsonRequest(req)) {
          return res
            .status(404)
            .json({ success: false, message: "Brand not found" });
        }
        req.flash("error_msg", "Brand not found");
        return res.redirect("/admin/brands");
      }

      if (name) {
        brand.name = name.trim();
        brand.slug = name
          .toLowerCase()
          .trim()
          .replace(/[^a-zA-Z0-9 ]/g, "")
          .replace(/\s+/g, "-");
      }

      if (status) brand.status = status;
      if (req.file) brand.logo = req.file.path; // New Cloudinary URL

      await brand.save();

      if (this.isJsonRequest(req)) {
        return res.status(200).json({
          success: true,
          message: "Brand updated successfully",
          data: brand,
        });
      }

      req.flash("success_msg", "Brand updated successfully!");
      return res.redirect("/admin/brands");
    } catch (error) {
      if (this.isJsonRequest(req)) {
        return res.status(500).json({ success: false, message: error.message });
      }
      req.flash("error_msg", error.message);
      return res.redirect("/admin/brands");
    }
  }

  // 4️⃣ DELETE BRAND
  async deleteBrand(req, res) {
    try {
      const { id } = req.params;
      const brand = await Brand.findByIdAndDelete(id);

      if (!brand) {
        if (this.isJsonRequest(req)) {
          return res
            .status(404)
            .json({ success: false, message: "Brand not found" });
        }
        req.flash("error_msg", "Brand not found");
        return res.redirect("/admin/brands");
      }

      if (this.isJsonRequest(req)) {
        return res.status(200).json({
          success: true,
          message: "Brand deleted successfully",
        });
      }

      req.flash("success_msg", "Brand deleted successfully!");
      return res.redirect("/admin/brands");
    } catch (error) {
      if (this.isJsonRequest(req)) {
        return res.status(500).json({ success: false, message: error.message });
      }
      req.flash("error_msg", error.message);
      return res.redirect("/admin/brands");
    }
  }

  // 5️⃣ TOGGLE STATUS (Active <-> Inactive)
  async toggleBrandStatus(req, res) {
    try {
      const { id } = req.params;
      const brand = await Brand.findById(id);

      if (!brand) {
        if (this.isJsonRequest(req)) {
          return res
            .status(404)
            .json({ success: false, message: "Brand not found" });
        }
        req.flash("error_msg", "Brand not found");
        return res.redirect("/admin/brands");
      }

      brand.status = brand.status === "Active" ? "Inactive" : "Active";
      await brand.save();

      if (this.isJsonRequest(req)) {
        return res.status(200).json({
          success: true,
          message: `Brand status changed to ${brand.status}`,
          data: brand,
        });
      }

      req.flash("success_msg", `Brand status updated to ${brand.status}`);
      return res.redirect("/admin/brands");
    } catch (error) {
      if (this.isJsonRequest(req)) {
        return res.status(500).json({ success: false, message: error.message });
      }
      req.flash("error_msg", error.message);
      return res.redirect("/admin/brands");
    }
  }
}

module.exports = new BrandController();
