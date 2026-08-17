const Banner = require("../models/BannerModel");
const Category = require("../models/Category");
const Product = require("../models/Product");
const Offer = require("../models/offerModel");
const Setting = require("../models/Setting");
const User = require("../models/User");
const Review = require("../models/Review");
const wishlist = require("../models/wishlistModel");
const Cart = require("../models/cartModel");
class LandingController {
  static async getLandingPage(req, res) {
    try {
      // 1. Fetch Active Homepage Banners
      const banners = await Banner.find({
        bannerType: "Homepage Banner",
        isActive: true,
      }).sort({ createdAt: -1 });

      // 2. Fetch Categories for Homepage Grid/Slider
      const categories = await Category.find().limit(10);

      // 3. Fetch Featured Products (Using .lean() so we can attach custom ratings)
      const featuredProducts = await Product.find()
        .populate("category", "name slug")
        .lean()
        .limit(20);

      for (let prod of featuredProducts) {
        const productReviews = await Review.find({
          productId: prod._id,
          isApproved: true,
        });
        const total = productReviews.length;
        const avg =
          total > 0
            ? productReviews.reduce((sum, r) => sum + r.rating, 0) / total
            : 0;

        prod.avgRating = Number(avg.toFixed(1));
        prod.reviewCount = total;
      }

      // 4. Fetch Latest Products (Using .lean())
      const latestProducts = await Product.find()
        .sort({ createdAt: -1 })
        .lean()
        .limit(20);

      for (let prod of latestProducts) {
        const productReviews = await Review.find({
          productId: prod._id,
          isApproved: true,
        });
        const total = productReviews.length;
        const avg =
          total > 0
            ? productReviews.reduce((sum, r) => sum + r.rating, 0) / total
            : 0;

        prod.avgRating = Number(avg.toFixed(1));
        prod.reviewCount = total;
      }

      // 5. Fetch Active Offers / Flash Sales
      const activeOffers = await Offer.find({
        isActive: true,
        startDate: { $lte: new Date() },
        endDate: { $gte: new Date() },
      });

      // 6. Fetch Store Settings
      const settings =
        (await Setting.findOne().select(
          "storeName currency supportEmail supportPhone storeAddress paymentGateways taxCalculationMethod defaultTaxRate gstin panNumber smtpHost smtpPort smtpUsername smtpFromName smtpEncryption emailTemplates adminAlerts shippingZones marqueeAnnouncements freeDeliveryLimit returnDays dealBadgeText dealCouponCode dealTitle dealDescription dealEndTime dealLink newsletterTitle newsletterDescription"
        )) || {};

      // 7. HERO STATS DYNAMIC DATA FETCH
      const totalProductsCount = await Product.countDocuments();
      const totalCustomers = await User.countDocuments({ role: "Customer" });

      // Fetch Approved Reviews for Testimonials
      const reviews = await Review.find({ isApproved: true })
        .populate("userId", "name")
        .sort({ createdAt: -1 })
        .limit(6);

      const wishlistCount = wishlist?.products?.length || 0;

      const cart = await Cart.findOne({ userId: req.user?._id });
      const cartCount = cart?.items
        ? cart.items.reduce((acc, item) => acc + (item.quantity || 0), 0)
        : 0;
      const data = {
        user: req.user || null,
        banners,
        categories,
        featuredProducts,
        latestProducts,
        activeOffers,
        settings,
        totalProductsCount: totalProductsCount || 50000,
        totalCustomers: totalCustomers || 2400,
        reviews,
        query: req.query,
        cartCount: req.user?.cart?.length || 0,
        wishlistCount: req.user?.wishlist?.length || 0,
        wishlistCount,
        cartCount,
      };

      // Check if API / AJAX request
      if (req.xhr || req.headers.accept?.includes("application/json")) {
        return res.status(200).json({ success: true, data });
      }

      // Render Customer Landing Page View
      return res.render("index", data);
    } catch (error) {
      console.error("Landing Page Error:", error);
      if (req.xhr || req.headers.accept?.includes("application/json")) {
        return res
          .status(500)
          .json({ success: false, message: "Server error" });
      }
      return res.status(500).render("500", { message: "Server error" });
    }
  }
}

module.exports = LandingController;
