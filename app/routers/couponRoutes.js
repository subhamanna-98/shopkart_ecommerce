const express = require("express");
const router = express.Router();

const { protect, authorize } = require("../middlewire/authMiddleware");
const couponController = require("../controller/couponController");

// --- Admin EJS & Action Routes ---
router.get(
  "/admin/coupons",
  protect,
  authorize("Super Admin"),
  couponController.getCouponsPage
);
router.post(
  "/admin/coupon/create",
  protect,
  authorize("Super Admin"),
  couponController.createCoupon
);
router.post(
  "/admin/coupon/update/:id",
  protect,
  authorize("Super Admin"),
  couponController.updateCoupon
);
router.delete(
  "/admin/coupon/delete/:id",
  protect,
  authorize("Super Admin"),
  couponController.deleteCoupon
);

// --- Customer API Routes ---
router.post(
  "/api/coupon/apply",
  protect,
  authorize("Customer"),
  couponController.applyCoupon
);

module.exports = router;
