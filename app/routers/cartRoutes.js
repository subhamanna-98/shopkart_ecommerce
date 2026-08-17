const express = require("express");
const router = express.Router();

// Sudhu protect middleware thakbe, jate logged-in customer-ra access korte pare
const { protect, authorize } = require("../middlewire/authMiddleware");
const { checkUser } = require("../middlewire/authMiddleware");
const CartController = require("../controller/cartController");

router.get(
  "/",
  checkUser,
  protect,
  authorize("Customer"),
  CartController.getCart
);
router.post("/add", protect, authorize("Customer"), CartController.addToCart);
router.post(
  "/update",
  protect,
  authorize("Customer"),
  CartController.updateCartQuantity
);
router.get(
  "/remove/:productId",
  protect,
  authorize("Customer"),
  CartController.removeFromCart
);
router.get(
  "/save-for-later/:itemId",
  protect,
  authorize("Customer"),
  CartController.saveForLater
);

// coupon

router.post("/coupon/apply", protect, authorize("Customer"), CartController.applyCoupon);
router.get("/coupon/remove", protect, authorize("Customer"), CartController.removeCoupon);
router.post(
  "/checkout/direct",
  protect,
  authorize("Customer"),
  CartController.directCheckout 
);
router.get(
  "/checkout",
  protect,
  authorize("Customer"),
  CartController.getCheckoutPage
);
router.post(
  "/checkout/place-order",
  protect,
  authorize("Customer"),
  CartController.placeOrder
);

module.exports = router;
