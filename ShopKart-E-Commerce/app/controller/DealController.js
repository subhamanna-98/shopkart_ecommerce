const Product = require("../models/Product");
const Category = require("../models/Category");
const Offer = require("../models/offerModel");
const Coupon = require("../models/Coupon");
const Cart = require("../models/cartModel");
const Wishlist = require("../models/wishlistModel");

class DealController {
  static async getDealsPage(req, res) {
    try {
      const now = new Date();

      const activeOffers = await Offer.find({
        isActive: true,
        startDate: { $lte: now },
        endDate: { $gte: now },
      }).lean();

      const flashDeals = await Product.find({
        salePrice: { $gt: 0 },
        status: "Active",
        $expr: { $lt: ["$salePrice", "$price"] },
      })
        .populate("category", "name")
        .limit(15)
        .lean();

      const availableCoupons = await Coupon.find({
        isActive: true,
        expiresAt: { $gte: now },
      }).lean();

      let megaDealProduct = await Product.findOne({
        isDealOfTheDay: true,
        status: "Active",
      })
        .sort({ updatedAt: -1 })
        .lean();

      if (!megaDealProduct) {
        megaDealProduct = await Product.findOne({
          salePrice: { $gt: 0 },
          status: "Active",
        })
          .sort({ salePrice: 1 })
          .lean();
      }

      const categories = await Category.find().limit(4).lean();
      const categoryDeals = [];

      for (let cat of categories) {
        const products = await Product.find({
          category: cat._id,
          salePrice: { $gt: 0 },
          status: "Active",
          $expr: { $lt: ["$salePrice", "$price"] },
        })
          .limit(4)
          .lean();

        if (products.length > 0) {
          categoryDeals.push({
            categoryName: cat.name,
            categoryId: cat._id,
            products,
          });
        }
      }

      let saleEndTime = new Date();
      saleEndTime.setHours(23, 59, 59, 999);

      if (megaDealProduct && megaDealProduct.dealEndsAt) {
        saleEndTime = new Date(megaDealProduct.dealEndsAt);
      }

      const selectedCategory = req.query.category || null;
      const selectedFilter = req.query.filter || null;

      // 🟢 Cart Count & Wishlist Count Database theke ber korar logic
      let cartCount = 0;
      let wishlistCount = 0;
      const userId = req.user?.id || req.user?._id;

      if (userId) {
        const userCart = await Cart.findOne({ userId });
        if (userCart) {
          cartCount = userCart.items?.length || userCart.products?.length || 0;
        }

        const userWishlist = await Wishlist.findOne({ userId });
        if (userWishlist) {
          wishlistCount = userWishlist.products?.length || 0;
        }
      }

      const responseData = {
        success: true,
        title: "ShopKart — Deals & Offers",
        activeOffers,
        flashDeals,
        availableCoupons,
        megaDealProduct,
        categories,
        categoryDeals,
        selectedCategory,
        selectedFilter,
        saleEndTime: saleEndTime.toISOString(),
        user: req.user || null,
        cartCount,
        wishlistCount,
      };

      if (req.xhr || req.headers.accept?.indexOf("json") > -1) {
        return res.status(200).json(responseData);
      }

      return res.render("deals", responseData);
    } catch (err) {
      console.error("Error loading deals page:", err);
      if (req.xhr || req.headers.accept?.indexOf("json") > -1) {
        return res
          .status(500)
          .json({ success: false, message: "Server Error" });
      }
      return res.redirect("/");
    }
  }
}

module.exports = DealController;
